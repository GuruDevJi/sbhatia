/* ==========================================================================
   Speaker Gallery 2: walk-through virtual conference hall.

   Every talk (an <article class="vr-talk"> rendered from
   src/_data/speakingEngagements.json) becomes a "hall": a room with rows of
   seated audience facing a stage screen that shows the talk's image.
   The page scroll drives a camera that walks down the centre aisle; as the
   camera reaches a screen it dissolves and the next hall opens up behind it.

   World units are CSS pixels (about 160px = 1m). CSS axes: +x right,
   +y down, +z toward the viewer. Camera looks toward -z.
   ========================================================================== */
(() => {
  "use strict";

  const root = document.getElementById("vr");
  if (!root) return;

  // Highlight "Speaker Gallery" in the site nav (main.js also does this on /speaker-gallery/).
  document
    .querySelectorAll('.dock-item[data-page="speaker-gallery"], .mobile-menu-panel .nav-speaker')
    .forEach((a) => a.classList.add("active"));

  const can3d =
    window.CSS && CSS.supports && CSS.supports("transform-style", "preserve-3d") &&
    CSS.supports("perspective", "100px");
  if (!can3d) return; // the plain card list stays in place

  const talks = Array.from(root.querySelectorAll(".vr-talk"));
  const N = talks.length;
  if (!N) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  // ---------- Hall geometry ----------
  const S = 2000;            // distance between camera stops (one hall)
  const FLOOR = 256;         // eye is at y = 0, floor 1.6m below
  const CEIL = -960;
  const HW = 1050;           // half hall width
  const AISLE = 112;         // half aisle width
  const SEAT = 88;
  const SEATS_PER_SIDE = 9;
  const ROWS = 7;
  const ROW0 = 300;          // first row distance ahead of the camera stop
  const ROW_GAP = 150;
  const STAGE_Z = 1350;      // stage front, ahead of camera stop
  const SCREEN_Z = 1560;
  const SCREEN_W = 1300;
  const SCREEN_H = 731;
  const SCREEN_Y = -415;     // raised stage: the steps below it clear the audience
  const HALL_BACK = 250;     // hall starts this far behind its camera stop
  const HALL_LEN = S;
  const CEIL_END = -SCREEN_Z - 30; // back wall
  const SCREEN_BOTTOM = SCREEN_Y + SCREEN_H / 2 + 6;
  const STEP1_H = 36;        // upper step (When), just under the screen
  const STEP2_H = 40;        // lower step (Where)
  const STAGE_TOP = SCREEN_BOTTOM + STEP1_H + STEP2_H;

  const world = root.querySelector(".vr-world");
  const track = root.querySelector(".vr-track");
  const viewport = root.querySelector(".vr-viewport");
  const hint = document.getElementById("vr-hint");
  const counter = document.getElementById("vr-count");
  const bar = document.getElementById("vr-progress-bar");
  const live = document.getElementById("vr-live");
  const hallBtns = Array.from(root.querySelectorAll(".vr-hall-btn"));
  const stepBtns = Array.from(root.querySelectorAll(".vr-step"));

  /** Culled scene items: { el, hall, zMin, zMax } in world z. */
  const items = [];
  /** Per hall: elements that dissolve as the camera walks through the screen. */
  const fades = [];
  /** Each hall's root element (far halls are unloaded with display:none). */
  const hallEls = [];
  let shownLo = -1, shownHi = -1;

  // Small seeded RNG so every visit seats the same audience.
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Create an element centred at (x, y, z) in its parent's space.
   * ry / rx rotate it (deg); w / h size it.
   */
  function put(parent, cls, o) {
    const e = document.createElement("div");
    e.className = cls;
    const { x = 0, y = 0, z = 0, w = 0, h = 0, rx = 0, ry = 0 } = o;
    if (w) e.style.width = w + "px";
    if (h) e.style.height = h + "px";
    let t = `translate3d(${x}px, ${y}px, ${z}px)`;
    if (ry) t += ` rotateY(${ry}deg)`;
    if (rx) t += ` rotateX(${rx}deg)`;
    e.style.transform = t + " translate(-50%, -50%)";
    if (o.html) e.innerHTML = o.html;
    if (o.text) e.textContent = o.text;
    if (o.style) Object.assign(e.style, o.style);
    parent.appendChild(e);
    return e;
  }

  function track3d(e, hallZ, zA, zB) {
    items.push({ el: e, hall: Math.round(-hallZ / S), zMin: hallZ + Math.min(zA, zB), zMax: hallZ + Math.max(zA, zB), shown: true });
    return e;
  }

  const JACKETS = ["#2b2f3a", "#1f2a44", "#3a2430", "#2f3b2f", "#3d3d46", "#4a3526", "#1e1e24", "#283848", "#4b2b3f", "#55555f", "#5b2a2a", "#2d4a4a"];
  const HAIR = ["#120d0a", "#2a1a10", "#3b2615", "#5a3b22", "#7a5a3a", "#8c8c8c", "#c9b08a", "#1a1a1a", "#3d1f12", "#b9b9b9"];

  function buildRow(parent, rand, fullness) {
    let html = "";
    for (let s = 0; s < SEATS_PER_SIDE; s++) {
      if (rand() > fullness) {
        html += '<span class="vr-seat"></span>';
        continue;
      }
      const pick = (arr) => arr[Math.floor(rand() * arr.length)];
      const kind = rand();
      const cls = ["vr-p"];
      if (kind < 0.3) cls.push("long");
      else if (kind < 0.38) cls.push("bun");
      rand(); // (was: nodding heads) keeps the seeded seating unchanged
      const vars = [
        `--c:${pick(JACKETS)}`,
        `--h:${pick(HAIR)}`,
        `--hs:${(33 + rand() * 7).toFixed(1)}px`,
        `--sw:${(56 + rand() * 14).toFixed(1)}px`,
        `--tilt:${((rand() - 0.5) * 8).toFixed(1)}deg`,
        `--dx:${((rand() - 0.5) * 8).toFixed(1)}px`,
        `--dur:${(5 + rand() * 6).toFixed(1)}s`,
        `--delay:${(-rand() * 8).toFixed(1)}s`,
      ].join(";");
      html += `<span class="vr-seat"><span class="${cls.join(" ")}" style="${vars}"></span></span>`;
    }
    parent.innerHTML = html;
  }

  function buildHall(h, talk) {
    const d = talk.dataset;
    const hz = -h * S; // camera stop for this hall
    const g = document.createElement("div");
    g.className = "g3d vr-hall";
    g.style.transform = `translate3d(0px, 0px, ${hz}px)`;
    g.style.setProperty("--accent", d.accent || "#ec4899");
    world.appendChild(g);
    hallEls.push(g);

    const zNear = HALL_BACK;
    const T = (e, a, b) => track3d(e, hz, a, b);
    const fade = [];

    // Floor, ceiling and walls, built from short tiles: a plane that reaches
    // behind the camera breaks the browser's 3D sorting, so each tile is
    // hidden as soon as any part of it is level with the camera.
    const TILE = 250;
    const nTiles = HALL_LEN / TILE;
    for (let k = 0; k < nTiles; k++) {
      const a = zNear - k * TILE;          // near edge of this tile
      const b = a - TILE;                  // far edge
      const zc = (a + b) / 2;
      const off = k * TILE;                // offset into the hall-long pattern
      T(put(g, "vr-floor", { y: FLOOR, z: zc, w: HW * 2, h: TILE + 1, rx: 90,
        style: { backgroundPosition: `0 ${off}px` } }), a, b);
      // the ceiling stops at the back wall, so it cannot cut across the marquee
      const cb = Math.max(b, CEIL_END);
      if (a > cb) {
        T(put(g, "vr-ceiling", { y: CEIL, z: (a + cb) / 2, w: HW * 2, h: a - cb + 1, rx: -90,
          style: { backgroundPosition: `0 ${-off}px` } }), a, cb);
      }
      for (const side of [-1, 1]) {
        T(put(g, "vr-aisle-lights", { x: side * (AISLE + 6), y: FLOOR - 1, z: zc, w: 18, h: TILE, rx: 90 }), a, b);
        // walls also stop at the back wall (past it they paint over the stage)
        if (a > cb) {
          const wz = (a + cb) / 2, wl = a - cb + 1;
          T(put(g, "vr-wall", { x: side * HW, y: (CEIL + FLOOR) / 2, z: wz, w: wl, h: FLOOR - CEIL, ry: -side * 90,
            style: { backgroundPosition: `${-off}px 0` } }), a, cb);
          T(put(g, "vr-wall-strip", { x: side * (HW - 3), y: -40, z: wz, w: wl, h: 6, ry: -side * 90 }), a, cb);
        }
      }
    }
    for (const side of [-1, 1]) {
      for (const sz of [-700, -1200]) {
        T(put(g, "vr-sconce", { x: side * (HW - 4), y: -170, z: sz, w: 80, h: 120, ry: -side * 90 }), sz + 40, sz - 40);
      }
    }

    // Audience rows (closest row first)
    const rand = rng(1009 * (h + 1) + 17);
    for (let r = 0; r < ROWS; r++) {
      const z = -(ROW0 + r * ROW_GAP);
      for (const side of [-1, 1]) {
        const row = put(g, "vr-row", {
          x: side * (AISLE + (SEATS_PER_SIDE * SEAT) / 2),
          y: FLOOR - 120,
          z,
          w: SEATS_PER_SIDE * SEAT,
          h: 240,
        });
        buildRow(row, rand, 0.6 + r * 0.05);
        T(row, z, z);
      }
    }

    // Light spilling from the screen onto the floor
    fade.push(T(put(g, "vr-floor-glow", { y: FLOOR - 2, z: -(STAGE_Z - 240), w: 1700, h: 480, rx: 90 }), -(STAGE_Z - 480), -STAGE_Z));

    // Stage: a raised platform with two steps under the screen. The steps
    // carry the facts (When on the upper step, Where on the lower one);
    // clicking either opens the details.
    const loc = splitLocation(d.location);
    const stepText = (text) => `<span class="vr-step-text">${esc(text)}</span>`;
    const z1 = -(SCREEN_Z - 40), z2 = -(SCREEN_Z - 100), zFront = -STAGE_Z;
    fade.push(T(put(g, "vr-stage-front", { y: (STAGE_TOP + FLOOR) / 2, z: zFront, w: 1600, h: FLOOR - STAGE_TOP }), zFront, zFront));
    fade.push(T(put(g, "vr-stage-top", { y: STAGE_TOP, z: (zFront + z2) / 2, w: 1600, h: zFront - z2, rx: 90 }), zFront, z2));
    fade.push(T(put(g, "vr-step-tread", { y: SCREEN_BOTTOM + STEP1_H, z: (z2 + z1) / 2, w: 1500, h: z2 - z1, rx: 90 }), z2, z1));
    fade.push(T(put(g, "vr-step-tread", { y: SCREEN_BOTTOM, z: (z1 - SCREEN_Z + 5) / 2, w: 1400, h: z1 + SCREEN_Z - 5, rx: 90 }), z1, -SCREEN_Z + 5));
    const steps = [
      { cls: "vr-step is-when", z: z1, y: SCREEN_BOTTOM + STEP1_H / 2, w: 1400, h: STEP1_H, html: stepText(shortDay(d.day) + " · " + shortTime(d.time)) },
      { cls: "vr-step is-where", z: z2, y: SCREEN_BOTTOM + STEP1_H + STEP2_H / 2, w: 1500, h: STEP2_H,
        // event and year are already on the sign above the screen
        html: stepText([loc.city, loc.room].filter(Boolean).join(" · ")) },
    ];
    for (const st of steps) {
      const e = put(g, st.cls, st);
      e.addEventListener("click", () => openFrom(h));
      fade.push(T(e, st.z, st.z));
    }

    // Back wall: curtains, valance, a dark backdrop and the screen
    const backZ = -SCREEN_Z - 30;
    const openW = SCREEN_W + 120;
    const curtainW = HW - openW / 2;
    fade.push(T(put(g, "vr-backdrop", { y: (CEIL + FLOOR) / 2, z: backZ - 4, w: openW, h: FLOOR - CEIL, style: { background: "#050308" } }), backZ, backZ));
    for (const side of [-1, 1]) {
      fade.push(T(put(g, "vr-curtain", { x: side * (openW / 2 + curtainW / 2), y: (CEIL + FLOOR) / 2, z: backZ, w: curtainW + 2, h: FLOOR - CEIL }), backZ, backZ));
    }
    const valH = -SCREEN_H / 2 + SCREEN_Y - 40 - CEIL;
    fade.push(T(put(g, "vr-valance", { y: CEIL + valH / 2, z: backZ + 2, w: openW, h: valH }), backZ, backZ));
    const title = talk.querySelector(".vr-title").textContent.trim();
    const marquee = put(g, "vr-marquee", {
      // centred between the top of the hall and the top of the screen
      y: (CEIL + SCREEN_Y - SCREEN_H / 2 - 6) / 2, z: backZ + 6, w: openW, h: valH - 10,
      html: `<span class="vr-mq-event">${esc(d.event)} <em>${esc(d.year)}</em> &middot; ${esc(d.code)}</span>` +
        `<span class="vr-mq-title">${esc(title)}</span>`,
    });
    marquee.addEventListener("click", () => openFrom(h));
    fade.push(T(marquee, backZ, backZ));

    const screen = put(g, "vr-screen", {
      y: SCREEN_Y, z: -SCREEN_Z, w: SCREEN_W, h: SCREEN_H,
      html: `<span class="vr-screen-bg" style="background-image:linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.62)),url('${encodeURI(d.image)}')"></span>` +
        `<img src="${encodeURI(d.image)}" alt="" decoding="async" draggable="false">`,
    });
    screen.dataset.index = h;
    screen.addEventListener("click", () => {
      if (active !== h) go(h);
    });
    fade.push(T(screen, -SCREEN_Z, -SCREEN_Z));

    fades.push({ hall: h, els: fade, op: 1 });
  }

  /** "Venue, City, ST (Room)" -> { city: "City, ST", venue: "Venue · Room" } */
  function splitLocation(str) {
    const m = String(str).match(/^(.*?)\s*\(([^)]*)\)\s*$/);
    const head = m ? m[1] : String(str);
    const room = m ? m[2] : "";
    const parts = head.split(",").map((x) => x.trim()).filter(Boolean);
    const venue = parts.length > 2 ? parts.slice(0, parts.length - 2).join(", ") : parts[0] || "";
    const city = parts.length > 2 ? parts.slice(-2).join(", ") : parts.slice(1).join(", ") || head;
    return { city, room, venue: room ? venue + " · " + room : venue };
  }

  /** "Tuesday, October 27, 2026" -> "Tue, Oct 27" (the year is on the sign above) */
  function shortDay(str) {
    const m = String(str).match(/^(\w{3})\w*,\s*(\w{3})\w*\s+(\d+)/);
    return m ? `${m[1]}, ${m[2]} ${m[3]}` : String(str);
  }

  /** "8:00 – 8:45 AM PDT" -> "8:00–8:45 AM PDT" */
  function shortTime(str) {
    return String(str).replace(/\s*[–-]\s*/g, "–");
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  talks.forEach((t, i) => buildHall(i, t));

  // ---------- Layout / scroll mapping ----------
  let hdr = 64, step = 600, trackStart = 0, persp = 900, baseShift = 0;
  const snaps = [];
  for (let i = 0; i < N; i++) {
    const s = document.createElement("div");
    s.className = "vr-snap";
    s.setAttribute("aria-hidden", "true");
    track.appendChild(s);
    snaps.push(s);
  }

  function layout() {
    const header = document.querySelector("header");
    hdr = header ? header.getBoundingClientRect().height : 0;
    root.style.setProperty("--hdr", hdr + "px");

    const vh = window.innerHeight - hdr;
    step = Math.max(320, Math.round(vh * 0.9));
    track.style.height = (N - 1) * step + vh + "px";
    snaps.forEach((s, i) => {
      s.style.top = i * step + "px";
      s.style.scrollMarginTop = hdr + "px";
    });
    // measure after the track height is set, so the vertical scrollbar is accounted for
    root.style.setProperty("--vw", document.documentElement.clientWidth + "px");

    const W = viewport.clientWidth;
    const H = viewport.clientHeight;
    const portrait = W < H;
    persp = Math.max(300, Math.min(W * (portrait ? 0.95 : 0.8), H * 1.3));

    baseShift = 0;
    lastShift = -1;

    root.style.setProperty("--persp", persp + "px");

    trackStart = track.getBoundingClientRect().top + window.scrollY - hdr;
  }

  // ---------- Camera ----------
  let target = 0;      // where the scroll says we should be (0..N-1)
  let cur = 0;         // where the camera is (eased)
  let look = { x: 0, y: 0 }, lookTarget = { x: 0, y: 0 };
  let active = -1;
  let lastShift = -1;
  const detailsBtn = document.getElementById("vr-details");
  const caption = document.getElementById("vr-caption");
  const capMeta = document.getElementById("vr-cap-meta");
  let programOpen = false;
  let raf = 0;
  let walked = false;
  let lastWT = "", lastBar = "";

  // ---------- Lighter mode for slower computers ----------
  // Starts on for low-core machines; otherwise switches on by itself when
  // the walk animation runs below ~40 frames a second. Lite mode drops mouse
  // look and the most expensive glows (see .vr.is-lite in CSS).
  const cores = navigator.hardwareConcurrency || 8;
  const mem = navigator.deviceMemory || 8;
  let lite = false, frames = 0, slow = 0, lastT = 0;
  function setLite(on) {
    lite = on;
    root.classList.toggle("is-lite", on);
    if (on) { lookTarget.x = lookTarget.y = look.x = look.y = 0; }
  }
  function watchSpeed() {
    const now = performance.now();
    const dt = now - lastT;
    lastT = now;
    if (document.hidden || frames++ === 0 || dt > 250) return; // first frame or a pause
    if (dt > 25) slow++;
    if (frames >= 45) {
      if (slow > frames * 0.5) setLite(true);
      frames = 0;
      slow = 0;
    }
  }
  if (cores <= 4 || mem <= 4) setLite(true);

  function readScroll() {
    const y = window.scrollY;
    if (y !== lastY) scrollDir = y > lastY ? 1 : -1;
    lastY = y;
    const p = (y - trackStart) / step;
    target = Math.min(N - 1, Math.max(0, p));
    if (!walked && target > 0.08) {
      walked = true;
      hint.classList.add("is-hidden");
    }
    kick();
    // settle onto a hall once scrolling stops (fallback for browsers without "scrollend")
    if (!hasScrollEnd) {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 160);
    }
  }

  // ---------- One flick = one hall ----------
  // Mouse wheel and trackpad: each scroll gesture moves exactly one hall
  // (see onWheel). Touch, scrollbar and keys scroll natively; when that
  // scrolling stops between two halls, the move finishes in the direction
  // you were scrolling.
  const hasScrollEnd = "onscrollend" in window;
  const startedAt = performance.now();
  let lastY = window.scrollY, scrollDir = 1, settleTimer = 0;

  function settle() {
    // a stray scroll while the page is still opening (trackpad momentum,
    // a wheel nudge) must not carry the visitor on to hall 2
    if (performance.now() - startedAt < 1200) return;
    const pos = (window.scrollY - trackStart) / step;
    if (pos <= 0 || pos >= N - 1) return;          // above the first hall or at the last
    const base = Math.floor(pos);
    const frac = pos - base;
    if (frac < 0.005 || frac > 0.995) return;       // already on a hall
    go(scrollDir > 0 ? base + 1 : base);
  }

  let wheelSum = 0, wheelReady = false, lastWheelAt = 0;
  // back to this page from the browser's memory (Back button): start over
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) { wheelReady = false; lastWheelAt = performance.now(); }
  });
  const WHEEL_STEP = 60;  // wheel distance (px) that moves one hall
  function onWheel(e) {
    if (e.ctrlKey) return;                                   // pinch-zoom
    if (programOpen && e.target.closest && e.target.closest(".vr-talk")) return; // reading the program
    const dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : 0;
    if (!dy) return;
    const y = window.scrollY;
    const end = trackStart + (N - 1) * step;
    if (y < trackStart - 2 || y > end + 2) return;          // gallery not filling the view
    const dir = dy > 0 ? 1 : -1;
    const here = Math.round((y - trackStart) / step);
    e.preventDefault();
    // Wheel input still arriving from the page you came from (many mice
    // keep sending scroll events for a while after the wheel stops) must not
    // move the hall: ignore the wheel until it has been quiet for a moment.
    if (!wheelReady) {
      const now = performance.now();
      const quiet = now - (lastWheelAt || startedAt);
      lastWheelAt = now;
      if (quiet < 250) return;
      wheelReady = true;
    }
    // the hall is the whole page: nothing to scroll to before the first
    // hall or after the last one
    if ((dir < 0 && here <= 0 && y <= trackStart + 2) || (dir > 0 && here >= N - 1 && y >= end - 2)) return;
    // While the camera is walking, the wheel is ignored. Once it has
    // arrived, the next WHEEL_STEP of scrolling (one notch on a normal
    // wheel) walks one more hall. Scrolling on keeps stepping, one hall per
    // walk, and can never run ahead of what is on screen.
    if (cur !== target) { wheelSum = 0; return; }
    if (Math.sign(wheelSum) !== dir) wheelSum = 0;
    wheelSum += dy;
    if (Math.abs(wheelSum) < WHEEL_STEP) return;
    wheelSum = 0;
    scrollDir = dir;
    go(Math.round(target) + dir);
  }

  function kick() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  let lastFrame = 0;
  let walk = null;   // { from, to, at, dur, moving }
  function startWalk(i) {
    const now = performance.now();
    const moving = !!walk || Math.abs(target - cur) > 0.01;
    walk = { from: cur, to: i, at: now, moving,
             dur: Math.min(1100, 650 + 150 * (Math.abs(i - cur) - 1)) };
  }
  function frame(now) {
    raf = 0;
    // easing measured in time, not frames, so a dropped frame does not jolt
    // the camera (k = how much of the gap closes in one 60 fps frame)
    const dt = lastFrame ? Math.min(100, now - lastFrame) : 16.7;
    lastFrame = now;
    const k = (r) => 1 - Math.pow(1 - r, dt / 16.7);
    if (walk && walk.to === target && !reduceMotion) {
      // a hall-to-hall walk: fixed length, eases in and out, ends cleanly
      const t = Math.min(1, (now - walk.at) / walk.dur);
      const e = walk.moving
        ? 1 - Math.pow(1 - t, 3)                                   // already moving: ease out
        : (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // from rest: ease in-out
      cur = walk.from + (walk.to - walk.from) * e;
      if (t >= 1) { cur = target; walk = null; }
    } else {
      // following a touch swipe or the scrollbar
      walk = null;
      cur += (target - cur) * (reduceMotion ? 1 : k(0.12));
      if (Math.abs(target - cur) < 0.002) cur = target;
    }
    look.x += (lookTarget.x - look.x) * k(0.1);
    look.y += (lookTarget.y - look.y) * k(0.1);
    if (Math.abs(lookTarget.x - look.x) < 0.01) look.x = lookTarget.x;
    if (Math.abs(lookTarget.y - look.y) < 0.01) look.y = lookTarget.y;

    render();

    const settled = cur === target &&
      look.x === lookTarget.x && look.y === lookTarget.y;
    if (!settled) kick();
    else { frames = 0; lastFrame = 0; }
    if (!settled && !lite) watchSpeed();
  }

  function render() {
    const cz = -cur * S;
    const camZ = cz;
    const yaw = look.x * 2.25;                // mouse look: up to 2.25° left/right
    const pitch = 3.5 - look.y * 1.25;        // and 1.25° up/down
    const shift = Math.round(baseShift * 10) / 10;
    if (shift !== lastShift) {
      lastShift = shift;
      root.style.setProperty("--shift", shift + "px");
    }
    const wt =
      `translateZ(${persp}px) rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) ` +
      `translate3d(0px, 0px, ${(-camZ).toFixed(1)}px)`;
    if (wt !== lastWT) {
      lastWT = wt;
      world.style.transform = wt;
    }

    // Cull what is behind the camera, too far ahead, or in a hall that is
    // still hidden behind the current stage.
    const far = camZ - S * 2.3;
    const here = Math.min(N - 1, Math.floor(cur));
    const stageOp = fades[here] ? fades[here].op : 1;
    const lastHall = here + (stageOp < 1 || cur > here ? 1 : 0);

    // Only the hall you are in and its neighbours stay loaded; the rest are
    // taken out of rendering so the graphics chip is not holding five halls
    // (too many large layers is what leaves a hall half-drawn).
    const lo = Math.max(0, Math.min(here - 1, Math.floor(target)));
    const hi = Math.min(N - 1, Math.max(here + 1, Math.ceil(target)));
    if (lo !== shownLo || hi !== shownHi) {
      shownLo = lo;
      shownHi = hi;
      hallEls.forEach((g, h) => { g.style.display = h >= lo && h <= hi ? "" : "none"; });
    }
    for (const it of items) {
      const show = it.zMax < camZ - 2 && it.zMax > far && it.hall <= lastHall;
      if (show !== it.shown) {
        it.shown = show;
        it.el.style.visibility = show ? "" : "hidden";
      }
    }

    // Dissolve each hall's stage wall as the camera walks up to it
    for (const fd of fades) {
      const dist = SCREEN_Z - (cur - fd.hall) * S;
      const op = Math.min(1, Math.max(0, (dist - 260) / 560));
      if (Math.abs(op - fd.op) > 0.001) {
        fd.op = op;
        for (const e of fd.els) e.style.opacity = op.toFixed(3);
      }
    }

    const p = (N > 1 ? cur / (N - 1) : 1).toFixed(3);
    if (p !== lastBar) {
      lastBar = p;
      bar.style.transform = `scaleX(${p})`;
    }

    trackWalk();
    const idx = Math.min(N - 1, Math.max(0, Math.round(cur)));
    if (idx !== active) setActive(idx);
  }

  function setActive(i) {
    active = i;
    talks.forEach((t, k) => {
      const on = k === i;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-hidden", on ? "false" : "true");
      if (!on) toggleDetails(false, t);
    });
    if (walkDest < 0) markHallBtn(i);
    stepBtns.forEach((b) => {
      const dir = +b.dataset.dir;
      b.disabled = (dir < 0 && i === 0) || (dir > 0 && i === N - 1);
    });
    const t = talks[i];
    root.style.setProperty("--accent", t.dataset.accent);
    if (counter) counter.textContent = String(i + 1).padStart(2, "0");
    live.textContent = `Hall ${i + 1} of ${N}: ${t.dataset.year} ${t.dataset.event}. ${t.querySelector(".vr-title").textContent}`;
    if (history.replaceState) history.replaceState(null, "", "#" + t.dataset.hall);
    if (capMeta) {
      // the title is on the sign above the screen; the caption keeps when / where
      caption.setAttribute("aria-label", "Details: " + t.querySelector(".vr-title").textContent.trim());
      const loc = splitLocation(t.dataset.location);
      capMeta.textContent = `${t.dataset.day} · ${t.dataset.time} · ${loc.city}`;
    }
  }

  /** Solid (current) hall button. */
  function markHallBtn(i) {
    hallBtns.forEach((b, k) => {
      b.classList.toggle("is-active", k === i);
      b.classList.remove("is-going");
      if (k === i) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }

  // Walking to a hall: its button fills from the bottom up as the camera
  // gets there, and turns solid once the hall has arrived and been drawn.
  let walkDest = -1, walkFrom = 0, walkAt = 0, arriveRaf = 0;
  function trackWalk() {
    if (walkDest < 0) return;
    // the camera came to rest somewhere else (the walk was interrupted)
    if (cur === target && Math.abs(target - walkDest) > 0.002 && performance.now() - walkAt > 400) {
      walkDest = -1;
      markHallBtn(Math.round(cur));
      return;
    }
    const span = Math.abs(walkDest - walkFrom);
    const p = span > 0 ? Math.min(1, Math.max(0, 1 - Math.abs(walkDest - cur) / span)) : 1;
    const b = hallBtns[walkDest];
    if (b) b.style.setProperty("--fill", p.toFixed(3));
    if (cur === target && Math.abs(target - walkDest) < 0.002 && !arriveRaf) {
      // two frames later the browser has painted the hall
      arriveRaf = requestAnimationFrame(() => {
        arriveRaf = requestAnimationFrame(() => {
          arriveRaf = 0;
          if (walkDest < 0 || cur !== target) return;
          const d = walkDest;
          walkDest = -1;
          markHallBtn(d);
        });
      });
    }
  }

  function go(i, instant) {
    i = Math.min(N - 1, Math.max(0, i));
    if (i !== Math.round(cur) || Math.abs(cur - i) > 0.002) {
      walkDest = i;
      walkFrom = cur;
      walkAt = performance.now();
      hallBtns.forEach((b, k) => {
        b.classList.toggle("is-going", k === i);
        b.classList.remove("is-active");
        b.removeAttribute("aria-current");
      });
      if (hallBtns[i]) hallBtns[i].style.setProperty("--fill", "0");
    }
    // Jump the scroll position straight to the hall; the walk you see is
    // the camera easing after it (see frame()). The browser's own smooth
    // scroll is not used: Chrome cancels it whenever more wheel input
    // arrives, which left the camera stuck while you kept scrolling.
    if (!instant && Math.abs(i - cur) > 0.002) startWalk(i);
    // Set the camera's destination here and now. Waiting for the browser's
    // scroll event to report it let the animation loop think it had
    // arrived and go to sleep (only a mouse move woke it up again).
    target = i;
    window.scrollTo({ top: trackStart + i * step, behavior: "auto" });
    lastY = window.scrollY;
    kick();
  }

  function toggleProgram(on = !programOpen, moveFocus = true) {
    programOpen = on;
    root.classList.toggle("is-program", on);
    if (detailsBtn) {
      detailsBtn.setAttribute("aria-expanded", String(on));
      detailsBtn.title = on ? "Close details (Esc)" : "Talk details";
    }
    if (on) {
      hint.classList.add("is-hidden");
      const t = talks[active];
      if (t) {
        t.scrollTop = 0;
        const c = t.querySelector(".vr-close");
        if (moveFocus && c) setTimeout(() => c.focus({ preventScroll: true }), 50);
      }
    } else if (moveFocus && detailsBtn && root.contains(document.activeElement) &&
      document.activeElement.closest(".vr-talk")) {
      detailsBtn.focus({ preventScroll: true });
    }
  }

  /** Clicking a sign: open the program for that hall, or walk to it first. */
  function openFrom(h) {
    if (active === h) toggleProgram(true);
    else go(h);
  }


  function toggleDetails(open, t = talks[active]) {
    if (!t) return;
    const btn = t.querySelector(".vr-more");
    const isOpen = open === undefined ? !t.classList.contains("is-open") : open;
    t.classList.toggle("is-open", isOpen);
    if (btn) {
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.textContent = isOpen ? "Less" : "More details";
    }
  }

  // ---------- Events ----------
  if (detailsBtn) detailsBtn.addEventListener("click", () => toggleProgram());
  if (caption) caption.addEventListener("click", () => toggleProgram(true));
  talks.forEach((t) => {
    t.setAttribute("tabindex", "-1");
    const c = t.querySelector(".vr-close");
    if (c) c.addEventListener("click", () => toggleProgram(false));
  });
  hallBtns.forEach((b) => b.addEventListener("click", () => go(+b.dataset.index)));
  stepBtns.forEach((b) => b.addEventListener("click", () => go(active + +b.dataset.dir)));
  talks.forEach((t) => {
    const btn = t.querySelector(".vr-more");
    if (btn) btn.addEventListener("click", () => toggleDetails(undefined, t));
  });

  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    const r = root.getBoundingClientRect();
    if (r.bottom < window.innerHeight * 0.5 || r.top > window.innerHeight * 0.5) return; // gallery not in view
    if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
    else if (e.key === "Escape" && programOpen) { toggleProgram(false); }
  });

  if (finePointer && !reduceMotion) {
    viewport.addEventListener("pointermove", (e) => {
      if (lite) return;
      const vh = window.innerHeight - hdr;
      lookTarget.x = Math.round((e.clientX / window.innerWidth - 0.5) * 40) / 20;
      lookTarget.y = Math.round(((e.clientY - hdr) / vh - 0.5) * 40) / 20;
      if (lookTarget.x !== look.x || lookTarget.y !== look.y) kick();
    });
    viewport.addEventListener("pointerleave", () => {
      if (lite) return;
      lookTarget.x = 0;
      lookTarget.y = 0;
      kick();
    });
  }

  window.addEventListener("scroll", readScroll, { passive: true });
  if (hasScrollEnd) window.addEventListener("scrollend", settle);
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("hashchange", () => {
    const i = talks.findIndex((t) => "#" + t.dataset.hall === location.hash);
    if (i >= 0 && i !== active) go(i);
  });
  window.addEventListener("resize", () => {
    const keep = target;
    layout();
    window.scrollTo({ top: trackStart + keep * step, behavior: "auto" });
    readScroll();
  });

  // ---------- Start ----------
  // the hall in the link wins over the browser restoring the old scroll position
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  root.classList.add("is-ready");
  layout();

  // Open on the hall named in the link (#talk-...). The cards carry that name
  // in data-hall, not as an id, so the browser has no card to jump to itself.
  function toLinkedHall() {
    const i = talks.findIndex((t) => "#" + t.dataset.hall === location.hash);
    if (i < 0) return;
    window.scrollTo({ top: trackStart + i * step, behavior: "auto" });
    readScroll();
    cur = target;
    render();
  }
  toLinkedHall();
  readScroll();
  cur = target;
  render();
  if (document.readyState === "complete") requestAnimationFrame(toLinkedHall);
  else window.addEventListener("load", () => requestAnimationFrame(toLinkedHall), { once: true });
})();
