// (copied from D:/portfolio claude/scene/ae-timeline.js, recoloured for the Cuervos site)
// After Effects timelines redrawn by hand from the breakdowns: same layers, same order, same in and out points,
// same label colours. The playhead follows the video above. Two comps: the Hytech end card (motion) and the
// China transition (VFX); a host picks one with data-ae-set.
(() => {
  const FPS = 25, HY_END = 13 + 15 / FPS;                              // the end card runs to 0:00:13:15
  const tc = s => { const neg = s.startsWith("-"); const [ss, ff] = s.replace("-", "").split(":").map(Number); const v = ss + ff / FPS; return neg ? -v : v; };
  // label colours in the Cuervos palette (swatch, bar): oranges, sun yellow, cream and warm greys on black
  const L = {
    aqua: ["#FFC600", "#FFC600"], sea: ["#FF8A3D", "#FF8A3D"], orange: ["#FF5400", "#FF5400"], lav: ["#e9dcc4", "#e9dcc4"],
    red: ["#ff7a45", "#ff7a45"], green: ["#c9b27a", "#c9b27a"], blue: ["#8c8c8c", "#8c8c8c"], purple: ["#b8420f", "#b8420f"],
    yellow: ["#ffd84a", "#ffd84a"], pink: ["#ffb38a", "#ffb38a"], sand: ["#d8c79f", "#d8c79f"]
  };
  // n, label, kind (a audio, i image, n null, v video, c comp/solid), name, parent, in, out, fx, faded tail end (seconds)
  const HYTECH = [
    [4, "pink", "a", "[HYTECH FINAL VOLUME 2 MUSIC FILE.wav]", "None", "-00:01", "13:14"],
    [5, "aqua", "i", "[white logo.png]", "None", "10:20", "13:15"],
    [6, "sea", "v", "[2.mov]", "None", "08:15", "13:15"],
    [7, "orange", "n", "[Null 6]", "None", "06:15", "13:15"],
    [8, "sea", "i", "[Asset 5_1.png]", "7. Null 6", "06:15", "13:15"],
    [9, "sea", "i", "[Asset 6_1.png]", "7. Null 6", "06:15", "13:15"],
    [10, "sea", "i", "[Asset 4_1.png]", "7. Null 6", "06:15", "13:15"],
    [11, "lav", "i", "[asdeasdsad.png]", "7. Null 6", "07:24", "08:17"],
    [12, "red", "n", "[Null 5]", "None", "05:00", "06:17"],
    [13, "green", "i", "[Photor...tic White Corn with Green Husks.png]", "24. Null 4", "03:13", "04:18"],
    [14, "green", "i", "[White Corn Ear with Green Husks.png]", "24. Null 4", "03:08", "04:18"],
    [15, "blue", "i", "[Asset 2_1.png]", "12. Null 5", "05:11", "06:15"],
    [16, "blue", "i", "[Asset 7.png]", "12. Null 5", "05:05", "06:15"],
    [17, "blue", "i", "[Asset 1_1.png]", "12. Null 5", "04:22", "06:14"],
    [18, "lav", "i", "[Realistic Arabic Seed Bag Packaging.png]", "None", "04:15", "13:15"],
    [19, "lav", "i", "[Realis...ic Hybrid Corn Seed Bag Mockup.png]", "None", "04:16", "13:15"],
    [20, "lav", "i", "[HyTech...6 Arabic Seed Bag Packaging.png]", "None", "04:19", "13:15"],
    [21, "aqua", "i", "[Asset 5.png]", "24. Null 4", "03:19", "13:15"],
    [22, "aqua", "i", "[Asset 6.png]", "24. Null 4", "03:17", "13:15"],
    [23, "aqua", "i", "[Asset 4.png]", "24. Null 4", "03:08", "13:15"],
    [24, "red", "n", "[Null 4]", "None", "-03:18", "13:15"],
    [25, "purple", "c", "middle background", "24. Null 4", "04:09", "13:15", 1],
    [26, "red", "n", "[Null 1]", "None", "01:21", "13:15"],
    [27, "green", "n", "[Null 2]", "None", "-04:12", "13:15"],
    [28, "yellow", "i", "[Asset 3.png]", "27. Null 2", "02:16", "13:15"],
    [29, "yellow", "i", "[Asset 2.png]", "27. Null 2", "02:10", "13:15"],
    [30, "yellow", "i", "[Asset 1.png]", "27. Null 2", "02:05", "13:15"],
    [31, "blue", "c", "start background", "26. Null 1", "01:23", "13:15", 1],
    [32, "sea", "v", "start video", "26. Null 1", "-00:01", "02:06"],
    [33, "purple", "a", "[freeso...munity-crispetascayendo-34733.mp3]", "None", "04:21", "06:07"],
    [34, "purple", "a", "[freeso...munity-crispetascayendo-34733.mp3]", "None", "04:16", "06:02"],
    [35, "purple", "a", "[freeso...-wind-chimes-transition-fx-6327.mp3]", "None", "02:23", "03:17", 0, 7.87],
    [36, "purple", "a", "[soundreality-whoosh-end-384629 (3).mp3]", "None", "07:24", "09:12", 0, HY_END],
    [37, "purple", "a", "[u_byub...hingquot-sound-effect-129698.mp3]", "None", "06:09", "08:21"],
    [38, "purple", "a", "[dragon-studio-whoosh-effect-382717.mp3]", "None", "03:10", "03:24"],
    [39, "purple", "a", "[dragon...dio-simple-whoosh-382724 (1).mp3]", "None", "05:17", "06:06"],
    [40, "purple", "a", "[dragon...dio-simple-whoosh-382724 (1).mp3]", "None", "05:09", "05:23"],
    [41, "purple", "a", "[dragon...dio-simple-whoosh-382724 (1).mp3]", "None", "05:00", "05:14"],
    [42, "purple", "a", "[soundreality-whoosh-end-384629 (3).mp3]", "None", "04:06", "05:19", 0, 12.3],
    [43, "purple", "a", "[dragon...dio-simple-whoosh-382724 (1).mp3]", "None", "03:14", "04:03"]
  ];
  // the China transition (0:00:06:23), from its timeline: the boy's shot, the cut-outs and the room flying in, smoke
  const CHINA = [
    [1, "sea", "v", "[smoke_05.mov]", "None", "03:18", "05:11", 1],
    [3, "sea", "v", "bag smoke", "None", "03:14", "05:09", 1, 0, "61.0%"],
    [4, "sea", "v", "mahmoud 5", "None", "02:22", "03:20", 1],
    [5, "sea", "v", "mahmoud 3", "None", "01:19", "03:04", 1],
    [6, "purple", "i", "book", "None", "03:07", "04:17"],
    [7, "sea", "v", "[V1-002...C004_260831_193506_a1CYM.mov]", "None", "07:16", "11:05"],
    [8, "purple", "i", "small paper", "None", "03:19", "04:24"],
    [9, "purple", "i", "right", "None", "02:24", "04:23"],
    [10, "purple", "i", "bag", "None", "03:06", "04:20"],
    [11, "yellow", "i", "6", "None", "03:19", "04:18"],
    [12, "sea", "i", "left tape", "None", "03:02", "05:16"],
    [13, "yellow", "i", "2", "None", "03:01", "04:13"],
    [14, "yellow", "i", "1", "None", "03:00", "04:13"],
    [15, "lav", "i", "[table shadow/china psd.psd]", "None", "03:19", "125:21"],
    [16, "lav", "i", "[table shadow/china psd.psd]", "None", "03:15", "125:24"],
    [17, "lav", "i", "[empty table/china psd.psd]", "None", "03:02", "04:07"],
    [18, "lav", "i", "[women/china psd.psd]", "None", "03:09", "125:01"],
    [19, "aqua", "i", "old man", "None", "03:08", "04:18"],
    [20, "pink", "i", "red man", "None", "03:14", "04:20"],
    [21, "sea", "i", "righr tape", "None", "03:01", "04:24"],
    [22, "yellow", "i", "5", "None", "03:04", "04:11"],
    [23, "aqua", "i", "egyptisn", "None", "03:08", "04:18"],
    [24, "yellow", "i", "3", "None", "03:07", "04:17"],
    [25, "lav", "i", "black man", "None", "03:14", "04:20"],
    [26, "sea", "i", "center tape", "None", "03:04", "04:16"],
    [27, "yellow", "i", "4", "None", "03:09", "04:13"],
    [28, "sand", "c", "[china]", "None", "03:01", "04:04"],
    [29, "sea", "v", "china mask", "None", "04:01", "07:13", 1],
    [30, "sea", "v", "[smoke_03.mov]", "None", "03:14", "06:20", 1, 0, "129.0%"],
    [31, "lav", "i", "big background", "None", "02:07", "04:03"],
    [32, "sea", "v", "mahmoud video", "None", "00:00", "03:17"],
    [33, "sea", "v", "china video", "None", "03:23", "07:13"]
  ];
  const SETS = Object.assign({ hytech: { rows: HYTECH, end: HY_END }, china: { rows: CHINA, end: 6 + 23 / FPS } }, window.AE_SETS || {});   // + the other VFX shots (vfx-timelines.js)
  const fmt = s => { const neg = s < 0; s = Math.abs(s); let ss = Math.floor(s + 1e-6), ff = Math.round((s - ss) * FPS); if (ff === FPS) { ss++; ff = 0; }
    const mm = Math.floor(ss / 60); ss %= 60; return `${neg ? "-" : ""}0:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}:${String(ff).padStart(2, "0")}`; };
  const ICON = {
    a: '<svg viewBox="0 0 12 12"><path d="M6 1 L11 11 H1 Z" fill="#f08a1c" stroke="#fff" stroke-width=".8"/><rect x="5" y="6" width="2" height="3" fill="#fff"/></svg>',
    i: '<svg viewBox="0 0 12 12"><path d="M2 1 H8 L10 3 V11 H2 Z" fill="#e7f5ef" stroke="#7fbf9f" stroke-width=".8"/><path d="M3 9 L5 6 L7 8 L8 7 L9 9 Z" fill="#4cae7c"/></svg>',
    n: '<svg viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="9" height="9" fill="#fff"/></svg>',
    v: '<svg viewBox="0 0 12 12"><rect x="1.5" y="2" width="9" height="8" rx="1" fill="#fff"/><path d="M5 4 L8 6 L5 8 Z" fill="#333"/></svg>',
    c: '<svg viewBox="0 0 12 12"><path d="M2 1 H8 L10 3 V11 H2 Z" fill="#d6e6ff" stroke="#6a8fd8" stroke-width=".8"/></svg>'
  };
  document.querySelectorAll("[data-ae-timeline]").forEach(host => {
    const set = SETS[host.dataset.aeSet] || SETS.hytech, ROWS = set.rows, END = set.end;
    const pct = t => (Math.max(0, Math.min(END, t)) / END * 100).toFixed(3) + "%";
    let rows = "", bars = "";
    for (const [n, lab, kind, name, parent, i0, o0, fx, tail, stretch] of ROWS) {
      const a = tc(i0), b = tc(o0), dur = b - a, [sw, bar] = L[lab];
      rows += `<div class="aetl__row"><span class="aetl__tw">›</span><span class="aetl__sw" style="background:${sw}"></span><span class="aetl__n">${n}</span>` +
        `<span class="aetl__ic">${ICON[kind]}</span><span class="aetl__name">${name}</span><span class="aetl__fx">${fx ? "fx" : ""}</span>` +
        `<span class="aetl__par">${parent}</span><span class="aetl__t">${fmt(a)}</span><span class="aetl__t">${fmt(b)}</span><span class="aetl__t">${fmt(dur)}</span><span class="aetl__t aetl__pc">${stretch || "100.0%"}</span></div>`;
      bars += `<div class="aetl__lane">` + (tail ? `<i class="aetl__tail" style="left:${pct(b)};width:calc(${pct(tail)} - ${pct(b)});background:${bar}"></i>` : "") +
        `<i class="aetl__bar${kind === "a" ? " aetl__bar--audio" : ""}" style="left:${pct(a)};width:calc(${pct(b)} - ${pct(a)});background:${bar}"></i></div>`;
    }
    let ruler = "";
    for (let s = 0; s <= Math.floor(END); s++) ruler += `<span style="left:${pct(s)}">${String(s).padStart(2, "0")}s</span>`;
    host.innerHTML = `<div class="aetl__head"><div class="aetl__cols"><span></span><span></span><span>#</span><span></span><span class="aetl__name">Source Name</span><span></span><span class="aetl__par">Parent &amp; Link</span><span class="aetl__t">In</span><span class="aetl__t">Out</span><span class="aetl__t">Duration</span><span class="aetl__t aetl__pc">Stretch</span></div>` +
      `<div class="aetl__ruler">${ruler}</div></div>` +
      `<div class="aetl__body"><div class="aetl__list">${rows}</div><div class="aetl__track">${bars}<b class="aetl__head-line"></b></div></div>`;
    // the playhead runs with the demo video (or on its own if there's no video next to it)
    const line = host.querySelector(".aetl__head-line"), video = host.dataset.aeTimeline ? document.querySelector(host.dataset.aeTimeline) : null;
    const body = host.querySelector(".aetl__body");
    let own = 0, last = performance.now();                                // its own clock, for when the demo isn't playing
    (function tick(now) {
      own = (own + (now - last) / 1000) % END; last = now;
      const playing = video && !isNaN(video.duration) && !video.paused;
      const t = playing ? video.currentTime / video.duration * END : own;
      if (playing) own = t;
      line.style.left = pct(t);
      // the list rolls up on its own, from the last layer to the first, in step with the playhead
      body.scrollTop = (1 - t / END) * (body.scrollHeight - body.clientHeight);   // from the last layer up to the first
      requestAnimationFrame(tick);
    })(performance.now());
  });
})();
