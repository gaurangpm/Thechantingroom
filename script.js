/* ==========================================================
   The Chanting Room – Naam Jap counter
   - Tap / click / Space / Enter to count
   - Mala ring fills every 108 counts
   - Progress saved in the browser (localStorage) so it survives reloads
   ========================================================== */

(function () {
  "use strict";

  const MALA_SIZE = 108;
  const STORAGE_KEY = "chantingRoomCounter";

  // ---------- Elements ----------
  const countEl = document.getElementById("count");
  const malasEl = document.getElementById("malas");
  const todayEl = document.getElementById("today");
  const mantraTextEl = document.getElementById("mantraText");
  const ringEl = document.getElementById("ring");
  const mantraEl = document.getElementById("mantra");
  const tapBtn = document.getElementById("tapBtn");
  const undoBtn = document.getElementById("undoBtn");
  const resetBtn = document.getElementById("resetBtn");
  const vibrateEl = document.getElementById("vibrateToggle");

  // SVG ring geometry (r = 100 in viewBox 0 0 220 220)
  const RADIUS = 100;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  if (ringEl) {
    ringEl.style.strokeDasharray = CIRCUMFERENCE;
  }

  // ---------- State ----------
  const state = {
    total: 0,        // all-time count
    today: 0,        // count for today
    day: todayKey(), // date string used to reset "today"
    mantra: "",
    vibrate: true
  };

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  // ---------- Storage (safe if blocked) ----------
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) {
        Object.assign(state, saved);
      }
    } catch (e) {
      /* storage unavailable or corrupt – start fresh */
    }
    if (state.day !== todayKey()) {
      state.today = 0;
      state.day = todayKey();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* ignore */
    }
  }

  // ---------- Rendering ----------
  function render() {
    const inMala = state.total % MALA_SIZE;
    const malas = Math.floor(state.total / MALA_SIZE);

    countEl.textContent = inMala;
    malasEl.textContent = malas;
    todayEl.textContent = state.today;
    updateMantraText();

    // Ring shows progress through the current mala
    const progress = inMala / MALA_SIZE;
    ringEl.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);

    if (vibrateEl) {
      vibrateEl.checked = state.vibrate;
    }
  }

  // Brief glow on the mantra text each time a tap is registered
  function glowMantra() {
    if (!mantraTextEl || mantraTextEl.hidden) return;
    mantraTextEl.animate(
      [
        { textShadow: "0 0 0 rgba(245, 160, 74, 0)" },
        { textShadow: "0 0 14px rgba(245, 160, 74, 0.95), 0 0 4px rgba(255, 210, 150, 0.9)" },
        { textShadow: "0 0 0 rgba(245, 160, 74, 0)" }
      ],
      { duration: 550, easing: "ease-out" }
    );
  }

  // Shows the entered mantra under the count inside the circle
  function updateMantraText() {
    if (!mantraTextEl) return;
    const text = (state.mantra || "").trim();
    mantraTextEl.textContent = text;
    mantraTextEl.hidden = text === "";
    mantraTextEl.title = text;
  }

  function setMantraFromInput() {
    state.mantra = mantraEl.value.trim();
    updateMantraText();
    save();
  }

  // ---------- Actions ----------

  // Expanding circular waves from the mala circle on each count.
  // If a mantra is entered, the rings are made of that text; otherwise they are plain rings.
  let rippleSeq = 0;
  const SVG_NS = "http://www.w3.org/2000/svg";
  const RING_LENGTH = 2 * Math.PI * 100; // circumference of the ring path (radius 100)

  function makePlainRing(width) {
    const ring = document.createElement("span");
    ring.className = "ripple";
    ring.style.borderWidth = width + "px";
    return ring;
  }

  function makeTextRing(mantra) {
    rippleSeq += 1;
    const id = "ripple-path-" + rippleSeq;

    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 220 220");
    svg.setAttribute("class", "ripple ripple-text");

    const defs = document.createElementNS(SVG_NS, "defs");
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("id", id);
    path.setAttribute("d", "M110,10 a100,100 0 1,1 0,200 a100,100 0 1,1 0,-200");
    defs.appendChild(path);
    svg.appendChild(defs);

    // Repeat the mantra around the full circle
    const unit = mantra + "   \u2022   ";
    const repeats = Math.max(1, Math.round(RING_LENGTH / (unit.length * 8)));
    const text = document.createElementNS(SVG_NS, "text");
    text.setAttribute("font-size", "13");
    text.setAttribute("style", "fill:var(--accent);font-weight:600;letter-spacing:1px");

    const textPath = document.createElementNS(SVG_NS, "textPath");
    textPath.setAttribute("href", "#" + id);
    textPath.setAttribute("textLength", String(Math.round(RING_LENGTH - 4)));
    textPath.setAttribute("lengthAdjust", "spacing");
    textPath.textContent = unit.repeat(repeats);

    text.appendChild(textPath);
    svg.appendChild(text);
    return svg;
  }

  function spawnRipples() {
    const wrap = document.getElementById("malaWrap");
    if (!wrap) return;

    const mantra = (state.mantra || "").trim();
    const waves = [
      { duration: 900, width: 4 },
      { duration: 1400, width: 2 }
    ];

    waves.forEach(function (wave) {
      const ring = mantra ? makeTextRing(mantra) : makePlainRing(wave.width);
      wrap.appendChild(ring);

      const anim = ring.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.6)", opacity: 0.95 },
          { transform: "translate(-50%, -50%) scale(1.6)", opacity: 0 }
        ],
        { duration: wave.duration, easing: "ease-out", fill: "forwards" }
      );
      anim.onfinish = function () {
        ring.remove();
      };
    });
  }

  function tap() {
    if (state.day !== todayKey()) {
      state.today = 0;
      state.day = todayKey();
    }
    state.total += 1;
    state.today += 1;
    spawnRipples();
    glowMantra();

    if (state.vibrate && "vibrate" in navigator) {
      navigator.vibrate(12);
    }

    save();
    render();
  }

  function undo() {
    if (state.total === 0) return;
    state.total -= 1;
    if (state.today > 0) state.today -= 1;
    save();
    render();
  }

  function reset() {
    const ok = window.confirm("Reset the counter to zero? This cannot be undone.");
    if (!ok) return;
    state.total = 0;
    state.today = 0;
    save();
    render();
  }

  // ---------- Events ----------
  tapBtn.addEventListener("click", tap);
  document.getElementById("malaWrap").addEventListener("click", tap);
  undoBtn.addEventListener("click", undo);
  resetBtn.addEventListener("click", reset);

  mantraEl.addEventListener("input", setMantraFromInput);

  if (vibrateEl) {
    vibrateEl.addEventListener("change", function () {
      state.vibrate = vibrateEl.checked;
      save();
    });
  }

  // Keyboard: Space or Enter counts, unless typing in the mantra box
  document.addEventListener("keydown", function (e) {
    const typing =
      e.target.tagName === "INPUT" ||
      e.target.tagName === "TEXTAREA" ||
      e.target.tagName === "BUTTON";
    if (typing) return;
    if (e.code === "Space" || e.key === "Enter") {
      e.preventDefault();
      tap();
    }
  });

  // ---------- About popup ----------
  const aboutModal = document.getElementById("aboutModal");
  const aboutClose = aboutModal ? aboutModal.querySelector(".modal-close") : null;
  let lastFocus = null;

  function openAbout(e) {
    if (e) e.preventDefault();
    if (!aboutModal) return;
    lastFocus = document.activeElement;
    aboutModal.hidden = false;
    document.body.classList.add("modal-open");
    if (aboutClose) aboutClose.focus();
  }

  function closeAbout() {
    if (!aboutModal || aboutModal.hidden) return;
    aboutModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll(".open-about").forEach(function (el) {
    el.addEventListener("click", openAbout);
  });

  if (aboutModal) {
    aboutModal.addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-close")) closeAbout();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAbout();
    });
  }

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ---------- Theme picker ----------
  const THEME_KEY = "chantingRoomTheme";
  const themeButtons = document.querySelectorAll(".theme-option");
  const themeToggle = document.getElementById("themeToggle");
  const themeMenu = document.getElementById("themeMenu");

  // Themes that exist on the site. Anything else (for example, a theme that has
  // been removed and is still saved on a visitor's device) falls back to Saffron.
  const THEME_NAMES = [
    "classic", "saffron", "sandalwood", "rudraksha", "indigo",
    "violet", "green", "blue", "emerald", "royal-violet", "navy"
  ];

  function applyTheme(name) {
    const theme = THEME_NAMES.indexOf(name) !== -1 ? name : "saffron";
    if (theme === "classic") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
    }
    themeButtons.forEach(function (btn) {
      btn.setAttribute("aria-checked", btn.dataset.theme === theme ? "true" : "false");
    });
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      /* ignore */
    }
  }

  // Dropdown open / close
  function setMenu(open) {
    themeMenu.classList.toggle("open", open);
    themeToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  themeToggle.addEventListener("click", function (e) {
    e.stopPropagation();
    setMenu(!themeMenu.classList.contains("open"));
  });

  themeButtons.forEach(function (btn) {
    function choose() {
      applyTheme(btn.dataset.theme);
      setMenu(false);
      themeToggle.focus();
    }
    btn.addEventListener("click", choose);
    btn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        choose();
      }
    });
  });

  // Close when clicking anywhere else, or pressing Escape
  document.addEventListener("click", function (e) {
    if (!themeMenu.contains(e.target) && e.target !== themeToggle) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      setMenu(false);
    }
  });

  let savedTheme = "saffron";
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "saffron";
  } catch (e) {
    /* ignore */
  }
  applyTheme(savedTheme);

  // ---------- Opening ripple ----------
  // Plays once on each page load: rings spread from the centre and the
  // page is revealed as the background fades away.
  function playIntro() {
    const intro = document.createElement("div");
    intro.className = "intro";
    intro.setAttribute("aria-hidden", "true");

    const waves = [0, 260, 520];
    waves.forEach(function (delay) {
      const ring = document.createElement("span");
      ring.className = "intro-ring";
      intro.appendChild(ring);
      ring.animate(
        [
          { transform: "scale(0.2)", opacity: 0.9 },
          { transform: "scale(4)", opacity: 0 }
        ],
        { duration: 1400, delay: delay, easing: "ease-out", fill: "both" }
      );
    });

    document.body.appendChild(intro);

    const fade = intro.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 700, delay: 1300, easing: "ease-in", fill: "forwards" }
    );
    fade.onfinish = function () {
      intro.remove();
    };
  }

  playIntro();

  // ---------- Init ----------
  load();
  if (mantraEl) {
    mantraEl.value = state.mantra || "";
  }
  render();
})();
