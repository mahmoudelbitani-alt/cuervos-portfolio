/* =========================================================
   Flying crows — they cross the screen as you scroll.
   Each crow lives in one fixed layer over the page; while its section scrolls
   past, it flies along its own heading (scroll-scrubbed with GSAP ScrollTrigger)
   and keeps flapping (CSS).

   EDIT THE FLOCK in FLOCK below:
     shape   'up'  = crow-flying-up.svg   (heads up-right)
             'down'= crow-flying-down.svg (heads down-left)
     color   any CSS colour (black over orange, orange over black)
     size    width in vw
     trigger the section it flies over; start/end = ScrollTrigger positions
     from    start point [x vw, y vh] (centre of the crow)
     length  how far it flies, in screen diagonals
     flap    seconds per wing beat
   (crows.js is built from this file + the SVGs in assets/crows by tools/build-crows.py)
   ========================================================= */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const SHAPES = /*SHAPES*/{};

  // Every crow is drawn in Cuervos orange and the whole layer uses mix-blend-mode: difference,
  // so a crow always shows in the opposite colour of what's behind it — black over the orange,
  // orange over the black — and a crow crossing the line between two backgrounds splits colour
  // right at the edge. (BLACK is kept only so the FLOCK list below reads the same.)
  const ORANGE = "#FF5400", BLACK = ORANGE;
  const PHONE = matchMedia("(max-width: 600px)").matches;   // the hero has its own two crows on phones
  const FLOCK = [
    // over the orange sky of the first screen, out of the way of the headline
    { shape: "up",   color: BLACK,  size: 9,   desktop: true, trigger: "#hero",            start: "top top",    end: () => "+=" + innerHeight * 0.9, from: [-8, 108],   length: 1.05, flap: 0.46 },
    // dives past the Showreel frame
    { shape: "down", color: ORANGE, size: 8,   trigger: "#showreel .frame", start: "top bottom", end: "bottom top", from: [88, -12],  length: 1.25, flap: 0.52 },
    // between the two projects
    { shape: "up",   color: ORANGE, size: 6.5, desktop: true, trigger: ".project + .project", start: "top bottom", end: "top top", from: [10, 115], length: 1.2, flap: 0.42 },
    // a small flock over Master visuals
    { shape: "up",   color: ORANGE, size: 4.2, desktop: true, trigger: "#visuals", start: "top bottom", end: "bottom top", from: [-4, 96],  length: 1.35, flap: 0.36 },
    { shape: "up",   color: ORANGE, size: 3.4, desktop: true, trigger: "#visuals", start: "top bottom", end: "bottom top", from: [6, 108],  length: 1.3,  flap: 0.33 },
    { shape: "up",   color: ORANGE, size: 3.8, desktop: true, trigger: "#visuals", start: "top bottom", end: "bottom top", from: [-12, 110], length: 1.4, flap: 0.39 },
    // across the phones
    { shape: "down", color: ORANGE, size: 7,   desktop: true, trigger: "#social", start: "top bottom", end: "bottom top", from: [72, -18], length: 1.3, flap: 0.5 },
    // black crow over the orange contact block
    { shape: "up",   color: BLACK,  size: 8,   trigger: "#contact", start: "top bottom", end: "bottom bottom", from: [8, 112], length: 1.0, flap: 0.44 },
  ].filter((c) => !(c.desktop && PHONE));   // phones get a lighter flock (desktop: true = big screens only)

  // build the layer
  const layer = document.createElement("div");
  layer.className = "sky";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);

  const crows = FLOCK.map((c) => {
    const s = SHAPES[c.shape];
    const el = document.createElement("div");
    el.className = "sky__crow";
    el.style.width = c.size + "vw";
    el.style.color = c.color;
    // wrapper turns the crow so its body points straight up; the flap squeezes the wings
    // sideways; the svg turns back — so the wings beat along their own axis
    el.innerHTML =
      `<div class="sky__axis" style="transform:rotate(${s.angle}deg)">` +
        `<div class="sky__flap" style="animation-duration:${c.flap}s;animation-delay:-${(Math.random() * c.flap).toFixed(2)}s">` +
          `<svg viewBox="${s.viewBox}" style="transform:rotate(${-s.angle}deg)"><path d="${s.d}"/></svg>` +
        `</div></div>`;
    layer.appendChild(el);
    return { cfg: c, el, shape: s };
  });

  function init() {
    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    crows.forEach(({ cfg, el, shape }) => {
      if (!document.querySelector(cfg.trigger)) return;
      const diag = () => Math.hypot(innerWidth, innerHeight) * cfg.length;
      const x0 = () => (cfg.from[0] / 100) * innerWidth - el.offsetWidth / 2;
      const y0 = () => (cfg.from[1] / 100) * innerHeight - el.offsetHeight / 2;
      gsap.fromTo(el,
        { x: x0, y: y0, autoAlpha: 1 },
        {
          x: () => x0() + shape.hx * diag(),
          y: () => y0() + shape.hy * diag(),
          ease: "none",
          scrollTrigger: {
            trigger: cfg.trigger, start: cfg.start, end: cfg.end, scrub: 0.8,
            invalidateOnRefresh: true,
            onToggle: (st) => el.classList.toggle("is-on", st.isActive),
          },
        });
    });
  }

  // GSAP loads with `defer`; run once everything is in
  if (document.readyState === "complete") init();
  else addEventListener("load", init, { once: true });
})();
