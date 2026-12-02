/* Ported from D:/portfolio claude/js/main.js — Selected work, Master visuals, Social media, Contact.
   Hero / header / reel / about parts are left out (this site has its own). */
(function () {
  "use strict";

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- contact: copy the email address ---------- */
  $$("[data-copy]").forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = "Copied";
      } catch (_) {
        btn.textContent = "Press Ctrl+C";
      }
      clearTimeout(btn._t);
      btn._t = setTimeout(() => { btn.textContent = label; }, 1800);
    });
  });
  /* ---------- smooth scroll for in-page links (nav, "Read my story", buttons, back to top) ---------- */
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href");
    if (e.defaultPrevented) return;                  // e.g. the hero's View Showreel button
    if (id === "#") return;                          // placeholder links handle themselves
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: reduce ? "auto" : "smooth" });
    history.pushState(null, "", id);
  });
  /* ---------- start downloading the work covers once the page has loaded,
     so they're ready before you scroll to them (they stay lazy for the first paint) ---------- */
  window.addEventListener("load", () => {
    $$(".project__media img, .mv__frame img, .about__bg img").forEach((img) => { img.loading = "eager"; });
  }, { once: true });

  /* ---------- work buttons: detail pages don't exist yet, so "#" links do nothing for now ---------- */
  /* ---------- social grids: keyboard focus scrolls the phone's grid so the design is visible ---------- */
  $$(".phone").forEach((phone) => {
    const screen = $(".phone__screen", phone);
    const feed = $(".phone__feed", phone);
    phone.addEventListener("focusin", (e) => {
      const tile = e.target.closest(".tile");
      if (!tile || !feed || !screen) return;
      const maxScroll = Math.max(0, feed.scrollHeight - (screen.clientHeight - 44));
      const y = -Math.min(maxScroll, Math.max(0, tile.offsetTop - 44 - screen.clientHeight / 3));
      if (window.gsap) window.gsap.set(feed, { y });
      else feed.style.transform = `translateY(${y}px)`;
    });
  });

  /* ---------- social grids on phones: open the swipe row on the middle brand ---------- */
  const smStage = $(".sm__stage");
  const smCentre = $(".phone--center");
  if (smStage && smCentre && window.matchMedia("(max-width: 1100px)").matches) {
    const centreIt = () => {
      smStage.scrollLeft = smCentre.offsetLeft - (smStage.clientWidth - smCentre.offsetWidth) / 2;
    };
    centreIt();
    window.addEventListener("load", centreIt, { once: true });
    // whichever phone is nearest the middle of the row is the big one
    const smPhones = $$(".phone", smStage);
    const pickActive = () => {
      const mid = smStage.scrollLeft + smStage.clientWidth / 2;
      let best = smCentre, d = Infinity;
      smPhones.forEach((p) => { const pd = Math.abs(p.offsetLeft + p.offsetWidth / 2 - mid); if (pd < d) { d = pd; best = p; } });
      smPhones.forEach((p) => p.classList.toggle("is-active", p === best));
    };
    smCentre.classList.add("is-active");
    smStage.addEventListener("scroll", pickActive, { passive: true });

    // endless loop: once the row settles on the first or last phone, the phone from the far end
    // moves over to that side (and the scroll shifts by the same amount), so there is always one more to swipe to
    const rebalance = () => {
      pickActive();
      const ps = $$(".phone", smStage);
      const active = ps.find((p) => p.classList.contains("is-active"));
      const i = ps.indexOf(active);
      if (i !== 0 && i !== ps.length - 1) return;
      if (i === 0) smStage.insertBefore(ps[ps.length - 1], ps[0]);
      else smStage.appendChild(ps[0]);
      // put the same phone back in the middle (set outright: the browser may already have re-snapped to it)
      smStage.scrollLeft = active.offsetLeft - (smStage.clientWidth - active.offsetWidth) / 2;
    };
    let settle = 0;
    // scrollend where the browser has it; a short pause after the last scroll as a fallback (running twice is harmless)
    smStage.addEventListener("scrollend", rebalance);
    smStage.addEventListener("scroll", () => { clearTimeout(settle); settle = setTimeout(rebalance, 180); }, { passive: true });
  }

  /* ---------- DESIGN VIEWER: click any grid design to see it full-size ----------
     ← → (buttons, keys or swipe) flip through that brand's 12; Esc or ✕ closes. */
  function initViewer() {
    const lb = $(".lb");
    if (!lb || typeof lb.showModal !== "function") return;
    const img = $(".lb__img", lb);
    const ph = $(".lb__placeholder", lb);
    const brandEl = $(".lb__brand", lb);
    const countEl = $(".lb__count", lb);
    const frame = $(".lb__frame", lb);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tiles = [];
    let i = 0;
    let lockY = 0;

    const srcOf = (t) => { const im = $("img", t); return im ? im.currentSrc || im.src : null; };

    function show(dir = 0) {
      const t = tiles[i];
      const src = srcOf(t);
      ph.textContent = String(i + 1).padStart(2, "0");
      lb.classList.toggle("is-placeholder", !src);
      if (src) {
        // if the file isn't in the folder yet, fall back to the placeholder instead of a broken image
        img.onerror = () => lb.classList.add("is-placeholder");
        img.src = src;
        img.alt = t.getAttribute("aria-label").replace(/^Open /, "");
      }
      countEl.textContent = `${i + 1} / ${tiles.length}`;
      if (window.gsap && !reduce) {
        window.gsap.fromTo(frame, { autoAlpha: 0, x: dir * 40 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: "power3.out", overwrite: true });
      }
      // warm up the neighbours so flipping is instant
      [i - 1, i + 1].forEach((k) => {
        const s = tiles[(k + tiles.length) % tiles.length] && srcOf(tiles[(k + tiles.length) % tiles.length]);
        if (s) { const pre = new Image(); pre.src = s; }
      });
    }

    function step(d) {
      i = (i + d + tiles.length) % tiles.length;
      show(d);
    }

    function open(tile) {
      const phone = tile.closest(".phone");
      tiles = $$(".tile", phone);
      i = tiles.indexOf(tile);
      brandEl.textContent = phone.dataset.brand || "";
      // lock the page where it is (this page's scroll setup jumped to the top with overflow:hidden)
      lockY = window.scrollY;
      document.body.style.cssText += `;position:fixed;top:${-lockY}px;left:0;right:0;`;
      document.documentElement.classList.add("lb-open");
      lb.showModal();
      show(0);
      if (window.gsap && !reduce) window.gsap.fromTo(lb, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    }

    $$(".tile").forEach((t) => t.addEventListener("click", () => open(t)));
    $(".lb__prev", lb).addEventListener("click", () => step(-1));
    $(".lb__next", lb).addEventListener("click", () => step(1));
    // unlock the page and put it back exactly where it was (runs once, however the viewer closes)
    function unlock() {
      if (!document.documentElement.classList.contains("lb-open")) return;
      document.documentElement.classList.remove("lb-open");
      document.body.style.position = ""; document.body.style.top = ""; document.body.style.left = ""; document.body.style.right = "";
      window.scrollTo(0, lockY);
    }
    function closeLb() { if (lb.open) lb.close(); unlock(); }
    $(".lb__close", lb).addEventListener("click", closeLb);
    lb.addEventListener("close", unlock);          // Esc key
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    });
    // click on the dark area around the image closes it
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target === frame || e.target.classList.contains("lb__stage")) closeLb();
    });

    // swipe on touch screens
    let sx = 0, sy = 0, tracking = false;
    frame.addEventListener("pointerdown", (e) => { tracking = true; sx = e.clientX; sy = e.clientY; });
    frame.addEventListener("pointerup", (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    });
  }
  initViewer();

  $$(".project__link, .project__media-link, .tag, .mv__link").forEach((tag) => {
    tag.addEventListener("click", (e) => {
      if (tag.getAttribute("href") === "#") e.preventDefault();
    });
  });
  /* ---------- split text into characters (keeps the heading's accessible name) ---------- */
  function splitChars(el) {
    if (el.dataset.splitDone) return $$(".char", el);
    const text = el.textContent;
    if (!el.hasAttribute("aria-label") && !el.closest("[aria-label]")) {
      el.setAttribute("aria-label", text.trim());
    }
    el.textContent = "";
    const frag = document.createDocumentFragment();
    // letters are grouped per word so a line can only break between words, never mid-word
    text.trim().split(/\s+/).forEach((word, w, words) => {
      const wordEl = document.createElement("span");
      wordEl.className = "word";
      wordEl.setAttribute("aria-hidden", "true");
      for (const ch of word) {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = ch;
        wordEl.appendChild(span);
      }
      frag.appendChild(wordEl);
      if (w < words.length - 1) frag.appendChild(document.createTextNode(" "));
    });
    el.appendChild(frag);
    el.dataset.splitDone = "1";
    return $$(".char", el);
  }

  /* ---------- animation ---------- */
  function initMotion() {
    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger) {
      root.classList.remove("motion");
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    // every entrance plays each time a section comes into view — scrolling down OR back up —
    // and rewinds once it has left the screen, ready to play again (scroll-linked effects are unaffected)
    ScrollTrigger.defaults({ toggleActions: "play reverse play reverse" });

    const mm = gsap.matchMedia();

    // Reduced motion: show everything, animate nothing.
    mm.add("(prefers-reduced-motion: reduce)", () => {
      root.classList.remove("motion");
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.defaults({ ease: "power3.out", duration: 1 });

      /* ===== SECTION HEADINGS: characters rise out of a mask ===== */
      $$("[data-split]").forEach((el) => {
        if (el.closest(".hero")) return;
        const chars = splitChars(el);
        el.style.overflow = "hidden";
        gsap.set(el, { visibility: "visible" });
        gsap.from(chars, {
          yPercent: 115,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.04,
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });
      /* ===== GENERIC FADE-UPS (outside the hero) ===== */
      $$("[data-anim='fade-up']").forEach((el) => {
        if (el.closest(".hero")) return;
        gsap.from(el, {
          y: 30,
          autoAlpha: 0,
          duration: 1,
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });

      /* ===== STAGGERED LISTS (experience, skills, contact details) ===== */
      $$("[data-anim='stagger']").forEach((group) => {
        gsap.set(group, { visibility: "visible" });
        const items = $$(":scope > h3, :scope li, :scope > .contact__item", group);
        gsap.from(items, {
          y: 22,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.06,
          scrollTrigger: { trigger: group, start: "top 85%" },
        });
      });
      /* ===== WORK: each cover wipes open, image settles ===== */
      $$(".project").forEach((project) => {
        const media = $(".project__media", project);
        const img = $("img", media);
        const info = $$(".project__name, .project__desc, .tags li", project);

        // plays when you've scrolled the cover into view (its top a quarter of the way up the screen);
        // the image is already downloaded by then, so the wipe starts instantly
        const tl = gsap.timeline({
          scrollTrigger: { trigger: media, start: "top 75%" },
        });
        tl.fromTo(media,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.out" })
          .fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.4, ease: "expo.out", clearProps: "transform" }, 0)
          .from(info, { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.07 }, 0.4);
      });

      /* ===== CONTACT: headline lines slide up ===== */
      const contactLines = $$(".contact__title .line > span");
      gsap.set(contactLines, { visibility: "visible" });
      gsap.from(contactLines, {
        yPercent: 110,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".contact", start: "top 75%" },
      });

      /* ===== SOCIAL MEDIA: the feeds scroll inside the phones as the page scrolls ===== */
      $$(".sm .phone").forEach((phone) => {
        const screen = $(".phone__screen", phone);
        const feed = $(".phone__feed", phone);
        if (!screen || !feed) return;
        const centre = phone.classList.contains("phone--center");
        // how far the feed can move before running out of posts
        const dist = () => Math.max(0, feed.scrollHeight - (screen.clientHeight - 44));
        const st = { trigger: ".sm", start: "top bottom", end: "bottom top", invalidateOnRefresh: true };

        // centre feed scrolls down through its posts; the side feeds scroll the other way
        gsap.fromTo(feed,
          { y: () => (centre ? 0 : -dist()) },
          { y: () => (centre ? -dist() : 0), ease: "none", scrollTrigger: { ...st, scrub: 0.6 } });

        // phones drift at different speeds for depth (desktop only — on phones they sit in a swipe row)
        if (window.matchMedia("(max-width: 1100px)").matches) return;
        gsap.fromTo(phone,
          { y: centre ? 60 : 140 },
          { y: centre ? -40 : -20, ease: "none", scrollTrigger: { ...st, scrub: true } });
      });

      /* ===== MASTER VISUALS: entrance — the centre card opens like a curtain, the sides slide in ===== */
      const mvViewport = $(".mv__viewport");
      if (mvViewport) {
        const mvIntro = gsap.timeline({
          scrollTrigger: { trigger: mvViewport, start: "top 75%" },
          defaults: { ease: "expo.out" },
        });
        const activeItem = $(".mv__item.is-active") || $(".mv__item");
        const activeFrame = $(".mv__frame", activeItem);
        const activeImg = $("img", activeItem);

        // one continuous move: the card rises, fades and grows to full size together (no pause small in the centre).
        // (on the link, not the frame: the frame has a CSS transform transition for hover that would fight GSAP)
        mvIntro.from($(".mv__link", activeItem), { y: 50, scale: 0.9, autoAlpha: 0, duration: 1.2, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0);
        if (activeImg) mvIntro.from(activeImg, { scale: 1.15, duration: 1.6, ease: "power3.out" }, 0);

        $$(".mv__item.is-side").forEach((it) => {
          const dir = parseFloat(gsap.getProperty(it, "x")) < 0 ? -1 : 1;
          mvIntro.from($(".mv__link", it), { x: dir * 180, autoAlpha: 0, duration: 1.3 }, 0.55);
        });

        mvIntro.from(".mv__info", { y: 14, autoAlpha: 0, duration: 0.8 }, 0.95);
        mvIntro.from(".mv__arrow", { scale: 0.6, autoAlpha: 0, duration: 0.7, ease: "back.out(2)", stagger: 0.08 }, 1);
      }

      /* ===== SOCIAL MEDIA: entrance — phones fan out, grids build post by post, mood colours pop ===== */
      const sm = $(".sm");
      if (sm) {
        const phones = $$(".phone", sm);
        const centrePhone = $(".phone--center", sm);
        const isWide = window.matchMedia("(min-width: 1101px)").matches;
        const centreX = (el) => el.offsetLeft + el.offsetWidth / 2;

        const intro = gsap.timeline({
          scrollTrigger: { trigger: ".sm__stage", start: "top 75%" },
          defaults: { ease: "expo.out" },
        });

        if (isWide && centrePhone) {
          // 1. the centre phone rises first…
          intro.from($(".phone__body", centrePhone), { y: 90, autoAlpha: 0, duration: 1.1 }, 0);
          // …then the side phones slide out from behind it, tilted, and settle
          phones.filter((p) => p !== centrePhone).forEach((p) => {
            const dir = p.classList.contains("phone--left") ? -1 : 1;
            intro.from($(".phone__body", p), {
              x: () => centreX(centrePhone) - centreX(p),
              rotation: dir * 10,
              scale: 0.86,
              autoAlpha: 0,
              duration: 1.4,
            }, 0.35);
          });
        } else {
          // phones (swipe row): a simple rise, one after another
          intro.from($$(".phone__body", sm), { y: 60, autoAlpha: 0, duration: 1, stagger: 0.12 }, 0);
        }

        // 2. each brand's grid builds itself, top-left to bottom-right, like posts being published
        phones.forEach((p, k) => {
          intro.from($(".profile__head", p), { y: 10, autoAlpha: 0, duration: 0.6 }, 0.6 + k * 0.08);
          intro.from($$(".tile", p), {
            autoAlpha: 0,
            scale: 0.8,
            duration: 0.7,
            ease: "back.out(1.6)",
            stagger: { each: 0.045, grid: [4, 3], from: "start" },
          }, 0.75 + k * 0.08);
        });

        // 3. the mood colours pop in under each phone
        intro.from($$(".brand__name", sm), { y: 12, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 1.1);
        intro.from($$(".swatch", sm), {
          scale: 0,
          duration: 0.5,
          ease: "back.out(2.2)",
          stagger: 0.04,
        }, 1.25);

        // desktop: each phone tilts slightly towards the mouse (3D), and settles back on leave
        if (isWide && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          phones.forEach((p) => {
            const body = $(".phone__body", p);
            gsap.set(body, { transformPerspective: 900 });
            const rx = gsap.quickTo(body, "rotationX", { duration: 0.6, ease: "power3.out" });
            const ry = gsap.quickTo(body, "rotationY", { duration: 0.6, ease: "power3.out" });
            p.addEventListener("pointermove", (e) => {
              const r = body.getBoundingClientRect();
              const nx = (e.clientX - r.left) / r.width - 0.5;   // -0.5 … 0.5
              const ny = (e.clientY - r.top) / r.height - 0.5;
              ry(nx * 12);
              rx(-ny * 8);
            });
            p.addEventListener("pointerleave", () => { rx(0); ry(0); });
          });
        }
      }

      // Recalculate trigger positions once fonts and images settle
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => ScrollTrigger.refresh());
      }
      window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
    });
  }
  /* ---------- MASTER VISUALS: centred looping slider ----------
     One visual sits exactly in the centre; the previous and next ones sit
     smaller and dimmer to its left and right. It loops, so there is always
     a card on both sides. Move with the arrows, drag/swipe, ← → keys,
     or by clicking a side card. */
  function initCarousel() {
    const mv = $(".mv");
    if (!mv) return;
    const viewport = $(".mv__viewport", mv);
    const track = $(".mv__track", mv);
    const items = $$(".mv__item", mv);
    const prevBtn = $(".mv__prev", mv);
    const nextBtn = $(".mv__next", mv);
    const info = $(".mv__info", mv);
    const infoName = $(".mv__info-name", mv);
    const infoType = $(".mv__info-type", mv);
    const n = items.length;
    if (!viewport || !track || !n) return;

    const gsap = window.gsap;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SIDE_SCALE = 0.78;          // side cards are 78% of the centre card
    let index = 0;
    let lastOffsets = items.map(() => null);

    // signed distance of slide i from the active one, wrapped so it's as close to 0 as possible
    const offsetOf = (i) => {
      let o = (i - index) % n;
      if (o < 0) o += n;
      if (o > n / 2) o -= n;
      return o;
    };

    // horizontal distance between the centre card and a side card
    const step = () => {
      const w = items[0].offsetWidth;
      const gap = Math.max(16, w * 0.04);
      return w / 2 + (w * SIDE_SCALE) / 2 + gap;
    };

    function place(it, props, d) {
      if (gsap) gsap.to(it, { ...props, duration: d, ease: "power3.out", overwrite: "auto" });
      else {
        it.style.transform = `translateX(${props.x}px) scale(${props.scale})`;
        it.style.opacity = props.opacity;
      }
    }

    function render(animate = true, dragX = 0) {
      const d = animate && !reduce ? 0.9 : 0;
      const s = step();

      items.forEach((it, i) => {
        const o = offsetOf(i);
        const a = Math.abs(o);
        const props = {
          x: o * s + dragX,
          scale: a === 0 ? 1 : SIDE_SCALE,
          opacity: a === 0 ? 1 : a === 1 ? 0.45 : 0,   // only one card on each side is visible
        };
        it.style.zIndex = String(10 - a);
        it.classList.toggle("is-active", a === 0);
        it.classList.toggle("is-side", a === 1);
        $(".mv__link", it).tabIndex = a === 0 ? 0 : -1;

        // a card that wraps around from one side to the other jumps instantly while hidden
        const prev = lastOffsets[i];
        const wrapped = prev !== null && Math.abs(o - prev) > 1;
        place(it, props, wrapped || dragX ? 0 : d);

        const img = $("img", it);
        if (img && gsap && !dragX) {
          // images drift against the movement, like a camera pan
          gsap.to(img, { xPercent: Math.max(-1, Math.min(1, o)) * -4, duration: wrapped ? 0 : d * 1.3, ease: "power3.out", overwrite: "auto" });
          // the card arriving in the centre gets a slow camera push: starts a touch close, eases back
          if (a === 0 && prev !== null && prev !== 0 && d > 0) {
            gsap.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: "power2.out", overwrite: false });
          }
        }
        lastOffsets[i] = o;
      });

      if (dragX) return;
      infoName.textContent = $(".mv__name", items[index]).textContent;
      infoType.textContent = $(".mv__type", items[index]).textContent;
      if (gsap && animate && !reduce) {
        gsap.fromTo(info, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", overwrite: true });
      }
    }

    function go(i) {
      index = ((i % n) + n) % n;
      render();
    }

    prevBtn.addEventListener("click", () => go(index - 1));
    nextBtn.addEventListener("click", () => go(index + 1));

    // ← → keys while anything in the section has focus
    mv.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
    });

    // drag (mouse) / swipe (touch)
    let startX = 0, startY = 0, dx = 0, dragging = false, moved = false;
    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true; moved = false; dx = 0;
      startX = e.clientX; startY = e.clientY;
    });
    viewport.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        moved = true;
        viewport.classList.add("is-dragging");
        try { viewport.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      }
      if (moved) render(false, dx);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove("is-dragging");
      if (!moved) return;
      const threshold = Math.min(120, viewport.clientWidth * 0.12);
      if (dx < -threshold) go(index + 1);
      else if (dx > threshold) go(index - 1);
      else render();
    };
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("lostpointercapture", endDrag);

    // a click right after a drag is not a click; a click on a side card brings it to the centre
    track.addEventListener("click", (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
      const item = e.target.closest(".mv__item");
      if (!item) return;
      const i = items.indexOf(item);
      if (i !== index) { e.preventDefault(); e.stopPropagation(); go(i); }
    }, true);
    track.addEventListener("dragstart", (e) => e.preventDefault());

    // keep everything in place when the window size changes
    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => render(false), 120);
    });

    render(false);
  }
  initCarousel();
  initCarousel();
  initMotion();
  // the hero locks scrolling during the opening — re-measure once the page can scroll
  window.addEventListener('hero:open', () => { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); });
})();

/* ---------- WORK COVERS: the film plays over the cover while you stop on it ----------
   Desktop: when the mouse rests on the cover. Touch screens (or no mouse): when you stop
   scrolling with the cover in view. It starts muted; the sound icon turns sound on/off.
   Leave the cover and it pauses and fades back to the still. */
(function () {
  "use strict";
  const projects = Array.from(document.querySelectorAll(".project"))
    .map((p) => ({ p, v: p.querySelector(".project__video"), s: p.querySelector(".project__cover .snd"), hover: false }))
    .filter((o) => o.v);
  if (!projects.length) return;
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function syncIcon(o) {
    o.s.classList.toggle("is-on", !o.v.muted);
    o.s.setAttribute("aria-pressed", String(!o.v.muted));
    o.s.setAttribute("aria-label", o.v.muted ? "Turn sound on" : "Turn sound off");
  }
  function play(o) {
    if (o.v.preload === "none") o.v.preload = "auto";
    o.p.classList.add("is-playing");
    o.v.play().catch(() => { o.v.muted = true; syncIcon(o); return o.v.play(); }).catch(() => {});
    projects.forEach((x) => { if (x !== o) stop(x); });    // one film at a time
  }
  function stop(o) {
    if (o.v.paused && !o.p.classList.contains("is-playing")) return;
    o.v.pause();
    o.v.muted = true;            // sound never carries on once you've moved past a cover
    syncIcon(o);
    o.p.classList.remove("is-playing");
  }
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height;
  };

  projects.forEach((o) => {
    const media = o.p.querySelector(".project__media-link");
    syncIcon(o);
    o.s.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      o.v.muted = !o.v.muted;
      syncIcon(o);
      if (o.v.paused) play(o);
    });
    if (canHover) {
      // rest the mouse on the cover (a short pause so passing over it doesn't trigger it)
      let t;
      const cover = o.p.querySelector(".project__cover");
      cover.addEventListener("pointerenter", () => { o.hover = true; clearTimeout(t); t = setTimeout(() => o.hover && play(o), 250); });
      cover.addEventListener("pointerleave", () => { o.hover = false; clearTimeout(t); stop(o); });
    }
    // preload a little ahead so it starts instantly
    media.addEventListener("pointerenter", () => { if (o.v.preload === "none") o.v.preload = "auto"; }, { once: true });
  });

  // touch / no mouse: play the cover you stop scrolling on; always pause covers that scroll away
  let idle;
  addEventListener("scroll", () => {
    projects.forEach((o) => { if (visible(o.p.querySelector(".project__media")) < 0.5) stop(o); });
    if (canHover) return;
    clearTimeout(idle);
    idle = setTimeout(() => {
      const best = projects
        .map((o) => ({ o, r: visible(o.p.querySelector(".project__media")) }))
        .sort((a, b) => b.r - a.r)[0];
      if (best && best.r >= 0.6) play(best.o);
    }, 350);
  }, { passive: true });
})();

/* the CONTACT details now live in js/contact.js (shared with the case study pages) */

/* branding cards: case-study pages don't exist yet, so "#" does nothing (instead of jumping to the top) */
document.querySelectorAll('.bc__link[href="#"]').forEach(a => a.addEventListener("click", e => e.preventDefault()));
