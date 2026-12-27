/**
 * Starlight Sakura Sanctuary — 100% Code-Driven Live Animated Canvas Engine
 * Renders the cherry blossom tree & entire night sanctuary LIVE from Python-generated
 * botanical geometry (`scene_data.json` produced by `generate_scene.py`) — ZERO cherry
 * blossom background images!
 *
 * Features:
 *  - Flowing Aurora Borealis ribbons, Milky Way stardust band, moon & volumetric light shafts
 *  - 3 atmospheric mountain ridges with snow-lit rims, pine forest silhouettes & shoreline mist
 *  - Shimmering mirror lake reflecting the moon, aurora & glowing pink blossoms + lotus lanterns
 *  - Sculpted tapered cherry blossom tree with flared roots, growing live from a starlight seed
 *  - Individual organic branch-by-branch breeze swaying & wind gust physics
 *  - Depth-layered glowing 5-petal sakura blossoms, hanging blossom curtains & fairy-light garlands
 *  - Carved glowing stone toro lantern, mossy rocks, wildflowers & swaying lakeside reeds
 *  - Fluttering glowing butterflies, fireflies, rising sky lanterns, drifting petals & snow bokeh
 *  - Interactive bouquet wish, click-any-flower wishes, water ripples & willow fireworks
 */

(function () {
  "use strict";

  const FALLBACK_WISHES = [
    "May every falling petal carry away yesterday’s worries, and every blooming branch welcome a year of radiant peace.",
    "May 2027 unfold like moonlight over still water — serene, luminous, and full of gentle wonders.",
    "Wishing you brave new roots, restful nights, warm laughter, and dreams glowing in full bloom.",
    "May kindness find you in every season, and may your heart stay bright beneath the aurora stars.",
    "Here is to quiet miracles, peaceful mornings, and a thousand golden moments lighting your path in 2027.",
    "May your days feel soft like falling snow, hopeful like spring blossoms, and bright as lanterns on the lake.",
  ];

  const FLOWER_WISHES = [
    "May this peaceful year bring you quiet joy, gentle healing, and people who brighten your heart.",
    "Every small hope you carry today will bloom gracefully in 2027. Keep dreaming softly and bravely.",
    "May your nights feel calm as drifting snow, and your mornings shine warm with fresh beginnings.",
    "Wishing you radiant health, deep serenity, and memories that sparkle like fairy lights forever.",
    "May every closed door open gently toward something kinder, calmer, and far more magical in 2027.",
    "You deserve a year filled with soft laughter, fearless growth, and dreams that gently take flight.",
    "May love surround you peacefully, courage guide every step, and warmth rest easily in your soul.",
    "Let yesterday drift away like sakura on the breeze — your brightest season is blooming right now.",
    "May calm skies, good fortune, and wonder walk beside you through all twelve months of 2027.",
    "Like starlight mirrored on still water, may every kindness you give return to you twice as bright.",
  ];

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  const easeOutBack = (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  const isLocalPythonBackend =
    (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    /^https?:$/.test(window.location.protocol) &&
    window.location.port === "8000";

  // DOM References
  const canvas = document.getElementById("sceneCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const sceneGlowVeil = document.getElementById("sceneGlowVeil");
  const introCurtain = document.getElementById("introCurtain");
  const beginBtn = document.getElementById("beginBtn");
  const wishOverlay = document.getElementById("wishOverlay");
  const recipientLine = document.getElementById("recipientLine");
  const wishQuote = document.getElementById("wishQuote");
  const senderLine = document.getElementById("senderLine");
  const stageText = document.getElementById("stageText");
  const countdownLabel = document.getElementById("countdownLabel");
  const countdownValue = document.getElementById("countdownValue");
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMinutes = document.getElementById("cdMinutes");
  const cdSeconds = document.getElementById("cdSeconds");
  const countdownSubtitle = document.getElementById("countdownSubtitle");
  const scrollProgressEl = document.getElementById("scrollProgress");
  const scrollCue = document.getElementById("scrollCue");
  const glowBouquetBtn = document.getElementById("glowBouquetBtn");
  const bouquetCanvas = document.getElementById("bouquetCanvas");
  const bCtx = bouquetCanvas ? bouquetCanvas.getContext("2d") : null;

  const flowerWishPopup = document.getElementById("flowerWishPopup");
  const flowerWishText = document.getElementById("flowerWishText");
  const closeFlowerWishBtn = document.getElementById("closeFlowerWishBtn");

  const playMusicBtn = document.getElementById("playMusicBtn");
  const musicLabel = document.getElementById("musicLabel");
  const eqBars = document.getElementById("eqBars");
  const trackBtn = document.getElementById("trackBtn");
  const trackLabel = document.getElementById("trackLabel");
  const windToggleBtn = document.getElementById("windToggleBtn");
  const windLabel = document.getElementById("windLabel");
  const volumeSlider = document.getElementById("volumeSlider");
  const blowBtn = document.getElementById("blowBtn");
  const fireworkBtn = document.getElementById("fireworkBtn");
  const globeToggleBtn = document.getElementById("globeToggleBtn");
  const globeLabel = document.getElementById("globeLabel");
  const replayBtn = document.getElementById("replayBtn");
  const wishBtn = document.getElementById("wishBtn");

  // Story Chapter Controls
  const chapterStarBtn = document.getElementById("chapterStarBtn");
  const chapterBreezeBtn = document.getElementById("chapterBreezeBtn");
  const lanternWishForm = document.getElementById("lanternWishForm");
  const lanternWishInput = document.getElementById("lanternWishInput");
  const wishChips = document.getElementById("wishChips");
  const midnightFinaleBtn = document.getElementById("midnightFinaleBtn");
  const openPersonalizeCardBtn = document.getElementById("openPersonalizeCardBtn");
  const globeToggleCardBtn = document.getElementById("globeToggleCardBtn");
  const globeShakeBtn = document.getElementById("globeShakeBtn");
  const chapterDots = Array.from(document.querySelectorAll(".chapter-dot"));

  const wishModal = document.getElementById("wishModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const wishForm = document.getElementById("wishForm");
  const toInput = document.getElementById("toInput");
  const fromInput = document.getElementById("fromInput");
  const messageInput = document.getElementById("messageInput");
  const randomWishBtn = document.getElementById("randomWishBtn");
  const shareUrlOutput = document.getElementById("shareUrlOutput");
  const copyLinkBtn = document.getElementById("copyLinkBtn");
  const saveStatus = document.getElementById("saveStatus");
  const toastEl = document.getElementById("toast");

  const symphony = new window.SakuraSymphony();

  // Viewport & State
  let W = window.innerWidth;
  let H = window.innerHeight;
  let lastResizeW = W;
  let lastResizeH = H;
  let isMobile = W <= 900;
  let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
  let lastFrameTime = performance.now();
  let sceneTime = 0;
  let growthTime = 0;
  let started = false;
  let overlayShown = false;
  let bloomChimePlayed = false;
  let targetYear = 2027;
  let toastTimer = null;
  let flowerWishTimer = null;
  let lastFlowerWishIdx = -1;

  // Python-Generated Scene Data (`scene_data.json` from `generate_scene.py`)
  let rawSceneData = null;
  let variant = null;
  let branchById = [];
  let branchOffsets = []; // Per-frame cached wind offset per branch

  // Wind, Pointer & 3D Parallax
  let windBase = 0.45;
  let windGust = 0;
  let gustTarget = 0;
  let pointer = { x: -999, y: -999, vx: 0, vy: 0, active: false, type: "mouse" };
  let hoveredFlower = null;
  let hoveredNote = null;
  let parallaxTargetX = 0;
  let parallaxTargetY = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let rawScrollProgress = 0;
  let scrollProgress = 0;
  let bouquetMotes = [];
  let lastCountdownSec = -1;
  let midnightCelebrated = false;

  // Sakura Snow Globe Mode
  let snowGlobeMode = false;
  let snowGlobeBlend = 0;
  let snowGlobeShake = 0;
  let snowGlobeVortex = 0;

  // Live Ambient Collections
  let stars = [];
  let milkyWayDots = [];
  let clouds = [];
  let mistWisps = [];
  let dreamFogBands = [];
  let lightOrbs = [];
  let lotusLanterns = [];
  let reeds = [];
  let treeLanterns = [];
  let shootingStars = [];
  let driftingPetals = [];
  let snowflakes = [];
  let skyLanterns = [];
  let wishNotes = [];
  let fireflies = [];
  let butterflies = [];
  let magicSparks = [];
  let cursorTrail = [];
  let fireworks = [];
  let ripples = [];
  let groundPetals = [];
  let ambientGlints = [];

  const SEED_WISH_NOTES = [
    "Peace & gentle mornings in 2027",
    "May every dream bloom softly",
    "Love, laughter & radiant health",
    "New beginnings under sakura skies",
    "Courage for every quiet leap",
  ];

  let nextFireworkTime = 9.0;
  let nextLanternTime = 2.8;
  let nextShootingStarTime = 4.6;

  // Cached Sprites
  let flowerSprites = [];
  let petalSprites = [];
  let glowSpriteGold = null;
  let glowSpritePink = null;
  let glowSpriteMint = null;
  let glowSpriteLavender = null;
  let moonCanvas = null;

  let layout = {
    horizonY: 0,
    treeX: 0,
    treeY: 0,
    lanternX: 0,
    lanternY: 0,
    moonX: 0,
    moonY: 0,
    moonR: 0,
    scale: 1,
    canopyCenterX: 0,
    canopyCenterY: 0,
    canopyRx: 0,
    canopyRy: 0,
  };

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function showFlowerWish(prefixLabel = "✨ Blossom Wish") {
    let idx = Math.floor(Math.random() * FLOWER_WISHES.length);
    if (idx === lastFlowerWishIdx) idx = (idx + 1) % FLOWER_WISHES.length;
    lastFlowerWishIdx = idx;
    const labelEl = flowerWishPopup.querySelector(".fw-label");
    if (labelEl) labelEl.textContent = prefixLabel;
    flowerWishText.textContent = `“${FLOWER_WISHES[idx]}”`;
    flowerWishPopup.classList.remove("hidden");
    flowerWishPopup.style.animation = "none";
    void flowerWishPopup.offsetWidth;
    flowerWishPopup.style.animation = "";

    clearTimeout(flowerWishTimer);
    flowerWishTimer = setTimeout(() => flowerWishPopup.classList.add("hidden"), 7200);
  }

  /* -------------------------------------------------------------------------- */
  /*  Offscreen High-Craft Procedural Sprites                                   */
  /* -------------------------------------------------------------------------- */
  function createGlowSprite(inner, mid, size = 76) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const cx = size / 2;
    const grad = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.32, mid);
    grad.addColorStop(1, "rgba(255,200,230,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function createBlossomSprite(palette, size = 76) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.36;

    const halo = g.createRadialGradient(cx, cy, r * 0.08, cx, cy, size * 0.49);
    halo.addColorStop(0, palette.glowInner);
    halo.addColorStop(0.45, palette.glowOuter);
    halo.addColorStop(1, "rgba(255, 160, 210, 0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
    g.fill();

    for (let i = 0; i < 5; i++) {
      g.save();
      g.translate(cx, cy);
      g.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);

      const grad = g.createLinearGradient(0, -r, 0, -r * 0.05);
      grad.addColorStop(0, palette.tip);
      grad.addColorStop(0.52, palette.mid);
      grad.addColorStop(1, palette.core);

      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, -r * 0.1);
      g.bezierCurveTo(r * 0.46, -r * 0.32, r * 0.5, -r * 0.94, r * 0.14, -r * 0.99);
      g.lineTo(0, -r * 0.8);
      g.lineTo(-r * 0.14, -r * 0.99);
      g.bezierCurveTo(-r * 0.5, -r * 0.94, -r * 0.46, -r * 0.32, 0, -r * 0.1);
      g.closePath();
      g.fill();

      g.strokeStyle = "rgba(255, 250, 255, 0.55)";
      g.lineWidth = 0.7;
      g.stroke();
      g.restore();
    }

    const coreGlow = g.createRadialGradient(cx, cy, 0, cx, cy, r * 0.24);
    coreGlow.addColorStop(0, "#fff9dc");
    coreGlow.addColorStop(0.55, palette.center);
    coreGlow.addColorStop(1, "rgba(255,100,160,0)");
    g.fillStyle = coreGlow;
    g.beginPath();
    g.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
    g.fill();

    for (let s = 0; s < 8; s++) {
      const a = (s * Math.PI * 2) / 8 + 0.2;
      const len = r * (0.24 + (s % 2) * 0.06);
      g.strokeStyle = "rgba(255, 232, 168, 0.92)";
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      g.stroke();
      g.fillStyle = "#fff4bd";
      g.beginPath();
      g.arc(cx + Math.cos(a) * len, cy + Math.sin(a) * len, 1.45, 0, Math.PI * 2);
      g.fill();
    }
    return c;
  }

  function createPetalSprite(colorTop, colorBottom, size = 36) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.4;

    const grad = g.createLinearGradient(cx, cy - r, cx, cy + r);
    grad.addColorStop(0, colorTop);
    grad.addColorStop(1, colorBottom);
    g.fillStyle = grad;

    g.shadowColor = "rgba(255, 178, 224, 0.78)";
    g.shadowBlur = 5;
    g.beginPath();
    g.moveTo(cx, cy + r * 0.78);
    g.bezierCurveTo(cx + r * 0.78, cy + r * 0.25, cx + r * 0.74, cy - r * 0.78, cx + r * 0.22, cy - r * 0.86);
    g.lineTo(cx, cy - r * 0.56);
    g.lineTo(cx - r * 0.22, cy - r * 0.86);
    g.bezierCurveTo(cx - r * 0.74, cy - r * 0.78, cx - r * 0.78, cy + r * 0.25, cx, cy + r * 0.78);
    g.closePath();
    g.fill();
    return c;
  }

  function createMoonCanvas(radius) {
    const pad = Math.ceil(radius * 3.1);
    const size = Math.ceil(radius * 2 + pad * 2);
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;

    const halo = g.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius * 3.6);
    halo.addColorStop(0, "rgba(244, 250, 255, 0.56)");
    halo.addColorStop(0.24, "rgba(186, 224, 255, 0.24)");
    halo.addColorStop(0.55, "rgba(196, 178, 244, 0.1)");
    halo.addColorStop(1, "rgba(120, 140, 220, 0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, radius * 3.6, 0, Math.PI * 2);
    g.fill();

    const disc = g.createRadialGradient(cx - radius * 0.3, cy - radius * 0.28, radius * 0.08, cx, cy, radius);
    disc.addColorStop(0, "#ffffff");
    disc.addColorStop(0.62, "#f0f6ff");
    disc.addColorStop(1, "#cedbf4");
    g.fillStyle = disc;
    g.beginPath();
    g.arc(cx, cy, radius, 0, Math.PI * 2);
    g.fill();

    g.save();
    g.beginPath();
    g.arc(cx, cy, radius, 0, Math.PI * 2);
    g.clip();
    const craters = [
      { x: -0.26, y: -0.18, r: 0.28, a: 0.08 },
      { x: 0.3, y: -0.06, r: 0.23, a: 0.065 },
      { x: -0.08, y: 0.36, r: 0.31, a: 0.06 },
      { x: 0.36, y: 0.32, r: 0.14, a: 0.055 },
      { x: -0.44, y: 0.18, r: 0.17, a: 0.05 },
    ];
    for (const cr of craters) {
      g.fillStyle = `rgba(130, 148, 186, ${cr.a})`;
      g.beginPath();
      g.arc(cx + cr.x * radius, cy + cr.y * radius, cr.r * radius, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    return c;
  }

  function buildSprites() {
    const palettes = [
      { tip: "#ffffff", mid: "#ffdfee", core: "#ff99ca", center: "#ff5c9e", glowInner: "rgba(255, 212, 238, 0.74)", glowOuter: "rgba(255, 130, 198, 0.25)" },
      { tip: "#fff4fa", mid: "#ffc4e0", core: "#ff7cb8", center: "#f04c92", glowInner: "rgba(255, 186, 224, 0.68)", glowOuter: "rgba(255, 110, 186, 0.22)" },
      { tip: "#ffebf5", mid: "#ffadd4", core: "#f55ea2", center: "#e03e84", glowInner: "rgba(255, 172, 214, 0.64)", glowOuter: "rgba(244, 96, 170, 0.20)" },
      { tip: "#ffffff", mid: "#eef5ff", core: "#ffc4e2", center: "#ff78b4", glowInner: "rgba(240, 246, 255, 0.75)", glowOuter: "rgba(186, 190, 255, 0.24)" },
    ];
    flowerSprites = palettes.map((p) => createBlossomSprite(p, 76));
    petalSprites = [
      createPetalSprite("#ffffff", "#ffc4e0", 36),
      createPetalSprite("#fff0f7", "#ff9ac8", 36),
      createPetalSprite("#ffd6eb", "#f77ab4", 36),
      createPetalSprite("#ffffff", "#e6f2ff", 36),
    ];
    glowSpriteGold = createGlowSprite("rgba(255, 252, 224, 0.96)", "rgba(255, 200, 112, 0.44)", 72);
    glowSpritePink = createGlowSprite("rgba(255, 240, 250, 0.92)", "rgba(255, 146, 208, 0.44)", 72);
    glowSpriteMint = createGlowSprite("rgba(232, 255, 248, 0.9)", "rgba(128, 240, 214, 0.36)", 72);
    glowSpriteLavender = createGlowSprite("rgba(246, 240, 255, 0.9)", "rgba(188, 162, 255, 0.38)", 72);
  }

  /* -------------------------------------------------------------------------- */
  /*  Python Scene Data Selection & Layout                                      */
  /* -------------------------------------------------------------------------- */
  function selectVariant() {
    if (!rawSceneData) return;
    const useMobile = W <= 900 && H >= W;
    variant = useMobile ? rawSceneData.mobile : rawSceneData.desktop;
    branchById = [];
    branchOffsets = [];
    for (const br of variant.branches) {
      branchById[br.id] = br;
      branchOffsets[br.id] = { dx: 0, dy: 0 };
    }
    computeLayout();
    buildAmbientElements();
    seedGroundPetals();
  }

  function computeLayout() {
    const useMobile = W <= 900 && H >= W;
    layout.horizonY = (variant ? variant.horizonY : (useMobile ? 0.69 : 0.65)) * H;
    layout.treeX = (variant ? variant.treeX : (useMobile ? 0.52 : 0.8)) * W;
    layout.treeY = (variant ? variant.treeY : 0.84) * H;
    layout.lanternX = layout.treeX - (useMobile ? Math.min(112, W * 0.28) : Math.min(176, W * 0.14));
    layout.lanternY = layout.treeY + 8;
    layout.moonX = useMobile ? W * 0.77 : W * 0.5;
    layout.moonY = useMobile ? H * 0.36 : H * 0.18;
    layout.moonR = Math.max(26, Math.min(58, Math.min(W, H) * (useMobile ? 0.08 : 0.068)));
    layout.scale = clamp(Math.min(W / 1280, H / 760), 0.52, 1.25);

    layout.canopyCenterX = useMobile ? W * 0.52 : W * 0.76;
    layout.canopyCenterY = useMobile ? H * 0.57 : H * 0.38;
    layout.canopyRx = useMobile ? W * 0.44 : W * 0.27;
    layout.canopyRy = useMobile ? H * 0.21 : H * 0.28;

    moonCanvas = createMoonCanvas(layout.moonR);
  }

  function buildAmbientElements() {
    stars = [];
    const starCount = Math.floor((W * H) / (isMobile ? 5200 : 4000));
    for (let i = 0; i < starCount; i++) {
      const bright = Math.random() > 0.86;
      stars.push({
        x: Math.random() * W,
        y: Math.random() * layout.horizonY * 0.96,
        r: bright ? 1.5 + Math.random() * 1.2 : 0.35 + Math.random() * 1.15,
        phase: Math.random() * Math.PI * 2,
        speed: 0.75 + Math.random() * 2.2,
        bright,
        tint: Math.random() > 0.72 ? "#d4f0ff" : Math.random() > 0.45 ? "#ffe6f4" : Math.random() > 0.25 ? "#fff4d8" : "#d6fff4",
      });
    }

    milkyWayDots = [];
    const dustCount = isMobile ? 55 : 108;
    for (let i = 0; i < dustCount; i++) {
      const t = Math.random();
      const spread = (Math.random() + Math.random() - 1) * (isMobile ? 48 : 88);
      milkyWayDots.push({
        x: lerp(-W * 0.05, W * 1.05, t),
        y: lerp(layout.horizonY * 0.74, -H * 0.04, t) + spread,
        r: 0.4 + Math.random() * 1.4,
        alpha: 0.14 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      });
    }

    clouds = [];
    const cCount = isMobile ? 6 : 9;
    for (let i = 0; i < cCount; i++) {
      const w = (isMobile ? 140 : 200) + Math.random() * 210;
      const h = 38 + Math.random() * 44;
      const puffs = [];
      const pn = 4 + Math.floor(Math.random() * 2);
      for (let p = 0; p < pn; p++) {
        puffs.push({ ox: (p / (pn - 1) - 0.5) * w * 0.72, oy: (Math.random() - 0.5) * h * 0.34, r: h * (0.68 + Math.random() * 0.5) });
      }
      clouds.push({ x: Math.random() * (W + 300) - 150, y: H * (0.08 + Math.random() * 0.4), speed: 4.5 + Math.random() * 7.5, w, h, alpha: 0.065 + Math.random() * 0.06, puffs });
    }

    mistWisps = [];
    const mCount = isMobile ? 5 : 8;
    for (let i = 0; i < mCount; i++) {
      mistWisps.push({
        x: Math.random() * W,
        y: layout.horizonY - 12 + Math.random() * 28,
        w: (isMobile ? 180 : 300) + Math.random() * 180,
        h: 24 + Math.random() * 24,
        speed: 9 + Math.random() * 13,
        alpha: 0.08 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
      });
    }

    lotusLanterns = [];
    const lotusCount = isMobile ? 5 : 8;
    for (let i = 0; i < lotusCount; i++) {
      const depth = 0.25 + (i / lotusCount) * 0.65;
      lotusLanterns.push({
        x: W * (0.08 + Math.random() * 0.84),
        y: lerp(layout.horizonY + 28, H - 56, depth),
        vx: (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 4.5) * depth,
        size: (8 + depth * 12) * (isMobile ? 0.9 : 1),
        phase: Math.random() * Math.PI * 2,
        hue: i % 3 === 0 ? "pink" : i % 3 === 1 ? "gold" : "pearl",
      });
    }

    reeds = [];
    for (let i = 0; i < (isMobile ? 14 : 26); i++) {
      reeds.push({ x: Math.random() * W * 0.3, y: H + 4, h: (42 + Math.random() * 88) * (isMobile ? 0.72 : 1), curve: (Math.random() - 0.35) * 28, phase: Math.random() * Math.PI * 2, hasPlume: Math.random() > 0.58 });
    }
    for (let i = 0; i < (isMobile ? 10 : 18); i++) {
      reeds.push({ x: W - Math.random() * W * 0.24, y: H + 4, h: (36 + Math.random() * 78) * (isMobile ? 0.7 : 1), curve: -(Math.random() - 0.35) * 26, phase: Math.random() * Math.PI * 2, hasPlume: Math.random() > 0.62 });
    }

    treeLanterns = [
      { angle: 0.2, rx: 1.05, ry: 0.62, speed: 0.14, size: 15, front: true, bob: 0.4 },
      { angle: 1.5, rx: 0.92, ry: 0.82, speed: -0.1, size: 12, front: false, bob: 1.8 },
      { angle: 2.35, rx: 1.12, ry: 0.56, speed: 0.12, size: 17, front: true, bob: 3.1 },
      { angle: 3.25, rx: 1.02, ry: 0.7, speed: -0.13, size: 14, front: true, bob: 4.5 },
      { angle: 4.4, rx: 0.88, ry: 0.85, speed: 0.11, size: 11, front: false, bob: 2.2 },
      { angle: 5.3, rx: 1.1, ry: 0.64, speed: 0.15, size: 15, front: true, bob: 5.2 },
    ];

    snowflakes = [];
    for (let i = 0; i < (isMobile ? 54 : 108); i++) {
      const z = 0.25 + Math.random() * 0.95;
      snowflakes.push({ x: Math.random() * W, y: Math.random() * H, z, r: (0.85 + Math.random() * 2.2) * z, vx: -7 - Math.random() * 12, vy: 12 + z * 24, phase: Math.random() * Math.PI * 2, twinkle: 0.6 + Math.random() * 1.4 });
    }

    fireflies = [];
    for (let i = 0; i < (isMobile ? 22 : 42); i++) {
      fireflies.push({ x: Math.random() * W, y: layout.horizonY * 0.36 + Math.random() * (H * 0.52), r: 1.3 + Math.random() * 2.2, phase: Math.random() * Math.PI * 2, vx: (Math.random() - 0.5) * 12, vy: (Math.random() - 0.5) * 10, kind: Math.random() > 0.6 ? "gold" : Math.random() > 0.32 ? "mint" : "pink" });
    }

    butterflies = [];
    for (let i = 0; i < (isMobile ? 5 : 9); i++) {
      butterflies.push({ x: W * (0.12 + Math.random() * 0.78), y: H * (0.28 + Math.random() * 0.45), vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.5) * 14, phase: Math.random() * Math.PI * 2, flapSpeed: 6.5 + Math.random() * 4.5, size: (5.5 + Math.random() * 4.4) * Math.max(0.8, layout.scale), tint: Math.random() > 0.5 ? "#ffe3f4" : Math.random() > 0.25 ? "#c8fff0" : "#fff0be" });
    }

    ambientGlints = [];
    for (let i = 0; i < (isMobile ? 14 : 24); i++) {
      ambientGlints.push({ x: W * (isMobile ? Math.random() : Math.random() * 0.56), y: H * (isMobile ? 0.06 + Math.random() * 0.36 : 0.16 + Math.random() * 0.68), vy: -(5 + Math.random() * 9), r: 1.1 + Math.random() * 2.0, phase: Math.random() * Math.PI * 2, kind: Math.random() > 0.48 ? "gold" : "pink" });
    }

    // Dreamy multi-layer pink-violet fog bands
    dreamFogBands = [];
    const fogCount = isMobile ? 5 : 8;
    for (let i = 0; i < fogCount; i++) {
      dreamFogBands.push({
        x: Math.random() * W,
        y: layout.horizonY + (i % 3) * 28 - 10,
        w: (isMobile ? 280 : 520) + Math.random() * 280,
        h: 46 + Math.random() * 54,
        speed: (i % 2 === 0 ? 1 : -1) * (5 + Math.random() * 9),
        hue: i % 3 === 0 ? "pink" : i % 3 === 1 ? "lavender" : "moon",
        alpha: 0.055 + Math.random() * 0.055,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Floating dreamy translucent light orbs
    lightOrbs = [];
    const orbCount = isMobile ? 8 : 15;
    for (let i = 0; i < orbCount; i++) {
      lightOrbs.push({
        x: Math.random() * W,
        y: H * (0.14 + Math.random() * 0.72),
        r: (isMobile ? 12 : 18) + Math.random() * (isMobile ? 22 : 34),
        vx: (Math.random() - 0.5) * 9,
        vy: -(3 + Math.random() * 8),
        phase: Math.random() * Math.PI * 2,
        hue: i % 3 === 0 ? "pink" : i % 3 === 1 ? "gold" : "lavender",
        alpha: 0.14 + Math.random() * 0.16,
      });
    }

    // Seed floating wish notes (tanzaku lanterns) if empty
    if (wishNotes.length === 0) {
      SEED_WISH_NOTES.forEach((text, i) => {
        wishNotes.push({
          text,
          x: W * (0.18 + (i / SEED_WISH_NOTES.length) * 0.68),
          y: layout.horizonY - 40 - Math.random() * (layout.horizonY * 0.55),
          vy: -(6 + Math.random() * 5),
          vx: (Math.random() - 0.5) * 4,
          phase: Math.random() * Math.PI * 2,
          user: false,
          size: 13 + Math.random() * 4,
          alpha: 0.88,
        });
      });
    }
  }

  function seedGroundPetals() {
    groundPetals = [];
    for (let i = 0; i < (isMobile ? 28 : 48); i++) {
      groundPetals.push({
        x: layout.treeX + (Math.random() - 0.5) * (isMobile ? W * 0.72 : 310 * layout.scale),
        y: layout.treeY + (Math.random() - 0.2) * 32 * layout.scale,
        rx: 2.3 + Math.random() * 3.4,
        ry: 1.1 + Math.random() * 1.6,
        rot: (Math.random() - 0.5) * 1.3,
        color: Math.random() > 0.38 ? "rgba(255, 198, 228, 0.78)" : "rgba(232, 246, 255, 0.7)",
      });
    }
  }

  /* -------------------------------------------------------------------------- */
  /*  Spawners                                                                  */
  /* -------------------------------------------------------------------------- */
  function spawnDriftingPetal(fromTree = true, extraSpeed = 1, ox = null, oy = null) {
    let x, y;
    if (ox !== null && oy !== null) {
      x = ox + (Math.random() - 0.5) * 32;
      y = oy + (Math.random() - 0.5) * 24;
    } else if (fromTree && variant && variant.blossoms.length > 0) {
      const b = variant.blossoms[Math.floor(Math.random() * variant.blossoms.length)];
      const off = branchOffsets[b.b] || { dx: 0, dy: 0 };
      x = b.x * W + off.dx;
      y = b.y * H + off.dy;
    } else {
      x = W * (0.16 + Math.random() * 0.9);
      y = -18 - Math.random() * 40;
    }
    const z = 0.45 + Math.random() * 0.95;
    driftingPetals.push({ x, y, z, vx: (-24 - Math.random() * 52) * extraSpeed * z, vy: (18 + Math.random() * 32) * z, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 3.8, flip: Math.random() * Math.PI * 2, vflip: 1.4 + Math.random() * 2.8, swayPhase: Math.random() * Math.PI * 2, size: (9 + Math.random() * 11) * z * Math.max(0.8, layout.scale), sprite: Math.floor(Math.random() * petalSprites.length), alpha: 0.7 + z * 0.28, life: 0, maxLife: 11 + Math.random() * 8 });
  }

  function spawnMagicBurst(x, y, petalCount = 30, sparkCount = 26) {
    const cap = isMobile ? 200 : 340;
    for (let i = 0; i < petalCount && driftingPetals.length < cap; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 42 + Math.random() * 185;
      const z = 0.65 + Math.random() * 0.7;
      driftingPetals.push({ x, y, z, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 45, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 6.5, flip: Math.random() * Math.PI * 2, vflip: 2.2 + Math.random() * 3.8, swayPhase: Math.random() * Math.PI * 2, size: (11 + Math.random() * 11) * z * Math.max(0.8, layout.scale), sprite: Math.floor(Math.random() * petalSprites.length), alpha: 0.96, life: 0, maxLife: 8 + Math.random() * 5 });
    }
    for (let i = 0; i < sparkCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 145;
      magicSparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 20, r: 1.4 + Math.random() * 2.8, alpha: 1, life: 0, maxLife: 0.75 + Math.random() * 0.85, kind: Math.random() > 0.5 ? "gold" : Math.random() > 0.4 ? "pink" : "mint" });
    }
  }

  function triggerWindGust(strength = 1.0, burstCount = 78) {
    gustTarget = Math.min(2.8, gustTarget + 1.6 * strength);
    symphony.playBreezeSound(strength);
    if (growthTime > 4.2) {
      const cap = isMobile ? 200 : 340;
      const n = isMobile ? Math.round(burstCount * 0.65) : burstCount;
      for (let i = 0; i < n && driftingPetals.length < cap; i++) spawnDriftingPetal(true, 1.35 + Math.random() * 0.7);
      symphony.playSparkleChime(0.65 * strength);
    }
  }

  function spawnSkyLantern() {
    if (skyLanterns.length >= (isMobile ? 6 : 10)) return;
    const depth = 0.3 + Math.random() * 0.5;
    skyLanterns.push({ x: W * (0.1 + Math.random() * 0.8), y: layout.horizonY + 18, vy: -(9 + Math.random() * 11) * depth, vx: (Math.random() - 0.5) * 6 - 3, size: (8 + Math.random() * 10) * depth, phase: Math.random() * Math.PI * 2, alpha: 0, depth });
  }

  function launchFirework(tx = null, ty = null, playSound = true) {
    const x = tx !== null ? tx : W * (0.14 + Math.random() * 0.72);
    const y = ty !== null ? clamp(ty, H * 0.08, layout.horizonY * 0.74) : H * (0.12 + Math.random() * 0.3);
    const palettes = [["#ffffff", "#ffd4ec", "#ff96cc"], ["#fff7db", "#ffd099", "#ffe8f2"], ["#e6f8ff", "#c8ffef", "#d4c2ff"], ["#fff2cc", "#ffb8d8", "#b8e4ff"]];
    fireworks.push({ phase: "rise", x: x + (Math.random() - 0.5) * 40, y: layout.horizonY + 8, tx: x, ty: y, speed: 265 + Math.random() * 90, colors: palettes[Math.floor(Math.random() * palettes.length)], particles: [], playSound, trail: [] });
  }

  function explodeFirework(fw) {
    fw.phase = "burst";
    const count = (isMobile ? 38 : 62) + Math.floor(Math.random() * 24);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = 44 + Math.random() * 124;
      fw.particles.push({ x: fw.tx, y: fw.ty, prevX: fw.tx, prevY: fw.ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, alpha: 1, decay: 0.36 + Math.random() * 0.3, size: 1.4 + Math.random() * 2.2, color: fw.colors[Math.floor(Math.random() * fw.colors.length)] });
    }
    if (fw.playSound && symphony.isPlaying) symphony.playFireworkPop();
  }

  function addRipple(x, y, maxR = 62) {
    ripples.push({ x, y, r: 4, maxR, alpha: 0.78 });
  }

  /* -------------------------------------------------------------------------- */
  /*  100% Live Procedural Rendering Layers                                     */
  /* -------------------------------------------------------------------------- */
  function drawSkyAndAurora(pulse) {
    const sky = ctx.createLinearGradient(0, 0, 0, layout.horizonY);
    sky.addColorStop(0, "#040614");
    sky.addColorStop(0.28, "#0c1232");
    sky.addColorStop(0.64, "#1a1a46");
    sky.addColorStop(1, "#3b2a5a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Milky Way stardust band
    for (const d of milkyWayDots) {
      const tw = 0.72 + 0.28 * Math.sin(sceneTime * 1.1 + d.phase);
      ctx.fillStyle = `rgba(218, 228, 255, ${d.alpha * tw})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Live flowing Aurora Borealis ribbons
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const ribbons = [
      { baseY: layout.horizonY * 0.38, amp: 26, freq: 0.0044, speed: 0.35, color: "98, 246, 212", h: 128, alpha: 0.14 },
      { baseY: layout.horizonY * 0.48, amp: 22, freq: 0.0052, speed: -0.28, color: "168, 146, 255", h: 112, alpha: 0.12 },
      { baseY: layout.horizonY * 0.56, amp: 18, freq: 0.0038, speed: 0.22, color: "255, 152, 214", h: 96, alpha: 0.095 },
    ];
    const step = isMobile ? 34 : 26;
    for (let r = 0; r < ribbons.length; r++) {
      const rb = ribbons[r];
      const pts = [];
      for (let x = -20; x <= W + 40; x += step) {
        const wave = Math.sin(x * rb.freq + sceneTime * rb.speed + r * 1.4) * rb.amp + Math.cos(x * rb.freq * 1.65 - sceneTime * rb.speed * 0.78) * (rb.amp * 0.45);
        pts.push({ x, y: rb.baseY + wave });
      }
      const g = ctx.createLinearGradient(0, rb.baseY - rb.h * 0.9, 0, rb.baseY + rb.h * 0.55);
      const a = rb.alpha + pulse * 0.035;
      g.addColorStop(0, `rgba(${rb.color}, 0)`);
      g.addColorStop(0.54, `rgba(${rb.color}, ${a})`);
      g.addColorStop(1, `rgba(${rb.color}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + rb.h * 0.55);
      for (const p of pts) ctx.lineTo(p.x, p.y - rb.h * 0.52);
      for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y + rb.h * 0.52);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Stars with twinkling cross-glints
    for (const st of stars) {
      const tw = 0.36 + 0.64 * Math.sin(sceneTime * st.speed + st.phase);
      ctx.globalAlpha = tw * 0.96;
      ctx.fillStyle = st.tint;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r * (0.9 + pulse * 0.14), 0, Math.PI * 2);
      ctx.fill();
      if (st.bright && tw > 0.7) {
        const fl = st.r * (3.5 + tw * 2.3);
        ctx.strokeStyle = `rgba(240, 248, 255, ${(tw - 0.5) * 0.88})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(st.x - fl, st.y); ctx.lineTo(st.x + fl, st.y);
        ctx.moveTo(st.x, st.y - fl); ctx.lineTo(st.x, st.y + fl);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Shooting stars
    for (const ss of shootingStars) {
      const p = ss.life / ss.maxLife;
      const alpha = Math.sin(p * Math.PI);
      const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 0.25, ss.y - ss.vy * 0.25);
      grad.addColorStop(0, `rgba(255, 252, 248, ${alpha})`);
      grad.addColorStop(0.45, `rgba(186, 232, 255, ${alpha * 0.55})`);
      grad.addColorStop(1, "rgba(186, 214, 255, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 0.25, ss.y - ss.vy * 0.25);
      ctx.stroke();
    }

    // Moon + volumetric light shafts
    if (moonCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const ang = 0.24 + i * 0.17 + Math.sin(sceneTime * 0.25 + i) * 0.03;
        const len = H * 0.65;
        const rg = ctx.createLinearGradient(layout.moonX, layout.moonY, layout.moonX + Math.sin(ang) * len, layout.moonY + Math.cos(ang) * len);
        rg.addColorStop(0, `rgba(218, 240, 255, ${0.065 + pulse * 0.015})`);
        rg.addColorStop(1, "rgba(218, 240, 255, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(layout.moonX - 10, layout.moonY);
        ctx.lineTo(layout.moonX + 10, layout.moonY);
        ctx.lineTo(layout.moonX + Math.sin(ang + 0.08) * len, layout.moonY + Math.cos(ang + 0.08) * len);
        ctx.lineTo(layout.moonX + Math.sin(ang - 0.08) * len, layout.moonY + Math.cos(ang - 0.08) * len);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const half = moonCanvas.width / 2;
      ctx.drawImage(moonCanvas, layout.moonX - half, layout.moonY - half);
    }

    // Drifting moonlit clouds
    for (const cl of clouds) {
      for (const puff of cl.puffs) {
        const px = cl.x + puff.ox;
        const py = cl.y + puff.oy;
        const dMoon = Math.hypot(px - layout.moonX, py - layout.moonY);
        const rim = clamp(1 - dMoon / 380, 0, 1);
        const g = ctx.createRadialGradient(px, py - puff.r * 0.2, puff.r * 0.1, px, py, puff.r);
        g.addColorStop(0, `rgba(${Math.round(lerp(122, 226, rim))}, ${Math.round(lerp(124, 236, rim))}, ${Math.round(lerp(178, 255, rim))}, ${cl.alpha + rim * 0.05})`);
        g.addColorStop(1, "rgba(80, 82, 132, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawMountainsAndLake(pulse) {
    // Far snow-capped mountain range
    ctx.fillStyle = "#1c1c46";
    ctx.beginPath();
    ctx.moveTo(0, layout.horizonY + 25);
    const farPts = [];
    for (let x = 0; x <= W + 30; x += 28) {
      const y = layout.horizonY - (66 * Math.pow(Math.abs(Math.sin(x * 0.0022 + 0.4)), 1.3) + 32 * Math.sin(x * 0.0055 + 1.4) + 30);
      farPts.push({ x, y });
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(218, 238, 255, 0.26)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    farPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    // Mid violet mountain ridge
    ctx.fillStyle = "#141536";
    ctx.beginPath();
    ctx.moveTo(0, layout.horizonY + 28);
    for (let x = 0; x <= W + 36; x += 34) {
      ctx.lineTo(x, layout.horizonY - 32 * Math.sin(x * 0.0031 + 0.9) - 18 * Math.sin(x * 0.0072 + 2.5) - 18);
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    // Shoreline mist drifting dynamically
    for (const ms of mistWisps) {
      const breathe = 0.7 + 0.3 * Math.sin(sceneTime * 0.8 + ms.phase);
      const g = ctx.createRadialGradient(ms.x, ms.y, 4, ms.x, ms.y, ms.w * 0.5);
      g.addColorStop(0, `rgba(198, 232, 246, ${ms.alpha * breathe})`);
      g.addColorStop(1, "rgba(180, 210, 244, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(ms.x, ms.y, ms.w * 0.52, ms.h, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Near hill silhouette + Python-generated pine forest
    ctx.fillStyle = "#0e1128";
    ctx.beginPath();
    ctx.moveTo(0, layout.horizonY + 42);
    for (let x = 0; x <= W + 36; x += 32) {
      ctx.lineTo(x, layout.horizonY - 18 * Math.sin(x * 0.0041 + 1.9) - 10 * Math.cos(x * 0.0085) + 6);
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    if (variant && variant.pines) {
      for (const pt of variant.pines) {
        const px = pt.x * W;
        const py = pt.y * H + 3;
        const ph = pt.h * H;
        const pw = pt.w * W;
        ctx.fillStyle = pt.s ? "#0d1228" : "#111632";
        ctx.beginPath();
        ctx.moveTo(px, py - ph);
        ctx.lineTo(px - pw * 0.55, py - ph * 0.52);
        ctx.lineTo(px - pw * 0.28, py - ph * 0.56);
        ctx.lineTo(px - pw * 0.78, py - ph * 0.18);
        ctx.lineTo(px - pw * 0.42, py - ph * 0.22);
        ctx.lineTo(px - pw, py);
        ctx.lineTo(px + pw, py);
        ctx.lineTo(px + pw * 0.42, py - ph * 0.22);
        ctx.lineTo(px + pw * 0.78, py - ph * 0.18);
        ctx.lineTo(px + pw * 0.28, py - ph * 0.56);
        ctx.lineTo(px + pw * 0.55, py - ph * 0.52);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Subtle Japanese Zen Torii Gate silhouette & mirror lake reflection across the open moonlit lake
    const toriiX = isMobile ? W * 0.28 : W * 0.56;
    const toriiY = layout.horizonY + 12;
    const toriiS = Math.max(0.55, layout.scale * (isMobile ? 0.68 : 0.88));
    drawToriiGate(toriiX, toriiY, toriiS, pulse, false);

    // Mirror Lake with live aurora + moon + sakura reflections
    const waterTop = layout.horizonY + 12;
    const wg = ctx.createLinearGradient(0, waterTop, 0, H);
    wg.addColorStop(0, "#151a3c");
    wg.addColorStop(0.4, "#0d122e");
    wg.addColorStop(1, "#060818");
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterTop, W, H - waterTop);

    // Torii reflection shimmering on water
    drawToriiGate(toriiX, toriiY, toriiS, pulse, true);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const aurRef = ctx.createLinearGradient(0, waterTop, W, waterTop + (H - waterTop) * 0.72);
    aurRef.addColorStop(0, "rgba(104, 240, 210, 0.085)");
    aurRef.addColorStop(0.5, "rgba(170, 152, 255, 0.095)");
    aurRef.addColorStop(1, "rgba(255, 152, 212, 0.085)");
    ctx.fillStyle = aurRef;
    ctx.fillRect(0, waterTop, W, H - waterTop);
    ctx.restore();

    for (let i = 0; i < 24; i++) {
      const t = i / 24;
      const y = lerp(waterTop + 8, H - 14, t);
      const w = (layout.moonR * 1.48 + t * 66) * (0.7 + 0.3 * Math.sin(sceneTime * 1.7 + i * 0.9));
      const off = Math.sin(sceneTime * 2.0 + i * 1.25) * 10;
      const alpha = (1 - t) * (0.24 + pulse * 0.06);
      const bg = ctx.createLinearGradient(layout.moonX - w / 2 + off, y, layout.moonX + w / 2 + off, y);
      bg.addColorStop(0, "rgba(220, 242, 255, 0)");
      bg.addColorStop(0.5, `rgba(224, 246, 255, ${alpha})`);
      bg.addColorStop(1, "rgba(220, 242, 255, 0)");
      ctx.fillStyle = bg;
      ctx.fillRect(layout.moonX - w / 2 + off, y, w, 2.2 + t * 2.0);
    }

    const bloomP = clamp((growthTime - 3.6) / 4.5, 0, 1);
    if (bloomP > 0.04) {
      const rg = ctx.createRadialGradient(layout.treeX - 40, waterTop + 50, 10, layout.treeX - 40, waterTop + 60, W * 0.28);
      rg.addColorStop(0, `rgba(255, 148, 212, ${0.24 * bloomP + pulse * 0.04})`);
      rg.addColorStop(1, "rgba(255, 148, 212, 0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, waterTop, W, H - waterTop);
    }

    // Floating glowing lotus lanterns on the pond
    for (const lt of lotusLanterns) {
      const bob = Math.sin(sceneTime * 1.45 + lt.phase) * 2.2;
      const x = lt.x;
      const y = lt.y + bob;
      const s = lt.size;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const sp = lt.hue === "pink" ? glowSpritePink : lt.hue === "gold" ? glowSpriteGold : glowSpriteMint;
      ctx.globalAlpha = 0.44 + pulse * 0.1;
      ctx.drawImage(sp, x - s * 2.4, y - s * 0.6, s * 4.8, s * 2.8);
      ctx.restore();
      ctx.fillStyle = "rgba(28, 72, 68, 0.88)";
      ctx.beginPath();
      ctx.ellipse(x, y + s * 0.2, s * 1.25, s * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lt.hue === "pink" ? "#ffd2ea" : lt.hue === "gold" ? "#ffe9be" : "#e8fff9";
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.translate(x + i * s * 0.22, y);
        ctx.rotate(i * 0.26);
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.22, s * 0.24, s * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "#fffdf2";
      ctx.beginPath();
      ctx.arc(x, y - s * 0.28, s * 0.19, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const rp of ripples) {
      ctx.strokeStyle = `rgba(220, 242, 255, ${rp.alpha})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.25, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawHillAndFlora(pulse) {
    const hillGrad = ctx.createLinearGradient(0, layout.treeY - 40, 0, H);
    hillGrad.addColorStop(0, "#1d1a38");
    hillGrad.addColorStop(0.55, "#0f1024");
    hillGrad.addColorStop(1, "#060713");
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    if (isMobile) {
      ctx.moveTo(0, H);
      ctx.lineTo(0, layout.treeY + 34);
      ctx.quadraticCurveTo(W * 0.5, layout.treeY - 56, W, layout.treeY + 26);
      ctx.lineTo(W, H);
    } else {
      ctx.moveTo(W * 0.4, H);
      ctx.quadraticCurveTo(W * 0.48, layout.treeY + 36, W * 0.6, layout.treeY - 2);
      ctx.quadraticCurveTo(W * 0.74, layout.treeY - 48, W * 0.88, layout.treeY - 34);
      ctx.quadraticCurveTo(W * 0.96, layout.treeY - 24, W, layout.treeY - 8);
      ctx.lineTo(W, H);
    }
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = "rgba(218, 242, 244, 0.24)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (isMobile) {
      ctx.moveTo(0, layout.treeY + 34);
      ctx.quadraticCurveTo(W * 0.5, layout.treeY - 56, W, layout.treeY + 26);
    } else {
      ctx.moveTo(W * 0.42, H - 6);
      ctx.quadraticCurveTo(W * 0.48, layout.treeY + 36, W * 0.6, layout.treeY - 2);
      ctx.quadraticCurveTo(W * 0.74, layout.treeY - 48, W * 0.88, layout.treeY - 34);
      ctx.quadraticCurveTo(W * 0.96, layout.treeY - 24, W, layout.treeY - 8);
    }
    ctx.stroke();

    const bloomP = clamp((growthTime - 3.8) / 4.2, 0, 1);
    if (bloomP > 0.05) {
      const gg = ctx.createRadialGradient(layout.treeX, layout.treeY, 8, layout.treeX, layout.treeY, 210 * layout.scale);
      gg.addColorStop(0, `rgba(255, 174, 224, ${0.24 * bloomP})`);
      gg.addColorStop(1, "rgba(255, 174, 224, 0)");
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.ellipse(layout.treeX, layout.treeY + 4, 210 * layout.scale, 48 * layout.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mossy stones
    if (variant && variant.rocks) {
      for (const rk of variant.rocks) {
        ctx.fillStyle = "#191c30";
        ctx.beginPath();
        ctx.ellipse(rk.x * W, rk.y * H, rk.rx * W, rk.ry * H, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(186, 220, 228, 0.16)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Fallen sakura petals
    for (const gp of groundPetals) {
      ctx.save();
      ctx.translate(gp.x, gp.y);
      ctx.rotate(gp.rot);
      ctx.fillStyle = gp.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, gp.rx, gp.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Python-generated glowing wildflowers
    if (variant && variant.wildflowers) {
      const wfColors = ["#ffd6ee", "#d8f8ee", "#e0d2ff", "#fff2c6"];
      for (const wf of variant.wildflowers) {
        const wx = wf.x * W;
        const wy = wf.y * H;
        const wh = wf.h * H;
        const sway = Math.sin(sceneTime * 1.4 + wf.ph) * (2.6 + windGust * 4.2);
        const tx = wx + sway;
        const ty = wy - wh;
        ctx.strokeStyle = "rgba(92, 170, 148, 0.72)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + sway * 0.4, wy - wh * 0.5, tx, ty);
        ctx.stroke();

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const sp = wf.c === 0 ? glowSpritePink : wf.c === 1 ? glowSpriteMint : wf.c === 2 ? glowSpriteLavender : glowSpriteGold;
        ctx.globalAlpha = 0.55 * (0.65 + 0.35 * Math.sin(sceneTime * 2.2 + wf.ph));
        ctx.drawImage(sp, tx - 7, ty - 7, 14, 14);
        ctx.restore();

        ctx.fillStyle = wfColors[wf.c];
        ctx.beginPath();
        ctx.arc(tx, ty, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Traditional carved glowing stone toro lantern
    const lx = layout.lanternX;
    const ly = layout.lanternY;
    const s = clamp(layout.scale * 0.96, 0.58, 1.15);
    const flicker = 0.88 + 0.12 * Math.sin(sceneTime * 5.0) + pulse * 0.1;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = 110 * s * flicker;
    ctx.drawImage(glowSpriteGold, lx - glowR, ly - 40 * s - glowR, glowR * 2, glowR * 2);
    ctx.restore();

    ctx.fillStyle = "#2b243c";
    ctx.strokeStyle = "rgba(255, 224, 184, 0.3)";
    ctx.lineWidth = 1;
    ctx.fillRect(lx - 13 * s, ly - 8 * s, 26 * s, 8 * s);
    ctx.fillRect(lx - 5 * s, ly - 30 * s, 10 * s, 22 * s);
    ctx.fillRect(lx - 12 * s, ly - 34 * s, 24 * s, 5 * s);
    ctx.fillStyle = `rgba(255, 226, 152, ${0.98 * flicker})`;
    ctx.fillRect(lx - 7 * s, ly - 46 * s, 14 * s, 12 * s);
    ctx.fillStyle = "#fffdf0";
    ctx.fillRect(lx - 4 * s, ly - 43 * s, 8 * s, 6 * s);
    ctx.fillStyle = "#2d253d";
    ctx.beginPath();
    ctx.moveTo(lx - 19 * s, ly - 46 * s);
    ctx.quadraticCurveTo(lx, ly - 62 * s, lx + 19 * s, ly - 46 * s);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(lx, ly - 59 * s, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  function updateBranchOffsets() {
    if (!variant) return;
    const breeze = windBase + windGust;
    for (const br of variant.branches) {
      const wave = Math.sin(sceneTime * 1.45 + br.ph) * 0.56 + Math.sin(sceneTime * 2.8 + br.ph * 1.3) * 0.24;
      branchOffsets[br.id] = {
        dx: (-breeze * 5.2 + wave * (2.8 + breeze * 3.2)) * br.sf,
        dy: (Math.cos(sceneTime * 1.55 + br.ph) * 1.4 + breeze * 0.7) * br.sf,
      };
    }
  }

  function drawTaperedCurve(x0, y0, cpx, cpy, x1, y1, t0, t1, progress, isRoot, depth) {
    const steps = depth <= 1 ? 16 : 9;
    const left = [];
    const right = [];
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * progress;
      const inv = 1 - u;
      const px = inv * inv * x0 + 2 * inv * u * cpx + u * u * x1;
      const py = inv * inv * y0 + 2 * inv * u * cpy + u * u * y1;
      const tx = 2 * inv * (cpx - x0) + 2 * u * (x1 - cpx);
      const ty = 2 * inv * (cpy - y0) + 2 * u * (y1 - cpy);
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len;
      const ny = tx / len;
      const flare = !isRoot && depth === 0 && u < 0.22 ? Math.pow(1 - u / 0.22, 1.8) * 18 * layout.scale : 0;
      const hw = (lerp(t0, t1, u) + flare) * 0.5;
      left.push({ x: px + nx * hw, y: py + ny * hw });
      right.push({ x: px - nx * hw, y: py - ny * hw });
    }
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    if (isRoot || depth === 0) {
      g.addColorStop(0, "#140c1a");
      g.addColorStop(0.45, "#26162b");
      g.addColorStop(0.85, "#3a223b");
      g.addColorStop(1, "#4c2c4a");
    } else if (depth === 1) {
      g.addColorStop(0, "#241629");
      g.addColorStop(0.6, "#39223b");
      g.addColorStop(1, "#4e2f4b");
    } else {
      g.addColorStop(0, "#332036");
      g.addColorStop(1, "#51334d");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(left[0].x, left[0].y);
    for (let i = 1; i < left.length; i++) ctx.lineTo(left[i].x, left[i].y);
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
    ctx.closePath();
    ctx.fill();

    // Soft moonlit bark rim on left edge + warm sakura bounce-light on right edge
    if (!isRoot && t0 >= 2.8) {
      ctx.strokeStyle = depth <= 1 ? "rgba(212, 236, 255, 0.24)" : "rgba(255, 206, 236, 0.28)";
      ctx.lineWidth = Math.max(0.9, t0 * 0.085);
      ctx.beginPath();
      left.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      if (depth <= 2) {
        ctx.strokeStyle = "rgba(255, 168, 218, 0.16)";
        ctx.lineWidth = Math.max(0.8, t0 * 0.065);
        ctx.beginPath();
        right.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
      }
    }
  }

  function drawStarlightSeed() {
    if (growthTime > 1.25) return;
    const t = clamp(growthTime / 1.0, 0, 1);
    const sx = lerp(layout.treeX - 24, layout.treeX, easeInOutSine(t));
    const sy = lerp(layout.treeY - 220, layout.treeY, easeOutCubic(t));
    const fade = growthTime < 0.88 ? 1 : clamp(1 - (growthTime - 0.88) / 0.37, 0, 1);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(glowSpritePink, sx - 46, sy - 46, 92, 92);
    ctx.drawImage(glowSpriteGold, sx - 24, sy - 24, 48, 48);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPythonSakuraTree(pulse) {
    if (!variant) return;
    const baseThickScale = Math.min(W, H);
    updateBranchOffsets();

    // 1. Flared roots hugging hill + soft velvety moss pads
    const rootP = easeOutCubic(clamp((growthTime - 0.8) / 1.1, 0, 1));
    if (rootP > 0) {
      for (const rt of variant.roots) {
        drawTaperedCurve(rt.x0 * W, rt.y0 * H, rt.cpx * W, rt.cpy * H, rt.x1 * W, rt.y1 * H, rt.t0 * baseThickScale, rt.t1 * baseThickScale, rootP, true, 0);
      }
      if (variant.mossPads) {
        ctx.save();
        for (const mp of variant.mossPads) {
          const mx = mp.x * W, my = mp.y * H;
          const rx = mp.rx * W * rootP, ry = mp.ry * H * rootP;
          const mg = ctx.createRadialGradient(mx, my - ry * 0.3, ry * 0.1, mx, my, Math.max(1, rx));
          mg.addColorStop(0, `rgba(92, 168, 138, ${mp.a * rootP})`);
          mg.addColorStop(0.65, `rgba(52, 92, 86, ${mp.a * 0.55 * rootP})`);
          mg.addColorStop(1, "rgba(28, 42, 54, 0)");
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.ellipse(mx, my, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 2. Recursive organic swaying branches + gnarled bark contour striations
    for (const br of variant.branches) {
      const raw = (growthTime - br.ts) / br.dur;
      if (raw <= 0) continue;
      const off = branchOffsets[br.id];
      const ps = br.d === 0 ? 0 : 0.45;
      drawTaperedCurve(
        br.x0 * W + off.dx * ps, br.y0 * H + off.dy * ps,
        br.cpx * W + off.dx * 0.68, br.cpy * H + off.dy * 0.68,
        br.x1 * W + off.dx, br.y1 * H + off.dy,
        br.t0 * baseThickScale, br.t1 * baseThickScale,
        easeOutCubic(clamp(raw, 0, 1)), false, br.d
      );
    }

    if (variant.barkLines && growthTime > 1.2) {
      ctx.save();
      ctx.lineCap = "round";
      for (const bl of variant.barkLines) {
        const br = branchById[bl.b];
        if (!br) continue;
        const raw = clamp((growthTime - br.ts) / br.dur, 0, 1);
        if (raw <= bl.u0) continue;
        const uEnd = Math.min(bl.u1, raw);
        const off = branchOffsets[br.id] || { dx: 0, dy: 0 };
        const ps = br.d === 0 ? 0 : 0.45;
        ctx.strokeStyle = bl.lit ? `rgba(210, 178, 224, ${bl.a * 0.65})` : `rgba(12, 6, 18, ${bl.a * 0.9})`;
        ctx.lineWidth = Math.max(1.0, br.t0 * baseThickScale * 0.09);
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const u = lerp(bl.u0, uEnd, i / 6);
          const inv = 1 - u;
          const bx = inv * inv * (br.x0 * W + off.dx * ps) + 2 * inv * u * (br.cpx * W + off.dx * 0.68) + u * u * (br.x1 * W + off.dx);
          const by = inv * inv * (br.y0 * H + off.dy * ps) + 2 * inv * u * (br.cpy * H + off.dy * 0.68) + u * u * (br.y1 * H + off.dy);
          const tx = 2 * inv * (br.cpx - br.x0) * W + 2 * u * (br.x1 - br.cpx) * W;
          const ty = 2 * inv * (br.cpy - br.y0) * H + 2 * u * (br.y1 - br.cpy) * H;
          const len = Math.hypot(tx, ty) || 1;
          const shift = bl.off * lerp(br.t0, br.t1, u) * baseThickScale;
          const px = bx + (-ty / len) * shift;
          const py = by + (tx / len) * shift;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Lush hanging wisteria-sakura blossom curtains with glowing petals
    ctx.save();
    for (const st of variant.hanging) {
      const raw = (growthTime - st.ts) / 1.3;
      if (raw <= 0) continue;
      const p = clamp(raw, 0, 1);
      const off = branchOffsets[st.b] || { dx: 0, dy: 0 };
      const sx = st.x * W + off.dx;
      const sy = st.y * H + off.dy;
      const len = st.len * H * p;
      const sway = Math.sin(sceneTime * 1.45 + st.ph) * (7 + windGust * 13);
      const col = st.h === 0 ? "rgba(255, 198, 232," : st.h === 1 ? "rgba(222, 200, 255," : "rgba(255, 232, 246,";
      ctx.strokeStyle = `${col} ${0.26 * p})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + sway * 0.45, sy + len * 0.5, sx + sway, sy + len);
      ctx.stroke();
      for (let i = 1; i <= st.beads; i++) {
        const u = i / st.beads;
        const bx = sx + sway * u * u;
        const by = sy + len * u;
        const r = lerp(4.8, 1.9, u) * Math.max(0.75, layout.scale);
        ctx.fillStyle = `${col} ${0.9 * p * (1 - u * 0.2)})`;
        // Delicate paired petal silhouette for lush weeping wisteria look
        ctx.beginPath();
        ctx.ellipse(bx - r * 0.38, by, r * 0.72, r * 0.92, -0.35 + sway * 0.012, 0, Math.PI * 2);
        ctx.ellipse(bx + r * 0.38, by, r * 0.72, r * 0.92, 0.35 + sway * 0.012, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 4. Draped golden fairy-light garlands
    for (const gar of variant.garlands) {
      const raw = (growthTime - gar.ts) / 1.2;
      if (raw <= 0) continue;
      const p = clamp(raw, 0, 1);
      const a = branchById[gar.a];
      const b = branchById[gar.b];
      if (!a || !b) continue;
      const oa = branchOffsets[a.id];
      const ob = branchOffsets[b.id];
      const ax = a.x1 * W + oa.dx, ay = a.y1 * H + oa.dy;
      const bx = b.x1 * W + ob.dx, by = b.y1 * H + ob.dy;
      const cpx = (ax + bx) / 2, cpy = (ay + by) / 2 + gar.sag * H + Math.sin(sceneTime * 1.4 + gar.ph) * 5;
      ctx.save();
      ctx.globalAlpha = 0.34 * p;
      ctx.strokeStyle = "rgba(255, 224, 186, 0.45)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(cpx, cpy, bx, by);
      ctx.stroke();
      ctx.globalCompositeOperation = "screen";
      for (let i = 1; i < gar.bulbs; i++) {
        const u = i / gar.bulbs, inv = 1 - u;
        const gx = inv * inv * ax + 2 * inv * u * cpx + u * u * bx;
        const gy = inv * inv * ay + 2 * inv * u * cpy + u * u * by;
        const tw = 0.55 + 0.45 * Math.sin(sceneTime * 2.5 + gar.ph + i * 0.9);
        const s = (10 + tw * 7 + pulse * 4) * Math.max(0.7, layout.scale);
        ctx.globalAlpha = p * (0.68 + tw * 0.32);
        ctx.drawImage(glowSpriteGold, gx - s, gy - s, s * 2, s * 2);
      }
      ctx.restore();
    }

    // 5. Soft glowing pink/lavender canopy aura clouds
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const clColors = ["255, 168, 218", "255, 224, 244", "212, 198, 255"];
    for (const cl of variant.clusters) {
      const raw = (growthTime - cl.ts) / 1.3;
      if (raw <= 0) continue;
      const p = easeOutCubic(clamp(raw, 0, 1));
      const off = branchOffsets[cl.b] || { dx: 0, dy: 0 };
      const x = cl.x * W + off.dx;
      const y = cl.y * H + off.dy;
      const r = cl.r * Math.min(W, H) * (0.65 + 0.35 * p + pulse * 0.06);
      const g = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
      g.addColorStop(0, `rgba(${clColors[cl.h]}, ${cl.a * 1.15 * p})`);
      g.addColorStop(1, `rgba(${clColors[cl.h]}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Depth-sorted glowing 5-petal sakura blossoms
    const baseFlowerPx = Math.max(16, Math.min(28, Math.min(W, H) * 0.032));
    for (const b of variant.blossoms) {
      const raw = (growthTime - b.ts) / b.dur;
      if (raw <= 0) continue;
      const off = branchOffsets[b.b] || { dx: 0, dy: 0 };
      const x = b.x * W + off.dx;
      const y = b.y * H + off.dy;
      b._cx = x;
      b._cy = y;
      const isHov = b === hoveredFlower;
      const sc = (raw >= 1 ? 1 : easeOutBack(clamp(raw, 0, 1))) * (isHov ? 1.4 : 1);
      const ds = baseFlowerPx * b.sz * sc * (1 + pulse * 0.04);
      ctx.save();
      ctx.globalAlpha = clamp(raw * 1.35, 0, b.layer === 0 ? 0.78 : b.layer === 1 ? 0.92 : 0.98);
      ctx.translate(x, y);
      ctx.rotate(b.rot + Math.sin(sceneTime * 1.6 + b.ph) * 0.06);
      ctx.drawImage(flowerSprites[b.sp], -ds / 2, -ds / 2, ds, ds);
      ctx.restore();
      if (isHov) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.drawImage(glowSpriteGold, x - ds * 0.85, y - ds * 0.85, ds * 1.7, ds * 1.7);
        ctx.strokeStyle = "rgba(255, 246, 210, 0.85)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(x, y, ds * 0.56, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 7. Tiny twinkling fairy lights nestled along branches
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const fl of variant.fairyLights) {
      const raw = (growthTime - fl.ts) / 0.8;
      if (raw <= 0) continue;
      const off = branchOffsets[fl.b] || { dx: 0, dy: 0 };
      const tw = 0.45 + 0.55 * Math.sin(sceneTime * fl.sp + fl.ph);
      const s = 9 * fl.s * Math.max(0.75, layout.scale) * (0.7 + tw * 0.65 + pulse * 0.16);
      const sp = fl.k === 0 ? glowSpriteGold : fl.k === 1 ? glowSpritePink : glowSpriteMint;
      ctx.globalAlpha = clamp(raw, 0, 1) * (0.55 + tw * 0.45);
      ctx.drawImage(sp, fl.x * W + off.dx - s, fl.y * H + off.dy - s, s * 2, s * 2);
    }
    ctx.restore();
  }

  function drawToriiGate(x, y, s, pulse, isReflection) {
    ctx.save();
    ctx.translate(x, y);
    if (isReflection) {
      ctx.scale(1, -0.82);
      ctx.globalAlpha = 0.24;
    }
    const pillarH = 54 * s;
    const pillarSpan = 24 * s;
    const pillarW = 5.5 * s;
    const topBarW = 76 * s;
    const midBarW = 60 * s;

    // Soft warm glow behind Torii
    if (!isReflection) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.16 + pulse * 0.04;
      ctx.drawImage(glowSpritePink, -56 * s, -pillarH - 20 * s, 112 * s, 94 * s);
      ctx.restore();
    }

    const color = isReflection ? "rgba(182, 84, 108, 0.72)" : "#5c1f35";
    const rim = isReflection ? "rgba(255, 198, 224, 0.28)" : "rgba(255, 206, 232, 0.45)";
    ctx.fillStyle = color;

    // Two pillars
    ctx.fillRect(-pillarSpan, -pillarH, pillarW, pillarH);
    ctx.fillRect(pillarSpan - pillarW, -pillarH, pillarW, pillarH);

    // Lower tie beam (nuki)
    ctx.fillRect(-midBarW / 2, -pillarH + 14 * s, midBarW, 4.5 * s);

    // Upper curved lintel (kasagi)
    ctx.beginPath();
    ctx.moveTo(-topBarW / 2, -pillarH - 6 * s);
    ctx.quadraticCurveTo(0, -pillarH + 3 * s, topBarW / 2, -pillarH - 6 * s);
    ctx.lineTo(topBarW / 2 - 4 * s, -pillarH + 2 * s);
    ctx.quadraticCurveTo(0, -pillarH + 10 * s, -topBarW / 2 + 4 * s, -pillarH + 2 * s);
    ctx.closePath();
    ctx.fill();

    // Moonlit crest rim on kasagi
    ctx.strokeStyle = rim;
    ctx.lineWidth = Math.max(0.8, 1.2 * s);
    ctx.beginPath();
    ctx.moveTo(-topBarW / 2, -pillarH - 6 * s);
    ctx.quadraticCurveTo(0, -pillarH + 3 * s, topBarW / 2, -pillarH - 6 * s);
    ctx.stroke();

    // Hanging center plaque (gakuzuka)
    ctx.fillRect(-3 * s, -pillarH + 4 * s, 6 * s, 12 * s);

    // Subtle hanging lantern glow under Torii center
    if (!isReflection) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.6 + pulse * 0.25;
      ctx.drawImage(glowSpriteGold, -12 * s, -pillarH + 8 * s, 24 * s, 24 * s);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawDreamyFogAndOrbs(pulse) {
    // Rolling dreamy pink-violet & moonlit fog bands
    for (const fg of dreamFogBands) {
      const breathe = 0.72 + 0.28 * Math.sin(sceneTime * 0.55 + fg.phase);
      const rgb = fg.hue === "pink" ? "255, 174, 224" : fg.hue === "lavender" ? "188, 162, 255" : "202, 232, 255";
      const g = ctx.createRadialGradient(fg.x, fg.y, fg.h * 0.15, fg.x, fg.y, fg.w * 0.52);
      g.addColorStop(0, `rgba(${rgb}, ${fg.alpha * breathe})`);
      g.addColorStop(0.55, `rgba(${rgb}, ${fg.alpha * 0.42 * breathe})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(fg.x, fg.y, fg.w * 0.54, fg.h, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating dreamy translucent bokeh light orbs
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const orb of lightOrbs) {
      const b = 0.68 + 0.32 * Math.sin(sceneTime * 1.15 + orb.phase);
      const sp = orb.hue === "pink" ? glowSpritePink : orb.hue === "gold" ? glowSpriteGold : glowSpriteLavender;
      const r = orb.r * (0.94 + pulse * 0.08 + 0.08 * Math.sin(sceneTime * 0.9 + orb.phase));
      ctx.globalAlpha = orb.alpha * b;
      ctx.drawImage(sp, orb.x - r, orb.y - r, r * 2, r * 2);
      ctx.strokeStyle = orb.hue === "gold" ? "rgba(255, 240, 200, 0.2)" : "rgba(255, 214, 240, 0.18)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r * 0.46, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSinglePaperLantern(x, y, s, sway, alpha, pulse, isWish = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.globalAlpha = alpha;
    const flicker = 0.88 + 0.12 * Math.sin(sceneTime * 7.5 + x * 0.08);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = s * (isWish ? 4.4 : 3.7 + pulse * 0.45) * flicker;
    ctx.drawImage(isWish ? glowSpritePink : glowSpriteGold, -glowR, -glowR, glowR * 2, glowR * 2);
    if (isWish) {
      ctx.globalAlpha = 0.55;
      ctx.drawImage(glowSpriteGold, -glowR * 0.72, -glowR * 0.72, glowR * 1.44, glowR * 1.44);
    }
    ctx.restore();

    const bg = ctx.createLinearGradient(0, -s * 0.72, 0, s * 0.72);
    if (isWish) {
      bg.addColorStop(0, "#fff8e8");
      bg.addColorStop(0.42, "#ffd1e6");
      bg.addColorStop(1, "#ff8fb8");
    } else {
      bg.addColorStop(0, "#fff4d2");
      bg.addColorStop(0.5, "#ffc270");
      bg.addColorStop(1, "#ff8a52");
    }
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-s * 0.44, -s * 0.65);
    ctx.quadraticCurveTo(0, -s * 0.88, s * 0.44, -s * 0.65);
    ctx.lineTo(s * 0.31, s * 0.62);
    ctx.quadraticCurveTo(0, s * 0.74, -s * 0.31, s * 0.62);
    ctx.closePath();
    ctx.fill();

    // Delicate bamboo ribs
    ctx.strokeStyle = "rgba(120, 48, 34, 0.24)";
    ctx.lineWidth = Math.max(0.6, s * 0.045);
    for (const ry of [-0.3, 0.02, 0.32]) {
      const rw = lerp(0.42, 0.32, (ry + 0.3) / 0.62) * s;
      ctx.beginPath();
      ctx.moveTo(-rw, ry * s);
      ctx.quadraticCurveTo(0, (ry + 0.1) * s, rw, ry * s);
      ctx.stroke();
    }

    // Dark lacquered top & bottom caps
    ctx.fillStyle = "rgba(42, 18, 28, 0.78)";
    ctx.fillRect(-s * 0.26, -s * 0.76, s * 0.52, s * 0.1);
    ctx.fillRect(-s * 0.22, s * 0.6, s * 0.44, s * 0.09);

    // Warm inner candle core
    ctx.fillStyle = "#fffdf2";
    ctx.beginPath();
    ctx.arc(0, s * 0.34, s * 0.17 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Hanging golden tassel
    ctx.strokeStyle = "rgba(255, 224, 152, 0.76)";
    ctx.lineWidth = Math.max(0.8, s * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.69);
    ctx.lineTo(Math.sin(sceneTime * 2.4 + x * 0.04) * s * 0.16, s * 1.16);
    ctx.stroke();
    ctx.restore();
  }

  function drawFloatingWishNotes(pulse) {
    for (const note of wishNotes) {
      const isHover = hoveredNote === note;
      const sway = Math.sin(sceneTime * 1.15 + note.phase) * 0.09;
      drawSinglePaperLantern(note.x, note.y, note.size * (isHover ? 1.18 : 1), sway, note.alpha, pulse, note.user);

      // Tiny hanging glowing tanzaku wish strip under lantern
      ctx.save();
      ctx.translate(note.x, note.y + note.size * 1.18);
      ctx.rotate(sway * 1.35);
      ctx.fillStyle = note.user ? "rgba(255, 226, 240, 0.92)" : "rgba(255, 244, 218, 0.78)";
      ctx.fillRect(-3.2, 0, 6.4, note.size * 0.95);
      if (isHover || note.user) {
        ctx.font = "500 11px 'Plus Jakarta Sans', sans-serif";
        const label = note.text.length > 34 ? note.text.slice(0, 32) + "…" : note.text;
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = "rgba(10, 12, 32, 0.78)";
        ctx.strokeStyle = note.user ? "rgba(255, 192, 228, 0.6)" : "rgba(255, 228, 168, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(-tw / 2 - 10, note.size * 1.12, tw + 20, 22, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff8fd";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, 0, note.size * 1.12 + 11);
      }
      ctx.restore();
    }
  }

  function drawCursorTrail() {
    if (cursorTrail.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const pt of cursorTrail) {
      const a = clamp(pt.alpha, 0, 1);
      const r = pt.r * 3.8 * (0.45 + a * 0.55);
      const sp = pt.kind === "pink" ? glowSpritePink : pt.kind === "mint" ? glowSpriteMint : glowSpriteGold;
      ctx.globalAlpha = a * 0.85;
      ctx.drawImage(sp, pt.x - r, pt.y - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  function drawSnowGlobeFrame(blend, pulse) {
    if (blend <= 0.004) return;
    const cx = W * (isMobile ? 0.5 : 0.67) + parallaxX * 0.2;
    const cy = H * (isMobile ? 0.44 : 0.45) + parallaxY * 0.16;
    const R = Math.min(W * (isMobile ? 0.42 : 0.28), H * (isMobile ? 0.33 : 0.36));

    ctx.save();
    ctx.globalAlpha = blend;

    // Subtle dark outer frame spotlight to isolate the crystal globe
    const outer = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, Math.max(W, H) * 0.72);
    outer.addColorStop(0, "rgba(4, 6, 18, 0)");
    outer.addColorStop(0.2, "rgba(4, 6, 18, 0.55)");
    outer.addColorStop(1, "rgba(2, 3, 12, 0.88)");
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, W, H);

    // Subtle pink-ice aura behind globe
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const aura = ctx.createRadialGradient(cx, cy, R * 0.75, cx, cy, R * 1.48);
    aura.addColorStop(0, `rgba(255, 188, 232, ${0.18 + pulse * 0.06})`);
    aura.addColorStop(0.55, "rgba(154, 224, 255, 0.1)");
    aura.addColorStop(1, "rgba(154, 224, 255, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soft snow cushion inside bottom of globe
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R - 2, 0, Math.PI * 2);
    ctx.clip();
    const snowG = ctx.createLinearGradient(0, cy + R * 0.62, 0, cy + R);
    snowG.addColorStop(0, "rgba(232, 244, 255, 0.28)");
    snowG.addColorStop(1, "rgba(255, 228, 244, 0.56)");
    ctx.fillStyle = snowG;
    ctx.beginPath();
    ctx.ellipse(cx, cy + R * 0.94, R * 0.98, R * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crystal glass rim highlight
    const rimG = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    rimG.addColorStop(0, "rgba(255, 255, 255, 0.78)");
    rimG.addColorStop(0.32, "rgba(255, 206, 238, 0.36)");
    rimG.addColorStop(0.68, "rgba(168, 234, 255, 0.38)");
    rimG.addColorStop(1, "rgba(255, 234, 184, 0.64)");
    ctx.strokeStyle = rimG;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Curved specular glass sheen
    ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.9, Math.PI * 1.12, Math.PI * 1.46);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 218, 242, 0.26)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.9, Math.PI * 0.16, Math.PI * 0.38);
    ctx.stroke();

    // Gilded wooden pedestal base engraved 2027
    const baseTopY = cy + R * 0.86;
    const baseW = R * 0.88;
    const baseH = R * 0.26;
    const pedG = ctx.createLinearGradient(cx - baseW, baseTopY, cx + baseW, baseTopY + baseH);
    pedG.addColorStop(0, "#1d1428");
    pedG.addColorStop(0.32, "#382442");
    pedG.addColorStop(0.7, "#1e162c");
    pedG.addColorStop(1, "#0f0b1c");
    ctx.fillStyle = pedG;
    ctx.beginPath();
    ctx.moveTo(cx - baseW * 0.72, baseTopY);
    ctx.lineTo(cx + baseW * 0.72, baseTopY);
    ctx.lineTo(cx + baseW * 0.92, baseTopY + baseH);
    ctx.quadraticCurveTo(cx, baseTopY + baseH + 22, cx - baseW * 0.92, baseTopY + baseH);
    ctx.closePath();
    ctx.fill();

    // Gold trim ring
    const trimG = ctx.createLinearGradient(cx - baseW, baseTopY, cx + baseW, baseTopY);
    trimG.addColorStop(0, "#c8944c");
    trimG.addColorStop(0.5, "#fff0bd");
    trimG.addColorStop(1, "#c8944c");
    ctx.strokeStyle = trimG;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - baseW * 0.74, baseTopY + 3);
    ctx.quadraticCurveTo(cx, baseTopY + 14, cx + baseW * 0.74, baseTopY + 3);
    ctx.stroke();

    ctx.fillStyle = "#ffe8ad";
    ctx.font = `600 ${Math.max(12, Math.round(R * 0.1))}px 'Cinzel Decorative', 'Playfair Display', serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("2027", cx, baseTopY + baseH * 0.56);

    ctx.restore();
  }

  function drawOrbitingLanterns(front, pulse) {
    const rev = clamp((growthTime - 3.6) / 2.2, 0, 1);
    const alpha = started ? lerp(0.45, 0.96, rev) : 0.62;
    for (const l of treeLanterns) {
      if (l.front !== front) continue;
      const a = l.angle + sceneTime * l.speed;
      const x = layout.canopyCenterX + Math.cos(a) * layout.canopyRx * l.rx;
      const y = layout.canopyCenterY + Math.sin(a) * layout.canopyRy * l.ry * 0.55 + Math.sin(sceneTime * 1.15 + l.bob) * 12;
      drawSinglePaperLantern(x, y, l.size * Math.max(0.72, layout.scale), Math.sin(sceneTime * 1.2 + l.bob) * 0.08 - (windBase + windGust) * 0.03, alpha, pulse);
    }
  }

  function drawFireworks() {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const fw of fireworks) {
      if (fw.phase === "rise") {
        ctx.drawImage(glowSpriteGold, fw.x - 12, fw.y - 12, 24, 24);
        if (fw.trail.length > 1) {
          ctx.strokeStyle = "rgba(255, 236, 206, 0.6)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(fw.trail[0].x, fw.trail[0].y);
          for (let i = 1; i < fw.trail.length; i++) ctx.lineTo(fw.trail[i].x, fw.trail[i].y);
          ctx.stroke();
        }
      } else {
        for (const p of fw.particles) {
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.85;
          ctx.beginPath();
          ctx.moveTo(p.prevX, p.prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawAtmosphereParticles(pulse) {
    for (const sf of snowflakes) {
      const tw = 0.5 + 0.5 * Math.sin(sceneTime * sf.twinkle + sf.phase);
      ctx.save();
      ctx.globalAlpha = (0.28 + sf.z * 0.5) * (0.75 + tw * 0.25);
      ctx.fillStyle = "#f2f8ff";
      ctx.beginPath();
      ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const p of driftingPetals) {
      const flipX = Math.cos(p.flip);
      const flipY = 0.62 + 0.38 * Math.sin(p.flip * 0.7);
      const fade = p.life < 0.35 ? p.life / 0.35 : p.life > p.maxLife - 1.2 ? (p.maxLife - p.life) / 1.2 : 1;
      ctx.save();
      ctx.globalAlpha = clamp(p.alpha * fade, 0, 1);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(flipX || 0.08, flipY);
      ctx.drawImage(petalSprites[p.sprite], -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    for (const b of butterflies) {
      const flap = Math.abs(Math.sin(sceneTime * b.flapSpeed + b.phase));
      const wingW = b.size * (0.4 + 0.85 * flap), wingH = b.size * 0.72;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx) * 0.25);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.5;
      ctx.drawImage(glowSpritePink, -b.size * 2.2, -b.size * 2.2, b.size * 4.4, b.size * 4.4);
      ctx.restore();
      ctx.fillStyle = b.tint;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.ellipse(-wingW * 0.55, -wingH * 0.2, wingW, wingH, -0.45, 0, Math.PI * 2);
      ctx.ellipse(wingW * 0.55, -wingH * 0.2, wingW, wingH, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const g of ambientGlints) {
      const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(sceneTime * 2.2 + g.phase));
      const s = g.r * (3.4 + tw * 2.2);
      ctx.globalAlpha = tw * 0.78;
      ctx.drawImage(g.kind === "gold" ? glowSpriteGold : glowSpritePink, g.x - s, g.y - s, s * 2, s * 2);
    }
    for (const f of fireflies) {
      const g = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(sceneTime * 2.0 + f.phase));
      const r = f.r * (3.6 + pulse * 0.9);
      const sp = f.kind === "pink" ? glowSpritePink : f.kind === "mint" ? glowSpriteMint : glowSpriteGold;
      ctx.globalAlpha = g * 0.88;
      ctx.drawImage(sp, f.x - r, f.y - r, r * 2, r * 2);
    }
    for (const sp of magicSparks) {
      ctx.globalAlpha = clamp(sp.alpha, 0, 1);
      const s = sp.r * 3.8;
      ctx.drawImage(sp.kind === "pink" ? glowSpritePink : sp.kind === "mint" ? glowSpriteMint : glowSpriteGold, sp.x - s, sp.y - s, s * 2, s * 2);
    }
    ctx.restore();

    // Foreground swaying lakeside reeds
    for (const rd of reeds) {
      const sway = Math.sin(sceneTime * 1.15 + rd.phase) * (7 + windGust * 14) + rd.curve;
      const tx = rd.x + sway, ty = rd.y - rd.h;
      ctx.strokeStyle = "#0a0e22";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(rd.x, rd.y);
      ctx.quadraticCurveTo(rd.x + sway * 0.35, rd.y - rd.h * 0.55, tx, ty);
      ctx.stroke();
      if (rd.hasPlume) {
        ctx.fillStyle = "rgba(182, 198, 232, 0.28)";
        ctx.beginPath();
        ctx.ellipse(tx, ty + 4, 3.0, 9.5, sway * 0.012, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* -------------------------------------------------------------------------- */
  /*  Update & Main Loop                                                        */
  /* -------------------------------------------------------------------------- */
  function update(dt) {
    sceneTime += dt;
    if (started) growthTime += dt;

    windBase = 0.45 + 0.24 * Math.sin(sceneTime * 0.4) + 0.14 * Math.sin(sceneTime * 0.88);
    gustTarget = Math.max(0, gustTarget - dt * 0.65);
    windGust = lerp(windGust, gustTarget, Math.min(1, dt * 4.2));
    pointer.vx *= 0.88;
    pointer.vy *= 0.88;

    // Smooth 3D parallax, silky lerped scroll & snow globe transitions
    parallaxX = lerp(parallaxX, parallaxTargetX, Math.min(1, dt * 4.2));
    parallaxY = lerp(parallaxY, parallaxTargetY, Math.min(1, dt * 4.2));
    scrollProgress = lerp(scrollProgress, rawScrollProgress, Math.min(1, dt * 7.5));
    if (scrollProgressEl) scrollProgressEl.style.transform = `scaleX(${scrollProgress})`;
    snowGlobeBlend = lerp(snowGlobeBlend, snowGlobeMode ? 1 : 0, Math.min(1, dt * 3.2));
    snowGlobeShake = Math.max(0, snowGlobeShake - dt * 1.4);
    snowGlobeVortex = Math.max(0, snowGlobeVortex - dt * 0.55);

    if (!started) stageText.textContent = "Waiting to bloom";
    else if (growthTime < 1.2) stageText.textContent = "Planting starlight seed…";
    else if (growthTime < 4.5) stageText.textContent = "Growing Python cherry tree…";
    else if (growthTime < 8.0) {
      stageText.textContent = "Sakura blossoms glowing…";
      if (!bloomChimePlayed && growthTime > 4.8) {
        bloomChimePlayed = true;
        symphony.playSparkleChime(0.95);
      }
    } else {
      stageText.textContent = isMobile ? "Tap flower or tree ✨" : "Full bloom · Tap flower or bouquet!";
    }

    if (started && !overlayShown && growthTime >= 4.9) {
      overlayShown = true;
      wishOverlay.classList.add("visible");
      if (scrollCue) scrollCue.classList.add("visible");
      launchFirework(W * 0.26, H * 0.2, true);
      setTimeout(() => launchFirework(W * 0.56, H * 0.16, true), 650);
    }

    for (const cl of clouds) { cl.x += (cl.speed + windGust * 8) * dt; if (cl.x - cl.w * 0.6 > W) cl.x = -cl.w * 0.6; }
    for (const ms of mistWisps) { ms.x += (ms.speed + windGust * 12) * dt; if (ms.x - ms.w * 0.6 > W) ms.x = -ms.w * 0.6; }
    for (const fg of dreamFogBands) {
      fg.x += (fg.speed + windGust * 10) * dt;
      if (fg.speed > 0 && fg.x - fg.w * 0.6 > W) fg.x = -fg.w * 0.6;
      if (fg.speed < 0 && fg.x + fg.w * 0.6 < 0) fg.x = W + fg.w * 0.6;
    }
    for (const orb of lightOrbs) {
      orb.x += (orb.vx + Math.sin(sceneTime * 0.55 + orb.phase) * 9) * dt;
      orb.y += (orb.vy + Math.cos(sceneTime * 0.45 + orb.phase) * 4) * dt;
      if (orb.y < -orb.r * 2) { orb.y = H + orb.r * 1.4; orb.x = Math.random() * W; }
      if (orb.x < -orb.r * 2) orb.x = W + orb.r;
      if (orb.x > W + orb.r * 2) orb.x = -orb.r;
    }
    for (const note of wishNotes) {
      note.x += (note.vx + Math.sin(sceneTime * 0.8 + note.phase) * 8 - windGust * 12) * dt;
      note.y += note.vy * dt;
      if (note.y < -60) {
        note.y = layout.horizonY + 12 + Math.random() * 24;
        note.x = W * (0.14 + Math.random() * 0.72);
      }
      if (note.x < -30) note.x = W + 20;
      if (note.x > W + 30) note.x = -20;
    }
    for (let i = cursorTrail.length - 1; i >= 0; i--) {
      const pt = cursorTrail[i];
      pt.life += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy = pt.vy * 0.94 - 8 * dt;
      pt.alpha = 1 - pt.life / pt.maxLife;
      if (pt.life >= pt.maxLife) cursorTrail.splice(i, 1);
    }
    for (const lt of lotusLanterns) {
      lt.x += (lt.vx + Math.sin(sceneTime * 0.6 + lt.phase) * 2.4) * dt;
      if (lt.x < -30) lt.x = W + 28;
      if (lt.x > W + 30) lt.x = -28;
    }

    if (sceneTime >= nextShootingStarTime) {
      nextShootingStarTime = sceneTime + 5.6 + Math.random() * 7.6;
      shootingStars.push({ x: W * (0.2 + Math.random() * 0.65), y: H * (0.04 + Math.random() * 0.24), vx: -250 - Math.random() * 135, vy: 102 + Math.random() * 72, life: 0, maxLife: 1.05 + Math.random() * 0.45 });
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const ss = shootingStars[i];
      ss.x += ss.vx * dt; ss.y += ss.vy * dt; ss.life += dt;
      if (ss.life >= ss.maxLife) shootingStars.splice(i, 1);
    }

    if (sceneTime >= nextLanternTime) { nextLanternTime = sceneTime + 3.8 + Math.random() * 3.0; spawnSkyLantern(); }
    for (let i = skyLanterns.length - 1; i >= 0; i--) {
      const l = skyLanterns[i];
      l.x += (l.vx - windGust * 10 * l.depth + Math.sin(sceneTime * 0.9 + l.phase) * 7) * dt;
      l.y += l.vy * dt;
      l.alpha = Math.min(0.8, l.alpha + dt * 0.45);
      if (l.y < -50 || l.x < -60 || l.x > W + 60) skyLanterns.splice(i, 1);
    }

    if (started && growthTime > 8.2 && sceneTime >= nextFireworkTime) {
      nextFireworkTime = sceneTime + 5.4 + Math.random() * 5.0;
      launchFirework(null, null, false);
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i];
      if (fw.phase === "rise") {
        const dx = fw.tx - fw.x, dy = fw.ty - fw.y, dist = Math.hypot(dx, dy);
        fw.trail.push({ x: fw.x, y: fw.y });
        if (fw.trail.length > 10) fw.trail.shift();
        if (dist < 14 || fw.y <= fw.ty) explodeFirework(fw);
        else { fw.x += (dx / dist) * fw.speed * dt; fw.y += (dy / dist) * fw.speed * dt; }
      } else {
        let alive = 0;
        for (const p of fw.particles) {
          p.prevX = p.x; p.prevY = p.y;
          p.vx *= 0.972; p.vy = p.vy * 0.972 + 40 * dt;
          p.x += p.vx * dt; p.y += p.vy * dt; p.alpha -= p.decay * dt;
          if (p.alpha > 0.02) alive++;
        }
        if (alive === 0) fireworks.splice(i, 1);
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 46 * dt; rp.alpha *= 0.962;
      if (rp.alpha < 0.03 || rp.r > rp.maxR) ripples.splice(i, 1);
    }

    for (const sf of snowflakes) {
      const swirl = snowGlobeVortex > 0.02 ? Math.sin(sf.y * 0.025 + sceneTime * 4) * snowGlobeVortex * 185 : 0;
      sf.x += (sf.vx - windGust * 80 * sf.z + swirl + Math.sin(sceneTime * 1.1 + sf.phase) * 15) * dt;
      sf.y += (sf.vy + snowGlobeVortex * 28 * Math.cos(sf.x * 0.02 + sceneTime * 3)) * dt;
      if (sf.y > H + 12) { sf.y = -12; sf.x = Math.random() * (W + 120); }
      if (sf.x < -20) sf.x = W + 20;
      if (sf.x > W + 30) sf.x = -12;
    }

    const desired = started && growthTime > 4.2 ? (isMobile ? 60 : 112) : 24;
    if (driftingPetals.length < desired && Math.random() < (started ? 0.56 : 0.25)) spawnDriftingPetal(started && growthTime > 4.5, 1);
    for (let i = driftingPetals.length - 1; i >= 0; i--) {
      const p = driftingPetals[i];
      p.life += dt;
      const windPush = (windBase * 20 + windGust * 135) * p.z;
      const swirlX = Math.sin(sceneTime * 1.45 + p.swayPhase + p.y * 0.012) * 24 * p.z;
      const swirlY = Math.cos(sceneTime * 1.2 + p.swayPhase) * 10 * p.z;
      if (pointer.active) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y, dSq = dx * dx + dy * dy;
        if (dSq < 155 * 155 && dSq > 1) {
          const d = Math.sqrt(dSq), f = (1 - d / 155) * 300;
          p.vx += ((dx / d) * f * 0.34 + pointer.vx * 1.4) * dt;
          p.vy += ((dy / d) * f * 0.26 + pointer.vy * 1.1) * dt;
        }
      }
      p.x += (p.vx - windPush + swirlX) * dt;
      p.y += (p.vy + swirlY) * dt;
      p.vx = lerp(p.vx, (-28 - windGust * 32) * p.z, dt * 0.9);
      p.vy = lerp(p.vy, 22 + p.z * 16, dt * 0.85);
      p.rot += p.vrot * dt; p.flip += p.vflip * dt;
      if (p.life > p.maxLife || p.y > H + 30 || p.x < -70 || p.x > W + 120) driftingPetals.splice(i, 1);
    }

    for (const b of butterflies) {
      b.vx += Math.sin(sceneTime * 0.8 + b.phase) * 14 * dt;
      b.vy += Math.cos(sceneTime * 1.1 + b.phase) * 10 * dt;
      b.vx = clamp(b.vx, -28, 28); b.vy = clamp(b.vy, -18, 18);
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < -20) b.x = W + 18; if (b.x > W + 20) b.x = -18;
      if (b.y < H * 0.16) b.vy = Math.abs(b.vy); if (b.y > H * 0.88) b.vy = -Math.abs(b.vy);
    }

    for (const g of ambientGlints) {
      g.y += g.vy * dt; g.x += Math.sin(sceneTime * 0.9 + g.phase) * 5 * dt;
      if (g.y < H * 0.04) { g.y = isMobile ? H * 0.44 : H * 0.84; g.x = W * (isMobile ? Math.random() : Math.random() * 0.56); }
    }

    for (const f of fireflies) {
      f.x += (f.vx + Math.sin(sceneTime * 0.7 + f.phase) * 8) * dt;
      f.y += (f.vy + Math.cos(sceneTime * 0.6 + f.phase) * 6) * dt;
      if (f.x < 0) f.x = W; if (f.x > W) f.x = 0;
      if (f.y < layout.horizonY * 0.3) f.vy = Math.abs(f.vy); if (f.y > H - 20) f.vy = -Math.abs(f.vy);
    }

    for (let i = magicSparks.length - 1; i >= 0; i--) {
      const sp = magicSparks[i];
      sp.life += dt; sp.vx *= 0.95; sp.vy = sp.vy * 0.95 + 16 * dt;
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.alpha = 1 - sp.life / sp.maxLife;
      if (sp.life >= sp.maxLife) magicSparks.splice(i, 1);
    }

    hoveredNote = null;
    if (pointer.active && pointer.type !== "touch") {
      const nOffX = parallaxX * 1.1;
      const nOffY = parallaxY * 0.56;
      for (let i = wishNotes.length - 1; i >= 0; i--) {
        const nt = wishNotes[i];
        if (Math.hypot(pointer.x - (nt.x + nOffX), pointer.y - (nt.y + nOffY)) < nt.size * 2.1) {
          hoveredNote = nt;
          break;
        }
      }
    }
    hoveredFlower = null;
    if (!hoveredNote && started && growthTime > 5.0 && variant && pointer.active && pointer.type !== "touch") {
      const fOffX = parallaxX * 0.88;
      const fOffY = parallaxY * 0.46 + scrollProgress * (isMobile ? -18 : -34) * 0.72;
      let bestD = 28;
      for (let i = variant.blossoms.length - 1; i >= 0; i--) {
        const b = variant.blossoms[i];
        if (growthTime < b.ts + 0.3 || b._cx === undefined) continue;
        const d = Math.hypot(pointer.x - (b._cx + fOffX), pointer.y - (b._cy + fOffY));
        if (d < bestD) { bestD = d; hoveredFlower = b; }
      }
    }
    canvas.classList.toggle("hover-flower", Boolean(hoveredFlower));
    canvas.classList.toggle("hover-note", Boolean(hoveredNote));
  }

  function render() {
    const now = performance.now();
    const dt = clamp((now - lastFrameTime) / 1000, 0.001, 0.05);
    lastFrameTime = now;
    const pulse = symphony.decayPulse(dt);
    update(dt);

    const shakeX = snowGlobeShake > 0.01 ? (Math.random() - 0.5) * 14 * snowGlobeShake : 0;
    const shakeY = snowGlobeShake > 0.01 ? (Math.random() - 0.5) * 10 * snowGlobeShake : 0;
    const scrollShift = scrollProgress * (isMobile ? -18 : -34);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Optional crystal globe clip when Snow Globe mode is active
    if (snowGlobeBlend > 0.01) {
      ctx.fillStyle = "#040614";
      ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    if (snowGlobeBlend > 0.01) {
      const cx = W * (isMobile ? 0.5 : 0.67) + parallaxX * 0.2 + shakeX;
      const cy = H * (isMobile ? 0.44 : 0.45) + parallaxY * 0.16 + shakeY;
      const targetR = Math.min(W * (isMobile ? 0.42 : 0.28), H * (isMobile ? 0.33 : 0.36));
      const maxR = Math.hypot(W, H) * 0.8;
      const R = lerp(maxR, targetR, easeOutCubic(snowGlobeBlend));
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();
    }

    // Layer 1: Sky, Milky Way, Aurora, Moon & Stars (deepest 3D parallax)
    ctx.save();
    ctx.translate(parallaxX * 0.26 + shakeX * 0.4, parallaxY * 0.18 + scrollShift * 0.25 + shakeY * 0.4);
    drawSkyAndAurora(pulse);
    drawFireworks();
    for (const l of skyLanterns) drawSinglePaperLantern(l.x, l.y, l.size, Math.sin(sceneTime + l.phase) * 0.08, l.alpha, pulse, false);
    ctx.restore();

    // Layer 2: Mountains, Torii Gate, Mirror Lake & Shoreline Mist (mid parallax)
    ctx.save();
    ctx.translate(parallaxX * 0.55 + shakeX * 0.7, parallaxY * 0.32 + scrollShift * 0.5 + shakeY * 0.7);
    drawMountainsAndLake(pulse);
    drawDreamyFogAndOrbs(pulse);
    ctx.restore();

    // Layer 3: Hill, Python Sakura Tree & Paper Lanterns (near parallax)
    ctx.save();
    ctx.translate(parallaxX * 0.88 + shakeX, parallaxY * 0.46 + scrollShift * 0.72 + shakeY);
    drawHillAndFlora(pulse);
    drawOrbitingLanterns(false, pulse);
    drawStarlightSeed();
    drawPythonSakuraTree(pulse);
    drawOrbitingLanterns(true, pulse);
    ctx.restore();

    // Layer 4: Foreground Wishing Lanterns, Snow, Petals, Butterflies, Reeds & Cursor Trail
    ctx.save();
    ctx.translate(parallaxX * 1.1 + shakeX * 1.2, parallaxY * 0.56 + shakeY * 1.2);
    drawFloatingWishNotes(pulse);
    drawAtmosphereParticles(pulse);
    ctx.restore();

    drawCursorTrail();
    ctx.restore(); // end optional globe clip

    drawSnowGlobeFrame(snowGlobeBlend, pulse);
    ctx.restore();

    drawPythonBouquet(pulse);
    requestAnimationFrame(render);
  }

  /* -------------------------------------------------------------------------- */
  /*  100% Pure Python-Generated Glowing Luxury Flower Bouquet Live Renderer    */
  /* -------------------------------------------------------------------------- */
  function drawPythonBouquet(pulse) {
    if (!bCtx || !bouquetCanvas || !rawSceneData || !rawSceneData.bouquet) return;
    const bq = rawSceneData.bouquet;
    const cw = bouquetCanvas.width;
    const ch = bouquetCanvas.height;
    bCtx.clearRect(0, 0, cw, ch);

    const sway = Math.sin(sceneTime * 1.25) * 0.014;
    bCtx.save();
    bCtx.translate(cw * 0.5, ch * 0.88);
    bCtx.rotate(sway);
    bCtx.translate(-cw * 0.5, -ch * 0.88);

    // 1. Soft internal warm backlight aura
    const backGlow = bCtx.createRadialGradient(cw * 0.5, ch * 0.36, 12, cw * 0.5, ch * 0.36, cw * 0.46);
    backGlow.addColorStop(0, `rgba(255, 206, 232, ${0.42 + pulse * 0.1})`);
    backGlow.addColorStop(0.52, "rgba(255, 168, 218, 0.16)");
    backGlow.addColorStop(1, "rgba(255, 168, 218, 0)");
    bCtx.fillStyle = backGlow;
    bCtx.fillRect(0, 0, cw, ch);

    // 2. Frosted translucent pleated back wrapping paper
    const paperTones = [
      ["rgba(255, 234, 245, 0.62)", "rgba(224, 198, 228, 0.48)"],
      ["rgba(248, 224, 240, 0.56)", "rgba(210, 184, 220, 0.44)"],
      ["rgba(255, 246, 250, 0.68)", "rgba(232, 210, 236, 0.5)"],
      ["rgba(255, 218, 236, 0.48)", "rgba(198, 166, 214, 0.4)"],
    ];
    for (const sheet of bq.backPapers) {
      const pts = sheet.pts;
      const g = bCtx.createLinearGradient(pts[0][0] * cw, pts[0][1] * ch, pts[2][0] * cw, pts[2][1] * ch);
      const t = paperTones[sheet.tone % paperTones.length];
      g.addColorStop(0, t[1]);
      g.addColorStop(1, t[0]);
      bCtx.fillStyle = g;
      bCtx.strokeStyle = "rgba(255, 245, 252, 0.55)";
      bCtx.lineWidth = 1.4;
      bCtx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? bCtx.moveTo(x * cw, y * ch) : bCtx.lineTo(x * cw, y * ch)));
      bCtx.closePath();
      bCtx.fill();
      bCtx.stroke();
    }

    // 3. Radiating sage-mint Eucalyptus sprigs
    const leafColors = ["#5d8e82", "#78a99a", "#4a786e"];
    for (const spr of bq.eucalyptus) {
      bCtx.strokeStyle = "rgba(74, 118, 108, 0.72)";
      bCtx.lineWidth = 1.8;
      bCtx.beginPath();
      bCtx.moveTo(spr.x0 * cw, spr.y0 * ch);
      bCtx.quadraticCurveTo(spr.cpx * cw, spr.cpy * ch, spr.x1 * cw, spr.y1 * ch);
      bCtx.stroke();

      for (const lf of spr.leaves) {
        bCtx.save();
        bCtx.translate(lf.x * cw, lf.y * ch);
        bCtx.rotate(lf.ang);
        const rx = lf.rx * cw;
        const ry = lf.ry * cw;
        const lg = bCtx.createRadialGradient(-rx * 0.25, -ry * 0.2, 1, 0, 0, rx);
        lg.addColorStop(0, "#a8d8c6");
        lg.addColorStop(0.55, leafColors[lf.tone % leafColors.length]);
        lg.addColorStop(1, "#2f544e");
        bCtx.fillStyle = lg;
        bCtx.beginPath();
        bCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        bCtx.fill();
        bCtx.strokeStyle = "rgba(218, 255, 240, 0.3)";
        bCtx.lineWidth = 0.7;
        bCtx.stroke();
        bCtx.restore();
      }
    }

    // 4. Lavender sweet pea accents
    const lavPal = ["#c8a4f2", "#dfbef8", "#a888dc"];
    for (const lv of bq.lavender) {
      bCtx.save();
      bCtx.translate(lv.x * cw, lv.y * ch);
      bCtx.rotate(lv.rot);
      const r = lv.r * cw;
      bCtx.fillStyle = lavPal[lv.tone % lavPal.length];
      bCtx.globalAlpha = 0.86;
      bCtx.beginPath();
      bCtx.ellipse(-r * 0.35, 0, r * 0.65, r * 0.85, -0.3, 0, Math.PI * 2);
      bCtx.ellipse(r * 0.35, 0, r * 0.65, r * 0.85, 0.3, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();
    }

    // 5. Arching Sakura cherry blossom sprigs
    for (const sp of bq.sakuraSprigs) {
      bCtx.strokeStyle = "#482a3e";
      bCtx.lineWidth = 2.1;
      bCtx.lineCap = "round";
      bCtx.beginPath();
      bCtx.moveTo(sp.x0 * cw, sp.y0 * ch);
      bCtx.quadraticCurveTo(sp.cpx * cw, sp.cpy * ch, sp.x1 * cw, sp.y1 * ch);
      bCtx.stroke();
    }
    for (const sb of bq.sakuraBlossoms) {
      const ds = sb.r * cw * 2.1;
      bCtx.save();
      bCtx.translate(sb.x * cw, sb.y * ch);
      bCtx.rotate(sb.rot + Math.sin(sceneTime * 1.6 + sb.ph) * 0.08);
      if (flowerSprites[sb.sp]) {
        bCtx.drawImage(flowerSprites[sb.sp], -ds / 2, -ds / 2, ds, ds);
      }
      bCtx.restore();
    }

    // 6. Seven lush golden-angle spiral Blush & Pearl Roses
    const rosePals = [
      { core: "#c94c7e", mid: "#f89ac0", edge: "#ffe8f4" },
      { core: "#d86e96", mid: "#fcb8d4", edge: "#fff6fa" },
      { core: "#a83d6e", mid: "#ea7aa8", edge: "#ffd4e8" },
    ];
    for (const rose of bq.roses) {
      const pal = rosePals[rose.pal % rosePals.length];
      const rx = rose.x * cw;
      const ry = rose.y * ch;
      bCtx.save();
      bCtx.translate(rx, ry);
      bCtx.rotate(rose.rot);

      // Draw from outer petals inward or inner-to-outer layered velvet effect
      for (let i = rose.petals.length - 1; i >= 0; i--) {
        const pt = rose.petals[i];
        const px = Math.cos(pt.ang) * pt.d * cw;
        const py = Math.sin(pt.ang) * pt.d * cw;
        bCtx.save();
        bCtx.translate(px, py);
        bCtx.rotate(pt.ang + Math.PI / 2);
        const pw = pt.w * cw;
        const ph = pt.h * cw;
        const pg = bCtx.createRadialGradient(0, -ph * 0.2, 1, 0, 0, Math.max(pw, ph));
        pg.addColorStop(0, pt.f > 0.5 ? pal.edge : pal.mid);
        pg.addColorStop(0.62, pt.f > 0.35 ? pal.mid : pal.core);
        pg.addColorStop(1, pal.core);
        bCtx.fillStyle = pg;
        bCtx.beginPath();
        bCtx.ellipse(0, 0, pw, ph, 0, 0, Math.PI * 2);
        bCtx.fill();
        bCtx.strokeStyle = "rgba(255, 244, 250, 0.38)";
        bCtx.lineWidth = 0.7;
        bCtx.stroke();
        bCtx.restore();
      }
      bCtx.restore();
    }

    // 7. Delicate Gypsophila (Baby's Breath) white shimmer clusters
    for (const bb of bq.babysBreath) {
      const tw = 0.72 + 0.28 * Math.sin(sceneTime * 2.4 + bb.ph);
      const r = bb.r * cw;
      bCtx.save();
      bCtx.globalAlpha = tw * 0.94;
      bCtx.fillStyle = "#fff9fd";
      bCtx.beginPath();
      bCtx.arc(bb.x * cw, bb.y * ch, r, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();
    }

    // 8. Front frosted translucent pleated wrapping paper cone
    const frontTones = [
      ["rgba(255, 232, 244, 0.74)", "rgba(218, 190, 224, 0.58)"],
      ["rgba(248, 220, 238, 0.72)", "rgba(204, 174, 214, 0.56)"],
      ["rgba(255, 246, 252, 0.62)", "rgba(232, 206, 236, 0.42)"],
    ];
    for (const sheet of bq.frontPapers) {
      const pts = sheet.pts;
      const g = bCtx.createLinearGradient(pts[0][0] * cw, pts[0][1] * ch, pts[2][0] * cw, pts[2][1] * ch);
      const t = frontTones[sheet.tone % frontTones.length];
      g.addColorStop(0, t[0]);
      g.addColorStop(1, t[1]);
      bCtx.fillStyle = g;
      bCtx.strokeStyle = "rgba(255, 248, 252, 0.72)";
      bCtx.lineWidth = 1.5;
      bCtx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? bCtx.moveTo(x * cw, y * ch) : bCtx.lineTo(x * cw, y * ch)));
      bCtx.closePath();
      bCtx.fill();
      bCtx.stroke();
    }

    // 9. Lustrous Satin Ribbon Bow & Flowing S-Curve Tails
    const rb = bq.ribbon;
    const ribGrad = bCtx.createLinearGradient(cw * 0.3, ch * 0.55, cw * 0.7, ch * 0.92);
    ribGrad.addColorStop(0, "#ffe4f2");
    ribGrad.addColorStop(0.45, "#f7a2cb");
    ribGrad.addColorStop(0.75, "#d86b9e");
    ribGrad.addColorStop(1, "#ffcee6");

    // Flowing curved tails
    bCtx.strokeStyle = ribGrad;
    bCtx.lineCap = "round";
    for (const tail of rb.tails) {
      const swayTail = Math.sin(sceneTime * 1.5 + tail[3][0] * 6) * 5;
      bCtx.lineWidth = 14;
      bCtx.beginPath();
      bCtx.moveTo(tail[0][0] * cw, tail[0][1] * ch);
      bCtx.bezierCurveTo(
        tail[1][0] * cw, tail[1][1] * ch,
        tail[2][0] * cw + swayTail * 0.5, tail[2][1] * ch,
        tail[3][0] * cw + swayTail, tail[3][1] * ch
      );
      bCtx.stroke();
    }

    // Waist band
    bCtx.fillStyle = ribGrad;
    bCtx.fillRect(cw * 0.425, rb.waistY * ch - 11, cw * 0.15, 22);

    // Double satin bow loops
    for (const lp of rb.loops) {
      bCtx.save();
      bCtx.translate(lp.cx * cw, lp.cy * ch);
      bCtx.rotate(lp.rot);
      const lg = bCtx.createRadialGradient(-lp.rx * cw * 0.25, -lp.ry * cw * 0.2, 2, 0, 0, lp.rx * cw);
      lg.addColorStop(0, "#fff2f8");
      lg.addColorStop(0.55, "#f59ac6");
      lg.addColorStop(1, "#c85d8e");
      bCtx.fillStyle = lg;
      bCtx.strokeStyle = "rgba(255, 240, 248, 0.65)";
      bCtx.lineWidth = 1.2;
      bCtx.beginPath();
      bCtx.ellipse(0, 0, lp.rx * cw, lp.ry * ch, 0, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.stroke();
      bCtx.restore();
    }

    // Central silky knot
    const kg = bCtx.createRadialGradient(rb.knotX * cw - 4, rb.knotY * ch - 4, 2, rb.knotX * cw, rb.knotY * ch, 18);
    kg.addColorStop(0, "#fff6fb");
    kg.addColorStop(0.6, "#f7a2cb");
    kg.addColorStop(1, "#bd5284");
    bCtx.fillStyle = kg;
    bCtx.beginPath();
    bCtx.ellipse(rb.knotX * cw, rb.knotY * ch, 15, 13, 0, 0, Math.PI * 2);
    bCtx.fill();

    // 10. Live Twinkling & Blinking Micro Fairy Lights woven over bouquet & wrap
    bCtx.save();
    bCtx.globalCompositeOperation = "screen";
    for (const fl of bq.fairyLights) {
      // Distinct crisp blink + warm shimmer pulse
      const wave = Math.sin(sceneTime * fl.sp * 1.45 + fl.ph);
      const blink = Math.pow(Math.max(0, 0.5 + 0.5 * wave), 1.6);
      const s = 18 * fl.s * (0.45 + blink * 1.05 + pulse * 0.25);
      const sp = fl.k === 0 ? glowSpriteGold : fl.k === 1 ? glowSpritePink : glowSpriteMint;
      bCtx.globalAlpha = 0.25 + blink * 0.75;
      bCtx.drawImage(sp, fl.x * cw - s, fl.y * ch - s, s * 2, s * 2);
      bCtx.fillStyle = "#ffffff";
      bCtx.beginPath();
      bCtx.arc(fl.x * cw, fl.y * ch, (1.4 + blink * 2.1) * fl.s, 0, Math.PI * 2);
      bCtx.fill();
    }

    // 11. Animated Blinking 4-Point Diamond Sparkles dancing across the roses & bow
    const starSpots = [
      [0.50, 0.34, 0.0, 2.2], [0.36, 0.29, 1.3, 2.6], [0.65, 0.31, 2.6, 2.1],
      [0.44, 0.20, 0.8, 3.0], [0.58, 0.44, 3.7, 2.4], [0.49, 0.61, 1.9, 2.8],
      [0.31, 0.43, 4.4, 2.5], [0.71, 0.41, 5.1, 2.7],
    ];
    for (const [sx, sy, ph, sp] of starSpots) {
      const f = Math.pow(Math.max(0, Math.sin(sceneTime * sp + ph)), 4);
      if (f < 0.06) continue;
      const x = sx * cw;
      const y = sy * ch;
      const arm = 6 + f * 18;
      bCtx.save();
      bCtx.translate(x, y);
      bCtx.rotate(sceneTime * 0.4 + ph);
      bCtx.globalAlpha = f;
      bCtx.fillStyle = "#fffdf6";
      bCtx.beginPath();
      bCtx.moveTo(0, -arm); bCtx.lineTo(arm * 0.22, -arm * 0.22);
      bCtx.lineTo(arm, 0); bCtx.lineTo(arm * 0.22, arm * 0.22);
      bCtx.lineTo(0, arm); bCtx.lineTo(-arm * 0.22, arm * 0.22);
      bCtx.lineTo(-arm, 0); bCtx.lineTo(-arm * 0.22, -arm * 0.22);
      bCtx.closePath();
      bCtx.fill();
      bCtx.restore();
    }

    // 12. Rising glowing sparkle motes drifting upward out of the bouquet
    if (bouquetMotes.length === 0) {
      for (let i = 0; i < 18; i++) {
        bouquetMotes.push({
          x: cw * (0.24 + Math.random() * 0.52),
          y: ch * (0.06 + Math.random() * 0.58),
          vy: 14 + Math.random() * 20,
          r: 1.6 + Math.random() * 2.8,
          ph: Math.random() * Math.PI * 2,
          k: i % 3,
        });
      }
    }
    for (const m of bouquetMotes) {
      m.y -= m.vy * 0.016;
      m.x += Math.sin(sceneTime * 1.8 + m.ph) * 0.38;
      if (m.y < 6) {
        m.y = ch * (0.48 + Math.random() * 0.16);
        m.x = cw * (0.24 + Math.random() * 0.52);
      }
      const alpha = clamp(m.y / (ch * 0.28), 0, 1) * (0.55 + 0.45 * Math.sin(sceneTime * 4 + m.ph));
      const ms = m.r * 3.8;
      const msp = m.k === 0 ? glowSpriteGold : m.k === 1 ? glowSpritePink : glowSpriteMint;
      bCtx.globalAlpha = alpha;
      bCtx.drawImage(msp, m.x - ms, m.y - ms, ms * 2, ms * 2);
    }

    // Soft breathing glowing rim halo pulse across whole bouquet
    const auraPulse = 0.5 + 0.5 * Math.sin(sceneTime * 2.1);
    const hg = bCtx.createRadialGradient(cw * 0.5, ch * 0.38, 10, cw * 0.5, ch * 0.38, cw * 0.52);
    hg.addColorStop(0, `rgba(255, 224, 244, ${0.12 + auraPulse * 0.14})`);
    hg.addColorStop(1, "rgba(255, 190, 228, 0)");
    bCtx.globalAlpha = 1;
    bCtx.fillStyle = hg;
    bCtx.fillRect(0, 0, cw, ch);
    bCtx.restore();

    bCtx.restore();
  }

  function isInsideTreeZone(x, y) {
    const dx = (x - layout.canopyCenterX) / (layout.canopyRx * 1.08);
    const dy = (y - layout.canopyCenterY) / (layout.canopyRy * 1.15);
    if (dx * dx + dy * dy <= 1) return true;
    return Math.abs(x - layout.treeX) < 55 * layout.scale && y > layout.canopyCenterY && y <= layout.treeY + 20;
  }

  function findNearestFlower(x, y, maxDist = 28) {
    if (!variant) return null;
    const fOffX = parallaxX * 0.88;
    const fOffY = parallaxY * 0.46 + scrollProgress * (isMobile ? -18 : -34) * 0.72;
    let best = null, bestD = maxDist;
    for (let i = variant.blossoms.length - 1; i >= 0; i--) {
      const b = variant.blossoms[i];
      if (growthTime < b.ts + 0.3 || b._cx === undefined) continue;
      const d = Math.hypot(x - (b._cx + fOffX), y - (b._cy + fOffY));
      if (d < bestD) { bestD = d; best = b; }
    }
    return best;
  }

  /* -------------------------------------------------------------------------- */
  /*  Countdown & Personalization                                               */
  /* -------------------------------------------------------------------------- */
  function updateCountdown() {
    const now = new Date();
    const target = new Date(`${targetYear}-01-01T00:00:00`);
    const diff = target - now;
    if (diff <= 0) {
      countdownLabel.textContent = `Welcome ${targetYear}`;
      countdownValue.textContent = "Happy New Year! 🌸";
      if (cdDays) cdDays.textContent = "00";
      if (cdHours) cdHours.textContent = "00";
      if (cdMinutes) cdMinutes.textContent = "00";
      if (cdSeconds) cdSeconds.textContent = "00";
      if (countdownSubtitle) countdownSubtitle.textContent = `Happy New Year ${targetYear}! May your days bloom bright with peace and wonder.`;
      if (!midnightCelebrated && started) {
        midnightCelebrated = true;
        launchMidnightFinale();
      }
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    countdownLabel.textContent = `Until ${targetYear}`;
    countdownValue.textContent = `${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;

    if (cdDays) cdDays.textContent = String(d).padStart(2, "0");
    if (cdHours) cdHours.textContent = String(h).padStart(2, "0");
    if (cdMinutes) cdMinutes.textContent = String(m).padStart(2, "0");
    if (cdSeconds) {
      cdSeconds.textContent = String(s).padStart(2, "0");
      if (s !== lastCountdownSec) {
        lastCountdownSec = s;
        cdSeconds.classList.remove("tick-pop");
        void cdSeconds.offsetWidth;
        cdSeconds.classList.add("tick-pop");
      }
    }
  }

  function releaseWishLantern(text) {
    const clean = (text || "").trim().slice(0, 72);
    if (!clean) return;
    const x = W * (0.3 + Math.random() * 0.42);
    const y = layout.horizonY + 14;
    wishNotes.push({
      text: clean,
      x,
      y,
      vy: -(11 + Math.random() * 7),
      vx: (Math.random() - 0.5) * 6,
      phase: Math.random() * Math.PI * 2,
      user: true,
      size: 16,
      alpha: 0.98,
    });
    if (wishNotes.length > 14) wishNotes.shift();
    spawnMagicBurst(x, y, 20, 22);
    symphony.unlock();
    symphony.playFlowerWishChime();

    if (wishChips) {
      const chip = document.createElement("span");
      chip.className = "wish-chip";
      chip.textContent = `🏮 ${clean}`;
      wishChips.prepend(chip);
      while (wishChips.children.length > 4) wishChips.removeChild(wishChips.lastChild);
    }
    showToast("🏮 Your wish lantern is rising into the night sky!");
  }

  function launchMidnightFinale() {
    symphony.unlock();
    symphony.playSparkleChime(1.0);
    const spots = [
      [0.2, 0.22], [0.48, 0.14], [0.76, 0.2],
      [0.34, 0.18], [0.64, 0.16], [0.5, 0.24],
    ];
    spots.forEach(([sx, sy], i) => {
      setTimeout(() => launchFirework(W * sx, H * sy, true), i * 260);
    });
    triggerWindGust(1.15, 58);
    showToast("🎆 Midnight Fireworks Finale lighting the sakura sky!");
  }

  function summonShootingStarShower() {
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        shootingStars.push({
          x: W * (0.35 + Math.random() * 0.58),
          y: H * (0.04 + Math.random() * 0.26),
          vx: -290 - Math.random() * 140,
          vy: 112 + Math.random() * 68,
          life: 0,
          maxLife: 1.0 + Math.random() * 0.5,
        });
      }, i * 320);
    }
    symphony.unlock();
    symphony.playSparkleChime(0.75);
    showToast("✦ Shooting stars gliding above the sakura sanctuary!");
  }

  function syncSnowGlobeUI() {
    if (globeToggleBtn) globeToggleBtn.classList.toggle("globe-active", snowGlobeMode);
    if (globeLabel) globeLabel.textContent = snowGlobeMode ? "Exit Globe" : "Snow Globe";
    if (globeToggleCardBtn) globeToggleCardBtn.textContent = snowGlobeMode ? "✨ Exit Snow Globe" : "🔮 Enter Snow Globe";
  }

  function toggleSnowGlobe(force) {
    snowGlobeMode = typeof force === "boolean" ? force : !snowGlobeMode;
    syncSnowGlobeUI();
    if (snowGlobeMode) shakeSnowGlobe(false);
    symphony.unlock();
    symphony.playSparkleChime(snowGlobeMode ? 0.9 : 0.6);
    showToast(snowGlobeMode ? "🔮 Entered the Sakura Snow Globe — tap Shake!" : "🌌 Returned to the open Sakura Night Paradise");
  }

  function shakeSnowGlobe(withToast = true) {
    if (!snowGlobeMode) toggleSnowGlobe(true);
    snowGlobeShake = 1.0;
    snowGlobeVortex = 1.65;
    triggerWindGust(1.5, 92);
    spawnMagicBurst(W * 0.5, H * 0.45, 36, 30);
    symphony.unlock();
    symphony.playBreezeSound(0.7);
    if (withToast) showToast("❄ Swirling blizzard inside the Sakura Snow Globe!");
  }

  function initScrollAndGSAP() {
    // Silky smooth scroll progress tracking (lerped inside render loop for zero jitter)
    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      rawScrollProgress = clamp(window.scrollY / maxScroll, 0, 1);
    };
    window.addEventListener("scroll", updateScroll, { passive: true });
    updateScroll();

    // Chapter dots smooth jump + active tracking
    const sections = chapterDots.map((btn) => document.getElementById(btn.dataset.target)).filter(Boolean);
    chapterDots.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.target);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    const scrollCueEl = document.getElementById("scrollCue");
    if (scrollCueEl) {
      scrollCueEl.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById("chapterGarden");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    if ("IntersectionObserver" in window) {
      const sectionObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              chapterDots.forEach((dot) => dot.classList.toggle("active", dot.dataset.target === entry.target.id));
            }
          });
        },
        { threshold: 0.4 }
      );
      sections.forEach((sec) => sectionObs.observe(sec));

      // Lightweight GPU-composited card reveals (zero ScrollTrigger scroll-jack/jank!)
      const cards = document.querySelectorAll(".reveal-card");
      const cardObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) entry.target.classList.add("is-revealed");
          });
        },
        { threshold: 0.14 }
      );
      cards.forEach((card) => cardObs.observe(card));
    } else {
      document.querySelectorAll(".reveal-card").forEach((card) => card.classList.add("is-revealed"));
    }
  }

  function applyWish({ to = "", from = "", message = "" }) {
    if (to) { recipientLine.textContent = to; recipientLine.classList.remove("hidden"); } else recipientLine.classList.add("hidden");
    if (message) wishQuote.textContent = message;
    if (from) { senderLine.textContent = `— ${from}`; senderLine.classList.remove("hidden"); } else senderLine.classList.add("hidden");
    updateShareUrl(to, from, message);
  }

  function updateShareUrl(to, from, message) {
    try {
      const url = new URL(window.location.href);
      url.search = "";
      if (to) url.searchParams.set("to", to);
      if (from) url.searchParams.set("from", from);
      if (message) url.searchParams.set("msg", message);
      shareUrlOutput.value = url.toString();
    } catch { shareUrlOutput.value = window.location.href; }
  }

  async function initWishFromServerAndUrl() {
    const params = new URLSearchParams(window.location.search);
    const urlTo = params.get("to") || "", urlFrom = params.get("from") || "", urlMsg = params.get("msg") || "";
    if (urlTo || urlFrom || urlMsg) {
      applyWish({ to: urlTo, from: urlFrom, message: urlMsg });
      toInput.value = urlTo; fromInput.value = urlFrom; messageInput.value = urlMsg;
      return;
    }
    if (isLocalPythonBackend) {
      try {
        const res = await fetch("/api/wish", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.year) targetYear = data.year;
          applyWish({ message: data.message });
          messageInput.value = data.message || "";
          return;
        }
      } catch {}
    }
    applyWish({ message: FALLBACK_WISHES[0] });
    messageInput.value = FALLBACK_WISHES[0];
  }

  /* -------------------------------------------------------------------------- */
  /*  UI & Controls                                                             */
  /* -------------------------------------------------------------------------- */
  function syncMusicUI(playing) {
    musicLabel.textContent = playing ? "Pause Song" : "Play Song";
    eqBars.classList.toggle("playing", playing);
  }

  function replayGrowth() {
    growthTime = 0;
    started = true;
    overlayShown = false;
    bloomChimePlayed = false;
    driftingPetals = [];
    magicSparks = [];
    wishOverlay.classList.remove("visible");
    flowerWishPopup.classList.add("hidden");
    sceneGlowVeil.classList.remove("bloom-flash");
    void sceneGlowVeil.offsetWidth;
    sceneGlowVeil.classList.add("bloom-flash");
    if (symphony.isPlaying) { symphony.restartSong(); symphony.playSparkleChime(0.8); }
    showToast("Growing the Python-coded cherry blossom tree ↻");
  }

  function startExperience() {
    introCurtain.classList.add("dismissed");
    document.body.classList.remove("curtain-open");
    started = true;
    growthTime = 0;
    overlayShown = false;
    bloomChimePlayed = false;
    wishOverlay.classList.remove("visible");
    if (scrollCue) scrollCue.classList.remove("visible");
    symphony.start().then((ok) => { syncMusicUI(ok); if (ok) symphony.playBreezeSound(0.55); });
    showToast("Watch the tree grow · Move cursor for stardust · Scroll for the story ✨");
  }

  beginBtn.addEventListener("click", startExperience);
  closeFlowerWishBtn.addEventListener("click", () => flowerWishPopup.classList.add("hidden"));

  glowBouquetBtn.addEventListener("click", () => {
    symphony.unlock();
    const r = glowBouquetBtn.getBoundingClientRect();
    spawnMagicBurst(r.left + r.width / 2, r.top + r.height * 0.38, 34, 30);
    symphony.playFlowerWishChime();
    glowBouquetBtn.classList.remove("pulse-pop");
    void glowBouquetBtn.offsetWidth;
    glowBouquetBtn.classList.add("pulse-pop");
    showFlowerWish("💐 Glowing Bouquet Wish");
  });

  playMusicBtn.addEventListener("click", () => {
    const ok = symphony.toggle();
    syncMusicUI(ok);
    showToast(ok ? `♫ Playing: ${symphony.getCurrentTrack().name}` : "Song paused");
  });
  trackBtn.addEventListener("click", () => {
    const t = symphony.nextTrack();
    trackLabel.textContent = t.name;
    showToast(`♫ Switched song to ${t.name}`);
  });
  windToggleBtn.addEventListener("click", () => {
    const on = symphony.toggleWind();
    windLabel.textContent = on ? "Nature On" : "Nature Off";
    windToggleBtn.classList.toggle("active-soft", on);
    showToast(on ? "🌿 Soft breeze ambience on" : "Nature ambience muted");
  });
  volumeSlider.addEventListener("input", (e) => symphony.setVolume(e.target.value));
  blowBtn.addEventListener("click", () => { triggerWindGust(1.3, 76); showToast("🌬 Gentle breeze swaying the sakura tree!"); });
  fireworkBtn.addEventListener("click", () => {
    launchFirework(W * (0.18 + Math.random() * 0.25), H * 0.2, true);
    setTimeout(() => launchFirework(W * (0.44 + Math.random() * 0.34), H * 0.16, true), 280);
    setTimeout(() => launchFirework(W * (0.28 + Math.random() * 0.34), H * 0.25, true), 560);
  });
  if (globeToggleBtn) globeToggleBtn.addEventListener("click", () => toggleSnowGlobe());
  if (chapterStarBtn) chapterStarBtn.addEventListener("click", summonShootingStarShower);
  if (chapterBreezeBtn) chapterBreezeBtn.addEventListener("click", () => { triggerWindGust(1.4, 82); showToast("🌬 Blossom gust sweeping the garden!"); });
  if (lanternWishForm) {
    lanternWishForm.addEventListener("submit", (e) => {
      e.preventDefault();
      releaseWishLantern(lanternWishInput.value);
      lanternWishInput.value = "";
    });
  }
  if (midnightFinaleBtn) midnightFinaleBtn.addEventListener("click", launchMidnightFinale);
  if (openPersonalizeCardBtn) {
    openPersonalizeCardBtn.addEventListener("click", () => {
      saveStatus.textContent = "";
      updateShareUrl(toInput.value.trim(), fromInput.value.trim(), messageInput.value.trim());
      wishModal.classList.remove("hidden");
    });
  }
  if (globeToggleCardBtn) globeToggleCardBtn.addEventListener("click", () => toggleSnowGlobe());
  if (globeShakeBtn) globeShakeBtn.addEventListener("click", () => shakeSnowGlobe(true));
  replayBtn.addEventListener("click", replayGrowth);
  wishBtn.addEventListener("click", () => {
    saveStatus.textContent = "";
    updateShareUrl(toInput.value.trim(), fromInput.value.trim(), messageInput.value.trim());
    wishModal.classList.remove("hidden");
  });
  closeModalBtn.addEventListener("click", () => wishModal.classList.add("hidden"));
  wishModal.addEventListener("click", (e) => { if (e.target === wishModal) wishModal.classList.add("hidden"); });
  randomWishBtn.addEventListener("click", () => { messageInput.value = FALLBACK_WISHES[Math.floor(Math.random() * FALLBACK_WISHES.length)]; });

  wishForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const to = toInput.value.trim(), from = fromInput.value.trim(), message = messageInput.value.trim() || FALLBACK_WISHES[0];
    applyWish({ to, from, message });
    wishOverlay.classList.add("visible");
    overlayShown = true;
    saveStatus.textContent = "Wish applied! Copy the link below to share anywhere.";
    triggerWindGust(0.75, 36);
    showToast("Custom New Year wish applied ✨");
  });

  copyLinkBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(shareUrlOutput.value); saveStatus.textContent = "Shareable greeting link copied!"; showToast("Share link copied!"); }
    catch { shareUrlOutput.select(); document.execCommand("copy"); showToast("Share link selected — copy & paste it"); }
  });

  function handlePointerMove(x, y, type = "mouse") {
    if (pointer.active) { pointer.vx = clamp(x - pointer.x, -45, 45); pointer.vy = clamp(y - pointer.y, -45, 45); }
    pointer.x = x; pointer.y = y; pointer.type = type; pointer.active = true;

    // 3D parallax offset target
    parallaxTargetX = ((x / Math.max(1, W)) - 0.5) * (isMobile ? -14 : -26);
    parallaxTargetY = ((y / Math.max(1, H)) - 0.5) * (isMobile ? -10 : -18);

    // Mouse-reactive glowing stardust trail
    const speed = Math.hypot(pointer.vx, pointer.vy);
    if (speed > 2.5 && cursorTrail.length < (isMobile ? 42 : 78)) {
      cursorTrail.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: -pointer.vx * 0.18 + (Math.random() - 0.5) * 24,
        vy: -pointer.vy * 0.18 + (Math.random() - 0.5) * 22 - 8,
        r: 1.6 + Math.random() * 2.8,
        alpha: 0.92,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        kind: Math.random() > 0.55 ? "pink" : Math.random() > 0.3 ? "gold" : "mint",
      });
    }

    if (started && growthTime > 4.6 && isInsideTreeZone(x, y) && speed > 9 && Math.random() < 0.42) {
      if (driftingPetals.length < (isMobile ? 200 : 340)) spawnDriftingPetal(false, 1.0, x, y);
    }
  }
  window.addEventListener("pointermove", (e) => handlePointerMove(e.clientX, e.clientY, e.pointerType), { passive: true });
  canvas.addEventListener("pointerleave", () => { pointer.active = false; hoveredFlower = null; hoveredNote = null; canvas.classList.remove("hover-flower", "hover-note"); });

  canvas.addEventListener("pointerdown", (e) => {
    if (!started) return;
    symphony.unlock();
    handlePointerMove(e.clientX, e.clientY, e.pointerType);

    // Check clickable floating wish note lanterns first (match Layer 4 parallax)
    const noteShiftX = parallaxX * 1.1;
    const noteShiftY = parallaxY * 0.56;
    for (let i = wishNotes.length - 1; i >= 0; i--) {
      const nt = wishNotes[i];
      if (Math.hypot(e.clientX - (nt.x + noteShiftX), e.clientY - (nt.y + noteShiftY)) < nt.size * 2.2) {
        spawnMagicBurst(nt.x + noteShiftX, nt.y + noteShiftY, 18, 22);
        symphony.playFlowerWishChime();
        const labelEl = flowerWishPopup.querySelector(".fw-label");
        if (labelEl) labelEl.textContent = nt.user ? "🏮 Your Floating Wish" : "🏮 Floating Wish Note";
        flowerWishText.textContent = `“${nt.text}”`;
        flowerWishPopup.classList.remove("hidden");
        flowerWishPopup.style.animation = "none";
        void flowerWishPopup.offsetWidth;
        flowerWishPopup.style.animation = "";
        clearTimeout(flowerWishTimer);
        flowerWishTimer = setTimeout(() => flowerWishPopup.classList.add("hidden"), 7200);
        return;
      }
    }

    const hitF = findNearestFlower(e.clientX, e.clientY, e.pointerType === "touch" || isMobile ? 42 : 28);
    if (hitF) { spawnMagicBurst(hitF._cx, hitF._cy, 24, 22); symphony.playFlowerWishChime(); showFlowerWish("🌸 Blossom Wish"); return; }
    if (isInsideTreeZone(e.clientX, e.clientY)) { spawnMagicBurst(e.clientX, e.clientY, 38, 28); gustTarget = Math.min(2.8, gustTarget + 0.85); symphony.playBreezeSound(0.5); symphony.playSparkleChime(0.75); showToast("🌸 Magical sakura petals burst into the sky!"); return; }
    if (snowGlobeMode) { shakeSnowGlobe(true); return; }
    if (e.clientY > layout.horizonY + 10) { addRipple(e.clientX, e.clientY, 64); spawnMagicBurst(e.clientX, e.clientY, 10, 14); }
    else { launchFirework(e.clientX, e.clientY, true); spawnMagicBurst(e.clientX, e.clientY, 10, 14); }
    symphony.playSparkleChime(0.45);
  });

  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.code === "Space") { e.preventDefault(); triggerWindGust(1.3, 76); }
    else if (e.key.toLowerCase() === "m") syncMusicUI(symphony.toggle());
    else if (e.key.toLowerCase() === "w") { const on = symphony.toggleWind(); windLabel.textContent = on ? "Nature On" : "Nature Off"; windToggleBtn.classList.toggle("active-soft", on); }
    else if (e.key.toLowerCase() === "r") replayGrowth();
    else if (e.key.toLowerCase() === "f") launchFirework(null, null, true);
    else if (e.key.toLowerCase() === "g") toggleSnowGlobe();
  });

  let resizeTimer = null;
  function onResize(force = false) {
    const nw = window.innerWidth, nh = window.innerHeight;
    if (!force && Math.abs(nw - lastResizeW) < 8 && Math.abs(nh - lastResizeH) < 100 && nw <= 900) return;
    lastResizeW = nw; lastResizeH = nh;
    W = nw; H = nh; isMobile = W <= 900;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    selectVariant();
  }
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => onResize(false), 140); });
  window.addEventListener("orientationchange", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => onResize(true), 220); });

  async function boot() {
    buildSprites();
    try {
      const res = await fetch("scene_data.json", { cache: "no-store" });
      if (res.ok) rawSceneData = await res.json();
    } catch {}
    onResize(true);
    for (let i = 0; i < (isMobile ? 16 : 26); i++) spawnDriftingPetal(false, 0.72, Math.random() * W, Math.random() * H * 0.85);
    for (let i = 0; i < 4; i++) {
      spawnSkyLantern();
      if (skyLanterns[i]) { skyLanterns[i].y = layout.horizonY - Math.random() * layout.horizonY * 0.6; skyLanterns[i].alpha = 0.6; }
    }
    initWishFromServerAndUrl();
    updateCountdown();
    setInterval(updateCountdown, 1000);
    initScrollAndGSAP();
    document.body.classList.add("curtain-open");
    requestAnimationFrame(render);
  }
  boot();
})();
