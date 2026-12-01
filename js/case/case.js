/* Case study page behaviour (ported from D:/portfolio claude/scene/proj.js + posts-fan.js) */
(() => {
  "use strict";
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* "All work" / logo: back to the home page's work section without replaying the opening (once) */
  $$('a[href^="index.html"]').forEach(a => a.addEventListener("click", () => {
    try { sessionStorage.setItem("cuervos:skipOpening", "1"); } catch (_) { /* private mode: the opening just plays */ }
  }));

  /* top bar turns solid once you leave the cover */
  const bar = document.querySelector(".cs-bar");
  const onScroll = () => bar.classList.toggle("is-solid", scrollY > 60);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* every piece fades up the first time it comes on screen */
  const rv = $$(".rv");
  if (still || !("IntersectionObserver" in window)) rv.forEach(el => el.classList.add("is-in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -12% 0px" });
    rv.forEach(el => io.observe(el));
  }

  /* breakdown + motion demos: play silently while on screen, pause when you scroll away (sound only from their own controls) */
  $$("#hytech-motion video, #hytech-vfx .demo video, .ai__vid").forEach(v => {
    let wanted = false;
    v.muted = true;
    const play = () => v.play().catch(() => {});
    if (!("IntersectionObserver" in window)) { play(); return; }
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !wanted) { wanted = true; v.currentTime = 0; play(); }
      else if (!e.isIntersecting && wanted) { wanted = false; v.pause(); v.muted = true; }
    }, { threshold: .35 }).observe(v);
  });

  /* before / after: drag, tap or arrow keys move the wipe */
  $$(".ba").forEach(ba => {
    const set = p => { p = Math.max(0, Math.min(100, p)); ba.style.setProperty("--x", p + "%"); ba.setAttribute("aria-valuenow", Math.round(p)); };
    const at = e => { const r = ba.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
    let drag = false;
    ba.addEventListener("pointerdown", e => { drag = true; ba.setPointerCapture(e.pointerId); at(e); });
    ba.addEventListener("pointermove", e => { if (drag) at(e); });
    ba.addEventListener("pointerup", () => { drag = false; });
    ba.addEventListener("pointercancel", () => { drag = false; });
    ba.addEventListener("keydown", e => {
      const v = parseFloat(ba.style.getPropertyValue("--x")) || 50;
      if (e.key === "ArrowLeft") { set(v - 5); e.preventDefault(); }
      if (e.key === "ArrowRight") { set(v + 5); e.preventDefault(); }
    });
  });

  /* before / after on video: both clips restart when they come on screen and run on one clock */
  $$(".ba--video").forEach(ba => {
    const [after, before] = ba.querySelectorAll("video");
    if (!after || !before) return;
    let seen = false;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen) { seen = true; [after, before].forEach(v => { v.currentTime = 0; v.play().catch(() => {}); }); }
      else if (!e.isIntersecting && seen) { seen = false; [after, before].forEach(v => v.pause()); }
    }, { threshold: .35 }).observe(ba);
    const lock = () => {
      if (!after.paused && Math.abs(before.currentTime - after.currentTime) > .06) before.currentTime = after.currentTime;
      if (after.paused !== before.paused) (after.paused ? before.pause() : before.play().catch(() => {}));
    };
    after.addEventListener("timeupdate", lock);
    after.addEventListener("seeked", lock);
    after.addEventListener("play", lock);
  });

  /* campaign posts as a fan: one in front, neighbours tilted behind; turns by itself until you tap one */
  $$(".posts--fan").forEach(ul => {
    const items = [...ul.children], n = items.length;
    let cur = 0, timer = 0, touched = false;
    const lay = () => items.forEach((li, i) => {
      let o = i - cur; if (o > n / 2) o -= n; if (o < -n / 2 + .01) o += n;
      li.dataset.o = Math.max(-2, Math.min(2, o));
    });
    items.forEach((li, i) => li.addEventListener("click", () => { touched = true; clearInterval(timer); cur = i; lay(); }));
    lay();
    if (!("IntersectionObserver" in window) || still) return;
    new IntersectionObserver(es => es.forEach(e => {
      clearInterval(timer);
      if (e.isIntersecting && !touched) timer = setInterval(() => { cur = (cur + 1) % n; lay(); }, 3200);
    })).observe(ul);
  });
})();
