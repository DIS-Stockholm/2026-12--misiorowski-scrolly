// progress-nav.js — the progress tracker on the right edge of the story.
// One dot per section; the line fills as you scroll, the current section is labeled, and
// clicking a dot jumps to the first scroll step of that section.

(function () {
  // Each section and the scroll steps (data-step) that belong to it
  const SECTIONS = [
    { label: "Pitch mix", steps: ["usage"] },
    { label: "Velocity", steps: ["velo", "velo-ff"] },
    { label: "Break", steps: ["movement", "movement-ff-cu"] },
    { label: "Location", steps: ["location", "heat"] },
    { label: "Count", steps: ["count-state", "count-detail"] },
    { label: "Two strikes", steps: ["zone", "zone-pitch"] },
    { label: "Takeaway", steps: ["summary"] }
  ];

  const stepsEl = document.querySelector(".steps");
  const allSteps = [...document.querySelectorAll(".step")];
  if (!stepsEl || !allSteps.length) return;

  // ---------- Build the tracker ----------
  const nav = document.createElement("nav");
  nav.className = "progress-nav";
  nav.setAttribute("aria-label", "Story sections");
  const list = document.createElement("ol");
  const track = document.createElement("span");
  track.className = "progress-track";
  const fill = document.createElement("span");
  fill.className = "progress-fill";
  list.append(track, fill);

  const items = SECTIONS.map(section => {
    const first = allSteps.find(s => section.steps.includes(s.dataset.step));
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    const label = document.createElement("span");
    label.className = "progress-label";
    label.textContent = section.label;
    const dot = document.createElement("span");
    dot.className = "progress-dot";
    btn.append(label, dot);
    btn.setAttribute("aria-label", `Jump to ${section.label}`);
    btn.addEventListener("click", () => first?.scrollIntoView({ behavior: "smooth", block: "center" }));
    li.append(btn);
    list.append(li);
    return { ...section, li, dot };
  });
  nav.append(list);
  document.body.append(nav);

  // ---------- Keep it up to date ----------
  function update() {
    // Only show it while the story's scroll steps are on screen
    const box = stepsEl.getBoundingClientRect();
    const inStory = box.top < window.innerHeight * 0.6 && box.bottom > window.innerHeight * 0.4;
    nav.classList.toggle("show", inStory);

    // Current section: the one holding the active step
    const active = document.querySelector(".step.is-active")?.dataset.step;
    let current = items.findIndex(it => it.steps.includes(active));
    if (current < 0) current = 0;
    items.forEach((it, i) => {
      it.li.classList.toggle("current", i === current);
      it.li.classList.toggle("done", i < current);
      if (i === current) it.li.querySelector("button").setAttribute("aria-current", "step");
      else it.li.querySelector("button").removeAttribute("aria-current");
    });

    // Fill the line down to the current dot, plus how far you are toward the next one
    const dots = items.map(it => it.dot.getBoundingClientRect());
    const listTop = list.getBoundingClientRect().top;
    const centerOf = i => dots[i].top + dots[i].height / 2 - listTop;
    const firstOf = i => allSteps.find(s => items[i].steps.includes(s.dataset.step));
    let y = centerOf(current);
    if (current < items.length - 1) {
      const a = firstOf(current).getBoundingClientRect().top, b = firstOf(current + 1).getBoundingClientRect().top;
      const mid = window.innerHeight / 2;
      const k = Math.max(0, Math.min(1, (mid - a) / ((b - a) || 1)));
      y += (centerOf(current + 1) - centerOf(current)) * k;
    }
    fill.style.height = `${Math.max(0, y - 6)}px`;
  }

  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  // The story script marks the active step with .is-active; follow it
  new MutationObserver(queue).observe(stepsEl, { subtree: true, attributes: true, attributeFilter: ["class"] });
  update();
})();
