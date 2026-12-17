(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-QHqg4A/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-QHqg4A/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var STREAK_SEMITONES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];
  var SoundManager = class {
    scene;
    bgm;
    muted = false;
    unlocked = false;
    webAudioCtx = null;
    constructor(scene) {
      this.scene = scene;
    }
    isMuted() {
      return this.muted;
    }
    setMuted(mute) {
      this.muted = mute;
      this.scene.sound.mute = mute;
      if (this.bgm) {
        if (mute && this.bgm.isPlaying) {
          this.bgm.pause();
        } else if (!mute && this.unlocked) {
          if (this.bgm.isPaused) {
            this.bgm.resume();
          } else if (!this.bgm.isPlaying) {
            this.bgm.play();
          }
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (!this.muted && this.bgm && !this.bgm.isPlaying) {
          if (this.bgm.isPaused) this.bgm.resume();
          else this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx && !this.webAudioCtx) {
          this.webAudioCtx = new AudioCtx();
        }
        if (this.webAudioCtx && this.webAudioCtx.state === "suspended") {
          void this.webAudioCtx.resume();
        }
      } catch {
      }
      try {
        if (!this.bgm && this.scene.cache.audio.exists("bgm_classroom")) {
          this.bgm = this.scene.sound.add("bgm_classroom", {
            loop: true,
            volume: 0.28
          });
        }
        this.scene.sound.mute = this.muted;
        if (!this.muted && this.bgm && !this.bgm.isPlaying) {
          this.bgm.play();
        }
      } catch {
      }
    }
    playCorrectBleep(streak) {
      if (this.muted || !this.unlocked) return;
      try {
        const ctx = this.webAudioCtx;
        if (!ctx) return;
        if (ctx.state === "suspended") void ctx.resume();
        const idx = Math.min(Math.max(0, streak - 1), STREAK_SEMITONES.length - 1);
        const semis = STREAK_SEMITONES[idx];
        const baseFreq = 523.25 * Math.pow(2, semis / 12);
        const now = ctx.currentTime;
        const notes = [
          { freq: baseFreq, start: now, dur: 0.085, gain: 0.16 },
          { freq: baseFreq * 1.498, start: now + 0.065, dur: 0.15, gain: 0.14 }
        ];
        for (const n of notes) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(n.freq, n.start);
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(3200, n.start);
          gain.gain.setValueAtTime(1e-3, n.start);
          gain.gain.linearRampToValueAtTime(n.gain, n.start + 0.01);
          gain.gain.exponentialRampToValueAtTime(1e-3, n.start + n.dur);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(n.start);
          osc.stop(n.start + n.dur + 0.01);
        }
      } catch {
      }
    }
    playSfx(key, volume = 0.55) {
      if (this.muted || !this.unlocked) return;
      try {
        if (this.scene.cache.audio.exists(key)) {
          this.scene.sound.play(key, { volume });
        }
      } catch {
      }
    }
    destroy() {
      try {
        if (this.bgm) {
          this.bgm.stop();
          this.bgm.destroy();
          this.bgm = void 0;
        }
      } catch {
      }
    }
  };

  // src/math/equations.ts
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function fmtSigned(n) {
    return n < 0 ? `(${n})` : `${n}`;
  }
  function buildNumericDistractors(answer, candidates) {
    const set = /* @__PURE__ */ new Set();
    for (const c of candidates) {
      if (c !== answer && c >= -36 && c <= 36) {
        set.add(c);
      }
      if (set.size >= 3) break;
    }
    const offsets = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5];
    let guard = 0;
    while (set.size < 3 && guard < 40) {
      guard++;
      const delta = pick(offsets);
      const alt = answer + delta;
      if (alt !== answer && alt >= -30 && alt <= 30) {
        set.add(alt);
      }
    }
    return Array.from(set).slice(0, 3).map(String);
  }
  function genAddSimple() {
    const a = randInt(-10, 10);
    let b = randInt(-10, 10);
    if (a >= 0 && b >= 0) {
      b = -randInt(2, 10);
    }
    const ans = a + b;
    const prompt = b < 0 ? `${a} + (${b}) = ?` : `${a} + ${b} = ?`;
    const distractors = buildNumericDistractors(ans, [
      -ans,
      a - b,
      Math.abs(a) + Math.abs(b),
      ans + 2,
      ans - 2
    ]);
    return {
      sol: "6.CE.2",
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: `${a} + ${fmtSigned(b)} = ${ans}`,
      difficulty: 1
    };
  }
  function genSubtractBasic() {
    let a = randInt(-9, 7);
    let b = randInt(2, 10);
    if (a >= 0 && a >= b) {
      b = a + randInt(2, 9);
    }
    const ans = a - b;
    const prompt = `${a} - ${b} = ?`;
    const distractors = buildNumericDistractors(ans, [
      -ans,
      a + b,
      b - a,
      ans + 1,
      ans - 1
    ]);
    return {
      sol: "6.CE.2",
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: `${a} - ${b} = ${ans}`,
      difficulty: 1
    };
  }
  function genSubtractNegative() {
    const a = randInt(-10, 10);
    const b = -randInt(1, 10);
    const ans = a - b;
    const prompt = `${a} - (${b}) = ?`;
    const distractors = buildNumericDistractors(ans, [
      a + b,
      // common error: subtracting instead of adding
      -ans,
      -(Math.abs(a) + Math.abs(b)),
      ans - 2
    ]);
    return {
      sol: "6.CE.2",
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: `${a} - (${b}) = ${a} + ${Math.abs(b)} = ${ans}`,
      difficulty: 2
    };
  }
  function genMultiplyIntegers() {
    const a = randInt(-7, 7) || -3;
    let b = randInt(-6, 6) || -4;
    if (a > 0 && b > 0) b = -b;
    const ans = a * b;
    const prompt = `${fmtSigned(a)} \xD7 ${fmtSigned(b)} = ?`;
    const distractors = buildNumericDistractors(ans, [
      -ans,
      a + b,
      ans + Math.abs(a),
      ans - Math.abs(b)
    ]);
    const rule = a < 0 && b < 0 ? "negative \xD7 negative = positive" : "different signs = negative";
    return {
      sol: "6.CE.2",
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: `${rule} \u2192 ${ans}`,
      difficulty: 2
    };
  }
  function genDivideIntegers() {
    const divisor = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
    let quotient = randInt(-6, 6);
    if (quotient === 0) quotient = -3;
    if (divisor > 0 && quotient > 0) quotient = -quotient;
    const dividend = divisor * quotient;
    const prompt = `${dividend} \xF7 ${fmtSigned(divisor)} = ?`;
    const distractors = buildNumericDistractors(quotient, [
      -quotient,
      quotient + 1,
      quotient - 1,
      dividend - divisor
    ]);
    return {
      sol: "6.CE.2",
      prompt,
      answer: String(quotient),
      numericValue: quotient,
      distractors,
      hint: `${dividend} \xF7 ${fmtSigned(divisor)} = ${quotient}`,
      difficulty: 2
    };
  }
  function genAbsoluteValueExpr() {
    const variant = randInt(0, 2);
    if (variant === 0) {
      const a2 = randInt(2, 9);
      const b2 = a2 + randInt(2, 7);
      const inside = a2 - b2;
      const ans2 = -Math.abs(inside);
      const prompt2 = `-|${a2} - ${b2}| = ?`;
      const distractors2 = buildNumericDistractors(ans2, [
        Math.abs(inside),
        // forgot outer negative
        a2 + b2,
        -(a2 + b2),
        ans2 - 1
      ]);
      return {
        sol: "6.CE.2",
        prompt: prompt2,
        answer: String(ans2),
        numericValue: ans2,
        distractors: distractors2,
        hint: `|${inside}| = ${Math.abs(inside)}, then negate \u2192 ${ans2}`,
        difficulty: 3
      };
    }
    if (variant === 1) {
      const a2 = -randInt(3, 10);
      const b2 = randInt(1, 12);
      const inside = a2 + b2;
      const ans2 = Math.abs(inside);
      const prompt2 = `|${a2} + ${b2}| = ?`;
      const distractors2 = buildNumericDistractors(ans2, [
        -ans2,
        Math.abs(a2) + Math.abs(b2),
        Math.abs(a2) - b2,
        ans2 + 2
      ]);
      return {
        sol: "6.CE.2",
        prompt: prompt2,
        answer: String(ans2),
        numericValue: ans2,
        distractors: distractors2,
        hint: `|${a2} + ${b2}| = |${inside}| = ${ans2}`,
        difficulty: 3
      };
    }
    const a = -randInt(3, 10);
    const b = randInt(4, 12);
    const ans = Math.abs(a) - b;
    const prompt = `|${a}| - ${b} = ?`;
    const distractors = buildNumericDistractors(ans, [
      a - b,
      Math.abs(a) + b,
      -ans,
      ans + 2
    ]);
    return {
      sol: "6.CE.2",
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: `|${a}| = ${Math.abs(a)}, then ${Math.abs(a)} - ${b} = ${ans}`,
      difficulty: 3
    };
  }
  function genWordProblem() {
    const templates = [
      () => {
        const start = -randInt(3, 12);
        const rise = randInt(5, 16);
        const ans = start + rise;
        return {
          sol: "6.CE.2",
          prompt: `Temp ${start}\xB0F rises ${rise}\xB0F. Now?`,
          answer: String(ans),
          numericValue: ans,
          distractors: buildNumericDistractors(ans, [
            start - rise,
            -ans,
            rise - Math.abs(start) + 2
          ]),
          hint: `${start} + ${rise} = ${ans}\xB0F`,
          difficulty: 3
        };
      },
      () => {
        const depth = -randInt(6, 15);
        const dive = randInt(3, 9);
        const ans = depth - dive;
        return {
          sol: "6.CE.2",
          prompt: `Diver at ${depth}m dives ${dive}m deeper?`,
          answer: String(ans),
          numericValue: ans,
          distractors: buildNumericDistractors(ans, [
            depth + dive,
            -ans,
            dive - Math.abs(depth)
          ]),
          hint: `${depth} - ${dive} = ${ans}m`,
          difficulty: 3
        };
      },
      () => {
        const start = randInt(4, 10);
        const drop = randInt(8, 16);
        const ans = start - drop;
        return {
          sol: "6.CE.2",
          prompt: `Elevation ${start}m drops ${drop}m. Now?`,
          answer: String(ans),
          numericValue: ans,
          distractors: buildNumericDistractors(ans, [
            -ans,
            start + drop,
            ans - 2
          ]),
          hint: `${start} - ${drop} = ${ans}m`,
          difficulty: 3
        };
      },
      () => {
        const owe = -randInt(5, 12);
        const earn = randInt(10, 20);
        const spend = randInt(2, 6);
        const ans = owe + earn - spend;
        return {
          sol: "6.CE.2",
          prompt: `Start $${owe}, earn $${earn}, spend $${spend}?`,
          answer: String(ans),
          numericValue: ans,
          distractors: buildNumericDistractors(ans, [
            owe + earn + spend,
            -ans,
            earn - spend
          ]),
          hint: `${owe} + ${earn} - ${spend} = ${ans}`,
          difficulty: 3
        };
      }
    ];
    return pick(templates)();
  }
  function genAbsoluteDistance() {
    const n = -randInt(3, 18);
    const ans = Math.abs(n);
    const useWord = Math.random() < 0.55;
    const prompt = useWord ? `Distance of ${n} from 0?` : `|${n}| = ?`;
    const distractors = buildNumericDistractors(ans, [n, ans - 1, ans + 1, 0]);
    return {
      sol: "6.NS.2",
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: `Absolute value is distance from 0: |${n}| = ${ans}`,
      difficulty: 1
    };
  }
  function genCompareIntegers() {
    const findGreatest = Math.random() < 0.5;
    const pool = /* @__PURE__ */ new Set();
    while (pool.size < 4) {
      pool.add(randInt(-16, 4));
    }
    const nums = Array.from(pool);
    const ans = findGreatest ? Math.max(...nums) : Math.min(...nums);
    const distractors = nums.filter((x) => x !== ans).map(String);
    const prompt = findGreatest ? `Eat the GREATEST integer!` : `Eat the LEAST integer!`;
    return {
      sol: "6.NS.2",
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: findGreatest ? `${ans} is farthest right on the number line` : `${ans} is farthest left on the number line`,
      difficulty: 2
    };
  }
  function genQuadrantQuestion() {
    const quadrants = [
      { q: "I", sx: 1, sy: 1, desc: "(+, +) \u2192 Quadrant I" },
      { q: "II", sx: -1, sy: 1, desc: "(-, +) \u2192 Quadrant II" },
      { q: "III", sx: -1, sy: -1, desc: "(-, -) \u2192 Quadrant III" },
      { q: "IV", sx: 1, sy: -1, desc: "(+, -) \u2192 Quadrant IV" }
    ];
    const chosen = pick(quadrants);
    const x = chosen.sx * randInt(1, 8);
    const y = chosen.sy * randInt(1, 6);
    const distractors = quadrants.filter((item) => item.q !== chosen.q).map((item) => item.q);
    return {
      sol: "6.MG.3",
      prompt: `Which quadrant is (${x}, ${y}) in?`,
      answer: chosen.q,
      numericValue: null,
      distractors,
      hint: `(${x}, ${y}) has signs ${chosen.desc}`,
      difficulty: 2
    };
  }
  function genCoordinateValueQuestion() {
    const askX = Math.random() < 0.5;
    const x = randInt(-8, 8) || -3;
    let y = randInt(-6, 6) || 4;
    if (x === y) y = -y || 2;
    const ans = askX ? x : y;
    const other = askX ? y : x;
    const prompt = askX ? `x-coordinate of (${x}, ${y})?` : `y-coordinate of (${x}, ${y})?`;
    const distractors = buildNumericDistractors(ans, [other, -ans, -other]);
    return {
      sol: "6.MG.3",
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: `In (x, y), ${askX ? `x = ${x}` : `y = ${y}`}`,
      difficulty: 2
    };
  }
  function getDifficultyLevel(equationsSolved) {
    if (equationsSolved < 3) return 1;
    if (equationsSolved < 7) return 2;
    return 3;
  }
  function generateProblem(equationsSolved, lastSol) {
    const level = getDifficultyLevel(equationsSolved);
    if (level === 1) {
      const pool2 = [
        genAddSimple,
        genAddSimple,
        genSubtractBasic,
        genSubtractBasic,
        genAbsoluteDistance
      ];
      return pick(pool2)();
    }
    if (level === 2) {
      const pool2 = [
        genSubtractNegative,
        genSubtractNegative,
        genMultiplyIntegers,
        genDivideIntegers,
        genCompareIntegers,
        genQuadrantQuestion,
        genCoordinateValueQuestion
      ];
      let prob2 = pick(pool2)();
      if (lastSol && prob2.sol === lastSol && Math.random() < 0.4) {
        prob2 = pick(pool2)();
      }
      return prob2;
    }
    const pool = [
      genSubtractNegative,
      genMultiplyIntegers,
      genDivideIntegers,
      genAbsoluteValueExpr,
      genAbsoluteValueExpr,
      genWordProblem,
      genAbsoluteDistance,
      genCompareIntegers,
      genQuadrantQuestion,
      genCoordinateValueQuestion
    ];
    let prob = pick(pool)();
    if (lastSol && prob.sol === lastSol && Math.random() < 0.45) {
      prob = pick(pool)();
    }
    return prob;
  }

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  function getLocalStorageSafe() {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const k = "__pf_probe__";
        window.localStorage.setItem(k, "1");
        window.localStorage.removeItem(k);
        return window.localStorage;
      }
    } catch {
    }
    return null;
  }
  async function storageGet(key, defaultValue) {
    const pf = window.pillowfort?.storage;
    if (pf) {
      try {
        const res = await Promise.race([
          pf.get(key, defaultValue),
          new Promise((resolve) => setTimeout(() => resolve(defaultValue), 600))
        ]);
        return res === null || res === void 0 ? defaultValue : res;
      } catch {
        return defaultValue;
      }
    }
    const ls = getLocalStorageSafe();
    if (ls) {
      try {
        const raw = ls.getItem(`integer_slither_${key}`);
        if (raw !== null) return JSON.parse(raw);
      } catch {
      }
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : defaultValue;
  }
  async function storageSet(key, value) {
    memoryFallback.set(key, value);
    const pf = window.pillowfort?.storage;
    if (pf) {
      try {
        await pf.set(key, value);
        return;
      } catch {
      }
    }
    const ls = getLocalStorageSafe();
    if (ls) {
      try {
        ls.setItem(`integer_slither_${key}`, JSON.stringify(value));
      } catch {
      }
    }
  }
  function registerAutoSave(getter) {
    const pf = window.pillowfort?.storage;
    if (pf?.onAutoSave) {
      try {
        return pf.onAutoSave(() => getter(), { intervalMs: 1e4 });
      } catch {
        return () => {
        };
      }
    }
    return () => {
    };
  }
  function setTouchGamepad(active) {
    try {
      if (active) {
        window.pillowfort?.gamepad?.setControls({ dpad: "arrows" });
      } else {
        window.pillowfort?.gamepad?.setControls(null);
      }
    } catch {
    }
  }

  // src/scenes/GameScene.ts
  var GRID_COLS = 19;
  var GRID_ROWS = 13;
  var ORIGIN_COL = 9;
  var ORIGIN_ROW = 6;
  var MAX_LIVES = 3;
  var MIN_SNAKE_LEN = 2;
  var DIR_DELTAS = {
    right: { dc: 1, dr: 0, angle: 0 },
    down: { dc: 0, dr: 1, angle: Math.PI / 2 },
    left: { dc: -1, dr: 0, angle: Math.PI },
    up: { dc: 0, dr: -1, angle: -Math.PI / 2 }
  };
  var OPPOSITE_DIR = {
    up: "down",
    down: "up",
    left: "right",
    right: "left"
  };
  var GameScene = class extends import_phaser.default.Scene {
    soundMgr;
    layout;
    // Game state
    screen = "title";
    paused = false;
    score = 0;
    highScore = 0;
    lives = MAX_LIVES;
    streak = 0;
    bestStreak = 0;
    equationsSolved = 0;
    level = 1;
    gameOverReason = "";
    currentProblem;
    // Snake state
    snake = [];
    prevSnake = [];
    direction = "right";
    dirQueue = [];
    pendingGrowth = 0;
    stepAccum = 0;
    hurtFlashTimer = 0;
    invulnTimer = 0;
    // Demo snake for live title background
    demoPath = [];
    demoStepAccum = 0;
    // Entities
    snakeHeadSprite;
    snakeBodySprites = [];
    tokens = [];
    hazards = [];
    nextEntityId = 1;
    // Background & coordinate plane layers
    roomBg;
    frameGfx;
    chalkboardTile;
    axisGfx;
    axisLabels = [];
    // HUD objects
    hudContainer;
    hudBgGfx;
    scoreText;
    bestText;
    streakBadge;
    solBadgeText;
    equationText;
    heartIcons = [];
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    // Toast feedback
    toastContainer;
    toastBg;
    toastText;
    toastTimer = 0;
    // Overlays
    titleOverlay;
    gameOverOverlay;
    // Input & swipe
    swipeStart = null;
    lastGamepadDir = null;
    unsubscribeAutoSave;
    // Particles
    activePopups = [];
    constructor() {
      super({ key: "GameScene" });
    }
    preload() {
      this.load.image("classroom_bg", "assets/backgrounds/classroom_bg.png");
      this.load.image("chalkboard_tile", "assets/backgrounds/chalkboard_tile.png");
      this.load.image("snake_head", "assets/sprites/snake_head.png");
      this.load.image("snake_body", "assets/sprites/snake_body.png");
      this.load.image("token_positive", "assets/sprites/token_positive.png");
      this.load.image("token_negative", "assets/sprites/token_negative.png");
      this.load.image("token_zero", "assets/sprites/token_zero.png");
      this.load.image("hazard_minus", "assets/sprites/hazard_minus.png");
      this.load.image("heart_icon", "assets/sprites/heart_icon.png");
      this.load.image("star_particle", "assets/sprites/star_particle.png");
      this.load.audio("bgm_classroom", "assets/audio/bgm_classroom.mp3");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.audio("sfx_wrong", "assets/audio/sfx_wrong.wav");
      this.load.audio("sfx_hazard", "assets/audio/sfx_hazard.wav");
      this.load.audio("sfx_gameover", "assets/audio/sfx_gameover.wav");
      this.load.audio("sfx_turn", "assets/audio/sfx_turn.wav");
    }
    create() {
      this.screen = "title";
      this.paused = false;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.streak = 0;
      this.bestStreak = 0;
      this.equationsSolved = 0;
      this.level = 1;
      this.gameOverReason = "";
      this.dirQueue = [];
      this.pendingGrowth = 0;
      this.stepAccum = 0;
      this.hurtFlashTimer = 0;
      this.invulnTimer = 0;
      this.toastTimer = 0;
      this.tokens = [];
      this.hazards = [];
      this.snakeHeadSprite = void 0;
      this.snakeBodySprites = [];
      this.activePopups = [];
      this.axisLabels = [];
      this.heartIcons = [];
      this.titleOverlay = void 0;
      this.gameOverOverlay = void 0;
      this.soundMgr = new SoundManager(this);
      this.currentProblem = generateProblem(0);
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.createBoardLayers();
      this.createHud();
      this.createToast();
      this.initDemoSnake();
      this.createTitleOverlay();
      this.bindInputs();
      this.scale.on("resize", this.onResize, this);
      void this.hydrateStorage();
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        high_score: Math.max(this.highScore, this.score),
        muted: this.soundMgr.isMuted()
      }));
      this.registerWindowHandle();
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResize, this);
        this.unsubscribeAutoSave?.();
        setTouchGamepad(false);
        this.soundMgr.destroy();
      });
    }
    async hydrateStorage() {
      const savedHigh = await storageGet("high_score", 0);
      if (Number.isFinite(savedHigh) && savedHigh > this.highScore) {
        this.highScore = savedHigh;
        this.refreshHud();
      }
      const savedMuted = await storageGet("muted", false);
      if (typeof savedMuted === "boolean") {
        this.soundMgr.setMuted(savedMuted);
        this.refreshMuteButton();
      }
    }
    computeLayout(width, height) {
      const hudHeight = Math.max(70, Math.min(92, Math.round(height * 0.135)));
      const padX = Math.max(12, Math.round(width * 0.02));
      const padTop = 10;
      const padBottom = Math.max(12, Math.round(height * 0.02));
      const availW = Math.max(200, width - padX * 2);
      const availH = Math.max(160, height - hudHeight - padTop - padBottom);
      const cellSize = Math.max(
        14,
        Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS))
      );
      const boardW = cellSize * GRID_COLS;
      const boardH = cellSize * GRID_ROWS;
      const boardX = Math.floor((width - boardW) / 2);
      const boardY = Math.floor(hudHeight + padTop + (availH - boardH) / 2);
      return { width, height, hudHeight, cellSize, boardX, boardY, boardW, boardH };
    }
    cellToWorld(col, row) {
      return {
        x: this.layout.boardX + (col + 0.5) * this.layout.cellSize,
        y: this.layout.boardY + (row + 0.5) * this.layout.cellSize
      };
    }
    // -------------------------------------------------------------------------
    // Board & 4-Quadrant Coordinate Plane (SOL 6.MG.3)
    // -------------------------------------------------------------------------
    createBoardLayers() {
      const { width, height, boardX, boardY, boardW, boardH } = this.layout;
      this.roomBg = this.add.image(width / 2, height / 2, "classroom_bg").setDepth(0).setAlpha(0.32);
      this.fitCoverImage(this.roomBg, width, height);
      this.frameGfx = this.add.graphics().setDepth(1);
      this.chalkboardTile = this.add.tileSprite(boardX, boardY, boardW, boardH, "chalkboard_tile").setOrigin(0, 0).setDepth(2);
      this.axisGfx = this.add.graphics().setDepth(3);
      this.redrawBoardFrameAndAxes();
    }
    fitCoverImage(img, targetW, targetH) {
      const scale = Math.max(targetW / img.width, targetH / img.height);
      img.setPosition(targetW / 2, targetH / 2).setScale(scale);
    }
    redrawBoardFrameAndAxes() {
      const { boardX, boardY, boardW, boardH, cellSize } = this.layout;
      for (const lbl of this.axisLabels) lbl.destroy();
      this.axisLabels = [];
      if (this.chalkboardTile) {
        this.chalkboardTile.setPosition(boardX, boardY).setSize(boardW, boardH).setTileScale(cellSize / 128, cellSize / 128);
      }
      if (this.frameGfx) {
        this.frameGfx.clear();
        const border = Math.max(8, Math.round(cellSize * 0.28));
        this.frameGfx.fillStyle(727571, 0.55);
        this.frameGfx.fillRoundedRect(
          boardX - border + 4,
          boardY - border + 5,
          boardW + border * 2,
          boardH + border * 2,
          14
        );
        this.frameGfx.fillStyle(9262890, 1);
        this.frameGfx.fillRoundedRect(
          boardX - border,
          boardY - border,
          boardW + border * 2,
          boardH + border * 2,
          12
        );
        this.frameGfx.lineStyle(2, 13208139, 0.85);
        this.frameGfx.strokeRoundedRect(
          boardX - border + 2,
          boardY - border + 2,
          boardW + border * 2 - 4,
          boardH + border * 2 - 4,
          10
        );
        this.frameGfx.lineStyle(2, 3875344, 0.9);
        this.frameGfx.strokeRect(boardX - 1, boardY - 1, boardW + 2, boardH + 2);
      }
      if (this.axisGfx) {
        this.axisGfx.clear();
        this.axisGfx.lineStyle(1, 16777215, 0.08);
        for (let c = 1; c < GRID_COLS; c++) {
          const x = boardX + c * cellSize;
          this.axisGfx.beginPath();
          this.axisGfx.moveTo(x, boardY);
          this.axisGfx.lineTo(x, boardY + boardH);
          this.axisGfx.strokePath();
        }
        for (let r = 1; r < GRID_ROWS; r++) {
          const y = boardY + r * cellSize;
          this.axisGfx.beginPath();
          this.axisGfx.moveTo(boardX, y);
          this.axisGfx.lineTo(boardX + boardW, y);
          this.axisGfx.strokePath();
        }
        const originPos = this.cellToWorld(ORIGIN_COL, ORIGIN_ROW);
        this.axisGfx.lineStyle(2, 15923176, 0.42);
        this.axisGfx.beginPath();
        this.axisGfx.moveTo(boardX + 6, originPos.y);
        this.axisGfx.lineTo(boardX + boardW - 6, originPos.y);
        this.axisGfx.strokePath();
        this.axisGfx.beginPath();
        this.axisGfx.moveTo(originPos.x, boardY + 6);
        this.axisGfx.lineTo(originPos.x, boardY + boardH - 6);
        this.axisGfx.strokePath();
        const arrow = Math.max(5, Math.round(cellSize * 0.16));
        this.axisGfx.fillStyle(15923176, 0.55);
        this.axisGfx.fillTriangle(
          boardX + boardW - 3,
          originPos.y,
          boardX + boardW - 3 - arrow,
          originPos.y - arrow * 0.65,
          boardX + boardW - 3 - arrow,
          originPos.y + arrow * 0.65
        );
        this.axisGfx.fillTriangle(
          boardX + 3,
          originPos.y,
          boardX + 3 + arrow,
          originPos.y - arrow * 0.65,
          boardX + 3 + arrow,
          originPos.y + arrow * 0.65
        );
        this.axisGfx.fillTriangle(
          originPos.x,
          boardY + 3,
          originPos.x - arrow * 0.65,
          boardY + 3 + arrow,
          originPos.x + arrow * 0.65,
          boardY + 3 + arrow
        );
        this.axisGfx.fillTriangle(
          originPos.x,
          boardY + boardH - 3,
          originPos.x - arrow * 0.65,
          boardY + boardH - 3 - arrow,
          originPos.x + arrow * 0.65,
          boardY + boardH - 3 - arrow
        );
        this.axisGfx.fillStyle(16769126, 0.65);
        this.axisGfx.fillCircle(originPos.x, originPos.y, Math.max(3, cellSize * 0.1));
        const quadFontSize = Math.max(18, Math.round(cellSize * 0.85));
        const quadStyle = {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: `${quadFontSize}px`,
          color: "#e8f5e9"
        };
        const quadDefs = [
          { label: "I", col: ORIGIN_COL + 5, row: ORIGIN_ROW - 3.5 },
          { label: "II", col: ORIGIN_COL - 5, row: ORIGIN_ROW - 3.5 },
          { label: "III", col: ORIGIN_COL - 5, row: ORIGIN_ROW + 3.5 },
          { label: "IV", col: ORIGIN_COL + 5, row: ORIGIN_ROW + 3.5 }
        ];
        for (const q of quadDefs) {
          const pos = this.cellToWorld(q.col, q.row);
          const t = this.add.text(pos.x, pos.y, q.label, quadStyle).setOrigin(0.5).setAlpha(0.14).setDepth(3);
          this.axisLabels.push(t);
        }
        const tickSize = Math.max(10, Math.round(cellSize * 0.27));
        const tickStyle = {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: `${tickSize}px`,
          color: "#e3f2e6"
        };
        const xLbl = this.add.text(boardX + boardW - 10, originPos.y - tickSize * 0.9, "x", {
          ...tickStyle,
          fontStyle: "bold"
        }).setOrigin(1, 0.5).setAlpha(0.62).setDepth(3);
        const yLbl = this.add.text(originPos.x + tickSize * 0.8, boardY + 10, "y", {
          ...tickStyle,
          fontStyle: "bold"
        }).setOrigin(0, 0).setAlpha(0.62).setDepth(3);
        this.axisLabels.push(xLbl, yLbl);
        if (cellSize >= 24) {
          for (let dx = -8; dx <= 8; dx += 2) {
            if (dx === 0) continue;
            const p = this.cellToWorld(ORIGIN_COL + dx, ORIGIN_ROW);
            const t = this.add.text(p.x, p.y + cellSize * 0.34, String(dx), tickStyle).setOrigin(0.5, 0).setAlpha(0.36).setDepth(3);
            this.axisLabels.push(t);
          }
          for (let dy = -4; dy <= 4; dy += 2) {
            if (dy === 0) continue;
            const p = this.cellToWorld(ORIGIN_COL, ORIGIN_ROW - dy);
            const t = this.add.text(p.x + cellSize * 0.32, p.y, String(dy), tickStyle).setOrigin(0, 0.5).setAlpha(0.36).setDepth(3);
            this.axisLabels.push(t);
          }
        }
      }
    }
    // -------------------------------------------------------------------------
    // Top Chalkboard HUD (non-overlapping 3-track layout)
    // -------------------------------------------------------------------------
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.hudBgGfx = this.add.graphics();
      this.hudContainer.add(this.hudBgGfx);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: "#ffe066",
        stroke: "#10241b",
        strokeThickness: 4
      });
      this.bestText = this.add.text(0, 0, "BEST 0", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#c8e6d0"
      });
      this.streakBadge = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#ffae42",
        stroke: "#10241b",
        strokeThickness: 3
      }).setVisible(false);
      this.solBadgeText = this.add.text(0, 0, "VA SOL 6.CE.2", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#a8e6cf",
        backgroundColor: "#163829",
        padding: { x: 8, y: 2 }
      }).setOrigin(0.5, 0.5);
      this.equationText = this.add.text(0, 0, "-4 + 7 = ?", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: "#ffffff",
        stroke: "#0d2218",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5);
      this.hudContainer.add([
        this.scoreText,
        this.bestText,
        this.streakBadge,
        this.solBadgeText,
        this.equationText
      ]);
      this.heartIcons = [];
      for (let i = 0; i < MAX_LIVES; i++) {
        const h = this.add.image(0, 0, "heart_icon").setOrigin(0.5);
        this.heartIcons.push(h);
        this.hudContainer.add(h);
      }
      this.muteBtnContainer = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
      this.muteBtnContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-38, -18, 76, 36),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.muteBtnContainer.input.cursor = "pointer";
      this.muteBtnContainer.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        this.soundMgr.unlockAndStartBgm();
        const nowMuted = this.soundMgr.toggleMute();
        void storageSet("muted", nowMuted);
        if (!nowMuted) this.soundMgr.playSfx("sfx_click", 0.45);
        this.refreshMuteButton();
      });
      this.hudContainer.add(this.muteBtnContainer);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.layoutHud();
      this.refreshHud();
      this.refreshMuteButton();
    }
    layoutHud() {
      const { width, hudHeight } = this.layout;
      const compact = width < 760;
      const safeX = compact ? 12 : 20;
      if (this.hudBgGfx) {
        this.hudBgGfx.clear();
        this.hudBgGfx.fillStyle(1456169, 0.96);
        this.hudBgGfx.fillRect(0, 0, width, hudHeight);
        this.hudBgGfx.fillStyle(9262890, 1);
        this.hudBgGfx.fillRect(0, hudHeight - 5, width, 5);
        this.hudBgGfx.fillStyle(13208139, 0.9);
        this.hudBgGfx.fillRect(0, hudHeight - 5, width, 2);
        const eqBoxW = Math.min(compact ? width * 0.48 : 520, width * 0.52);
        const eqBoxH = hudHeight - 16;
        const eqBoxX = (width - eqBoxW) / 2;
        const eqBoxY = 6;
        this.hudBgGfx.fillStyle(2050871, 1);
        this.hudBgGfx.fillRoundedRect(eqBoxX, eqBoxY, eqBoxW, eqBoxH, 10);
        this.hudBgGfx.lineStyle(2, 9425832, 0.5);
        this.hudBgGfx.strokeRoundedRect(eqBoxX, eqBoxY, eqBoxW, eqBoxH, 10);
      }
      const scoreFont = compact ? 18 : 24;
      const subFont = compact ? 12 : 14;
      this.scoreText?.setFontSize(`${scoreFont}px`).setPosition(safeX, Math.round(hudHeight * 0.14));
      this.bestText?.setFontSize(`${subFont}px`).setPosition(safeX, Math.round(hudHeight * 0.56));
      this.streakBadge?.setFontSize(`${compact ? 12 : 15}px`).setPosition(
        safeX + (compact ? 68 : 84),
        Math.round(hudHeight * 0.55)
      );
      const shortHud = hudHeight < 84;
      this.solBadgeText?.setFontSize(`${shortHud || compact ? 10 : 12}px`).setPosition(width / 2, shortHud ? 13 : 16);
      this.equationText?.setPosition(
        width / 2,
        Math.round(hudHeight * (shortHud ? 0.62 : 0.58))
      );
      this.fitEquationText();
      const muteW = compact ? 62 : 76;
      const muteH = compact ? 30 : 34;
      const muteX = width - safeX - muteW / 2;
      const muteY = Math.round((hudHeight - 5) / 2);
      if (this.muteBtnContainer && this.muteBtnBg && this.muteBtnText) {
        this.muteBtnContainer.setPosition(muteX, muteY);
        this.muteBtnText.setFontSize(`${compact ? 12 : 14}px`);
        this.muteBtnContainer.input?.hitArea?.setTo?.(
          -muteW / 2,
          -muteH / 2,
          muteW,
          muteH
        );
        this.refreshMuteButton();
      }
      const heartSize = compact ? 22 : 28;
      const heartGap = compact ? 25 : 33;
      const heartsRightEdge = muteX - muteW / 2 - (compact ? 14 : 20);
      for (let i = 0; i < this.heartIcons.length; i++) {
        const hx = heartsRightEdge - (MAX_LIVES - 1 - i) * heartGap - heartSize / 2;
        this.heartIcons[i].setPosition(hx, muteY).setDisplaySize(heartSize, heartSize);
      }
    }
    fitEquationText() {
      if (!this.equationText) return;
      const { width, hudHeight } = this.layout;
      const compact = width < 760;
      const shortHud = hudHeight < 84;
      const maxBoxW = Math.min(compact ? width * 0.45 : 492, width * 0.49);
      const maxEqH = shortHud ? 28 : 42;
      let size = shortHud ? 22 : compact ? 24 : 34;
      this.equationText.setFontSize(`${size}px`);
      while ((this.equationText.width > maxBoxW || this.equationText.height > maxEqH) && size > 13) {
        size -= 2;
        this.equationText.setFontSize(`${size}px`);
      }
    }
    refreshMuteButton() {
      if (!this.muteBtnBg || !this.muteBtnText) return;
      const compact = this.layout.width < 760;
      const w = compact ? 62 : 76;
      const h = compact ? 30 : 34;
      const muted = this.soundMgr.isMuted();
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(muted ? 7027258 : 2980431, 1);
      this.muteBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      this.muteBtnBg.lineStyle(2, muted ? 14716558 : 10216888, 0.9);
      this.muteBtnBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      this.muteBtnText.setText(muted ? "MUTED" : "SOUND");
    }
    refreshHud() {
      this.scoreText?.setText(`SCORE ${this.score}`);
      this.bestText?.setText(`BEST ${Math.max(this.highScore, this.score)}`);
      if (this.streak >= 2) {
        this.streakBadge?.setText(`STREAK \xD7${this.streak}`).setVisible(true);
      } else {
        this.streakBadge?.setVisible(false);
      }
      if (this.currentProblem) {
        this.solBadgeText?.setText(
          this.screen === "title" ? "VIRGINIA GRADE 6 MATH SOLs" : `VA SOL ${this.currentProblem.sol}  \u2022  LVL ${this.level}`
        );
        this.equationText?.setText(
          this.screen === "title" ? "READY TO SOLVE?" : this.currentProblem.prompt
        );
        this.fitEquationText();
      }
      for (let i = 0; i < this.heartIcons.length; i++) {
        const alive = i < this.lives;
        this.heartIcons[i].setAlpha(alive ? 1 : 0.22);
      }
    }
    // -------------------------------------------------------------------------
    // Toast Educational Hint Banner
    // -------------------------------------------------------------------------
    createToast() {
      this.toastContainer = this.add.container(0, 0).setDepth(35).setVisible(false);
      this.toastBg = this.add.graphics();
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#fff8e1"
      }).setOrigin(0.5);
      this.toastContainer.add([this.toastBg, this.toastText]);
      this.toastContainer.setScrollFactor(0, 0, true);
    }
    showToast(message, colorHex = 12992319, duration = 2.6) {
      if (!this.toastContainer || !this.toastBg || !this.toastText) return;
      const compact = this.layout.width < 700;
      this.toastText.setFontSize(compact ? "13px" : "16px").setText(message);
      const padX = 18;
      const padY = 8;
      const w = Math.min(this.layout.width - 28, this.toastText.width + padX * 2);
      const h = this.toastText.height + padY * 2;
      this.toastBg.clear();
      this.toastBg.fillStyle(colorHex, 0.94);
      this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.toastBg.lineStyle(2, 16777215, 0.75);
      this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.toastContainer.setPosition(this.layout.width / 2, this.layout.boardY + h / 2 + 8).setAlpha(1).setVisible(true);
      this.toastTimer = duration;
    }
    // -------------------------------------------------------------------------
    // Title & Game Over Overlays (In-Canvas Chalkboard Aesthetic)
    // -------------------------------------------------------------------------
    createTitleOverlay() {
      this.destroyTitleOverlay();
      const { width, height, hudHeight } = this.layout;
      const cx = width / 2;
      const cy = hudHeight + (height - hudHeight) / 2;
      const compact = width < 720 || height < 480;
      const cardW = Math.min(width - 32, compact ? 440 : 580);
      const cardH = Math.min(height - hudHeight - 28, compact ? 250 : 300);
      const container = this.add.container(cx, cy).setDepth(40);
      const bg = this.add.graphics();
      bg.fillStyle(794391, 0.42);
      bg.fillRect(-cx, -cy, width, height);
      bg.fillStyle(9262890, 1);
      bg.fillRoundedRect(-cardW / 2 - 8, -cardH / 2 - 8, cardW + 16, cardH + 16, 18);
      bg.fillStyle(1787186, 0.98);
      bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
      bg.lineStyle(2, 10281912, 0.55);
      bg.strokeRoundedRect(-cardW / 2 + 4, -cardH / 2 + 4, cardW - 8, cardH - 8, 10);
      const titleTxt = this.add.text(0, -cardH * 0.28, "INTEGER SLITHER", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "38px" : "52px",
        color: "#ffe066",
        stroke: "#0e241a",
        strokeThickness: 7
      }).setOrigin(0.5);
      const solTxt = this.add.text(0, -cardH * 0.08, "Grade 6 Math  \u2022  VA SOLs 6.CE.2 \u2022 6.NS.2 \u2022 6.MG.3", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#a8e6cf"
      }).setOrigin(0.5);
      const instrTxt = this.add.text(
        0,
        cardH * 0.08,
        "Eat the integer that solves the equation! Avoid drifting '-' hazards.",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "14px" : "17px",
          color: "#ffffff",
          align: "center",
          wordWrap: { width: cardW - 44 }
        }
      ).setOrigin(0.5);
      const btnW = compact ? 180 : 210;
      const btnH = compact ? 48 : 56;
      const btnY = cardH * 0.3;
      const playBtn = this.createChalkButton(0, btnY, btnW, btnH, "PLAY", 3066993, () => {
        this.startGame();
      });
      container.add([bg, titleTxt, solTxt, instrTxt, playBtn]);
      container.setScrollFactor(0, 0, true);
      this.titleOverlay = container;
    }
    destroyTitleOverlay() {
      if (this.titleOverlay) {
        this.titleOverlay.destroy(true);
        this.titleOverlay = void 0;
      }
    }
    createGameOverOverlay() {
      this.destroyGameOverOverlay();
      const { width, height, hudHeight } = this.layout;
      const cx = width / 2;
      const cy = hudHeight + (height - hudHeight) / 2;
      const compact = width < 720 || height < 480;
      const cardW = Math.min(width - 32, compact ? 420 : 500);
      const cardH = Math.min(height - hudHeight - 28, compact ? 270 : 320);
      const container = this.add.container(cx, cy).setDepth(45);
      const bg = this.add.graphics();
      bg.fillStyle(727571, 0.55);
      bg.fillRect(-cx, -cy, width, height);
      bg.fillStyle(9262890, 1);
      bg.fillRoundedRect(-cardW / 2 - 8, -cardH / 2 - 8, cardW + 16, cardH + 16, 18);
      bg.fillStyle(1787186, 0.98);
      bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
      bg.lineStyle(2, 16769126, 0.65);
      bg.strokeRoundedRect(-cardW / 2 + 4, -cardH / 2 + 4, cardW - 8, cardH - 8, 10);
      const heading = this.add.text(0, -cardH * 0.34, "GAME OVER", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "34px" : "44px",
        color: "#ff7675",
        stroke: "#0e241a",
        strokeThickness: 6
      }).setOrigin(0.5);
      const reasonTxt = this.add.text(0, -cardH * 0.17, this.gameOverReason, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "14px" : "16px",
        color: "#ffeaa7"
      }).setOrigin(0.5);
      const statsTxt = this.add.text(
        0,
        cardH * 0.04,
        `Final Score: ${this.score}   \u2022   Best: ${this.highScore}
Equations Solved: ${this.equationsSolved}   \u2022   Best Streak: ${this.bestStreak}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "15px" : "18px",
          color: "#ffffff",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const btnW = compact ? 190 : 220;
      const btnH = compact ? 48 : 54;
      const retryBtn = this.createChalkButton(
        0,
        cardH * 0.31,
        btnW,
        btnH,
        "PLAY AGAIN",
        3066993,
        () => {
          this.startGame();
        }
      );
      container.add([bg, heading, reasonTxt, statsTxt, retryBtn]);
      container.setScrollFactor(0, 0, true);
      this.gameOverOverlay = container;
    }
    destroyGameOverOverlay() {
      if (this.gameOverOverlay) {
        this.gameOverOverlay.destroy(true);
        this.gameOverOverlay = void 0;
      }
    }
    createChalkButton(x, y, w, h, label, fillColor, onClick) {
      const btn = this.add.container(x, y);
      const g = this.add.graphics();
      const drawBtn = (color, pressed = false) => {
        g.clear();
        g.fillStyle(860696, 0.7);
        g.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 5), w, h, 14);
        g.fillStyle(color, 1);
        g.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 0), w, h, 14);
        g.lineStyle(3, 16777215, 0.9);
        g.strokeRoundedRect(-w / 2 + 1, -h / 2 + (pressed ? 3 : 1), w - 2, h - 2, 13);
      };
      drawBtn(fillColor);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#ffffff",
        stroke: "#103b22",
        strokeThickness: 5
      }).setOrigin(0.5);
      btn.add([g, txt]);
      btn.setInteractive(
        new import_phaser.default.Geom.Rectangle(-w / 2, -h / 2, w, h),
        import_phaser.default.Geom.Rectangle.Contains
      );
      btn.input.cursor = "pointer";
      btn.on("pointerover", () => {
        drawBtn(4120706);
        btn.setScale(1.04);
      });
      btn.on("pointerout", () => {
        drawBtn(fillColor);
        btn.setScale(1);
      });
      btn.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        drawBtn(2600544, true);
        this.soundMgr.unlockAndStartBgm();
        this.soundMgr.playSfx("sfx_click", 0.55);
        onClick();
      });
      return btn;
    }
    // -------------------------------------------------------------------------
    // Live Demo Snake on Title Screen
    // -------------------------------------------------------------------------
    initDemoSnake() {
      this.demoPath = [
        { col: ORIGIN_COL, row: ORIGIN_ROW },
        { col: ORIGIN_COL - 1, row: ORIGIN_ROW },
        { col: ORIGIN_COL - 2, row: ORIGIN_ROW },
        { col: ORIGIN_COL - 3, row: ORIGIN_ROW }
      ];
      this.snake = this.demoPath.map((p) => ({ ...p }));
      this.prevSnake = this.demoPath.map((p) => ({ ...p }));
      this.direction = "right";
      this.syncSnakeSprites(1);
    }
    stepDemoSnake() {
      this.prevSnake = this.snake.map((p) => ({ ...p }));
      const head = this.snake[0];
      const minC = ORIGIN_COL - 5;
      const maxC = ORIGIN_COL + 5;
      const minR = ORIGIN_ROW - 3;
      const maxR = ORIGIN_ROW + 3;
      if (this.direction === "right" && head.col >= maxC) this.direction = "down";
      else if (this.direction === "down" && head.row >= maxR) this.direction = "left";
      else if (this.direction === "left" && head.col <= minC) this.direction = "up";
      else if (this.direction === "up" && head.row <= minR) this.direction = "right";
      const d = DIR_DELTAS[this.direction];
      const nextHead = { col: head.col + d.dc, row: head.row + d.dr };
      this.snake.unshift(nextHead);
      this.snake.pop();
    }
    // -------------------------------------------------------------------------
    // Core Gameplay Start, Entities, Spawning & Collision
    // -------------------------------------------------------------------------
    startGame() {
      this.soundMgr.unlockAndStartBgm();
      this.destroyTitleOverlay();
      this.destroyGameOverOverlay();
      this.clearTokens();
      this.clearHazards();
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.streak = 0;
      this.bestStreak = 0;
      this.equationsSolved = 0;
      this.level = 1;
      this.gameOverReason = "";
      this.dirQueue = [];
      this.pendingGrowth = 0;
      this.stepAccum = 0;
      this.hurtFlashTimer = 0;
      this.invulnTimer = 0;
      this.toastTimer = 0;
      this.toastContainer?.setVisible(false);
      this.direction = "right";
      this.snake = [
        { col: ORIGIN_COL - 2, row: ORIGIN_ROW },
        { col: ORIGIN_COL - 3, row: ORIGIN_ROW },
        { col: ORIGIN_COL - 4, row: ORIGIN_ROW }
      ];
      this.prevSnake = this.snake.map((p) => ({ ...p }));
      this.syncSnakeSprites(1);
      this.currentProblem = generateProblem(0);
      this.spawnTokensForProblem(this.currentProblem);
      this.ensureHazardCount(1);
      this.refreshHud();
      setTouchGamepad(true);
    }
    getStepInterval() {
      const speed = Math.min(4.2, 2.6 + this.equationsSolved * 0.08);
      return 1 / speed;
    }
    isCellOccupied(col, row, avoidSnakeFront = false) {
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return true;
      for (const seg of this.snake) {
        if (seg.col === col && seg.row === row) return true;
      }
      if (avoidSnakeFront && this.snake.length > 0) {
        const head = this.snake[0];
        const d = DIR_DELTAS[this.direction];
        for (let dist = 1; dist <= 2; dist++) {
          if (head.col + d.dc * dist === col && head.row + d.dr * dist === row) {
            return true;
          }
        }
      }
      for (const t of this.tokens) {
        if (t.col === col && t.row === row) return true;
      }
      for (const h of this.hazards) {
        if (h.col === col && h.row === row) return true;
      }
      return false;
    }
    findFreeCell(avoidSnakeFront = true, preferEdge = false) {
      for (let attempt = 0; attempt < 200; attempt++) {
        let col;
        let row;
        if (preferEdge && attempt < 80) {
          const edge = attempt % 4;
          if (edge === 0) {
            col = import_phaser.default.Math.Between(1, GRID_COLS - 2);
            row = 1;
          } else if (edge === 1) {
            col = import_phaser.default.Math.Between(1, GRID_COLS - 2);
            row = GRID_ROWS - 2;
          } else if (edge === 2) {
            col = 1;
            row = import_phaser.default.Math.Between(1, GRID_ROWS - 2);
          } else {
            col = GRID_COLS - 2;
            row = import_phaser.default.Math.Between(1, GRID_ROWS - 2);
          }
        } else {
          col = import_phaser.default.Math.Between(1, GRID_COLS - 2);
          row = import_phaser.default.Math.Between(1, GRID_ROWS - 2);
        }
        if (!this.isCellOccupied(col, row, avoidSnakeFront)) {
          return { col, row };
        }
      }
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (!this.isCellOccupied(c, r, false)) return { col: c, row: r };
        }
      }
      return { col: ORIGIN_COL, row: ORIGIN_ROW };
    }
    clearTokens() {
      for (const t of this.tokens) {
        t.container.destroy(true);
      }
      this.tokens = [];
    }
    spawnTokensForProblem(problem) {
      this.clearTokens();
      const choices = [
        { label: problem.answer, isCorrect: true },
        ...problem.distractors.map((d) => ({ label: d, isCorrect: false }))
      ];
      import_phaser.default.Utils.Array.Shuffle(choices);
      for (const choice of choices) {
        const cell = this.findFreeCell(true, false);
        const parsed = Number(choice.label);
        const numericValue = Number.isFinite(parsed) ? parsed : null;
        let textureKey = "token_zero";
        if (numericValue !== null) {
          if (numericValue > 0) textureKey = "token_positive";
          else if (numericValue < 0) textureKey = "token_negative";
        }
        const pos = this.cellToWorld(cell.col, cell.row);
        const container = this.add.container(pos.x, pos.y).setDepth(12);
        const badge = this.add.image(0, 0, textureKey).setOrigin(0.5);
        const fontSize = Math.max(14, Math.round(this.layout.cellSize * 0.44));
        const text = this.add.text(0, 0, choice.label, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: `${fontSize}px`,
          color: "#ffffff",
          stroke: "#16261d",
          strokeThickness: 4
        }).setOrigin(0.5);
        container.add([badge, text]);
        const tokenSize = this.layout.cellSize * 0.96;
        badge.setDisplaySize(tokenSize, tokenSize);
        container.setScale(0.2);
        this.tweens.add({
          targets: container,
          scale: 1,
          duration: 220,
          ease: "Back.easeOut"
        });
        this.tokens.push({
          id: this.nextEntityId++,
          col: cell.col,
          row: cell.row,
          label: choice.label,
          numericValue,
          isCorrect: choice.isCorrect,
          container,
          badge,
          text,
          bobPhase: Math.random() * Math.PI * 2
        });
      }
    }
    clearHazards() {
      for (const h of this.hazards) {
        h.sprite.destroy();
      }
      this.hazards = [];
    }
    ensureHazardCount(targetCount) {
      while (this.hazards.length < targetCount) {
        const cell = this.findFreeCell(true, true);
        const dirs = [
          { dc: 1, dr: 0 },
          { dc: -1, dr: 0 },
          { dc: 0, dr: 1 },
          { dc: 0, dr: -1 }
        ];
        const chosen = import_phaser.default.Utils.Array.GetRandom(dirs);
        const pos = this.cellToWorld(cell.col, cell.row);
        const sprite = this.add.image(pos.x, pos.y, "hazard_minus").setOrigin(0.5).setDepth(14);
        const size = this.layout.cellSize * 0.92;
        sprite.setDisplaySize(size, size);
        this.hazards.push({
          id: this.nextEntityId++,
          col: cell.col,
          row: cell.row,
          prevCol: cell.col,
          prevRow: cell.row,
          dCol: chosen.dc,
          dRow: chosen.dr,
          sprite,
          moveAccum: 0,
          spinSpeed: (Math.random() < 0.5 ? 1 : -1) * 0.9
        });
      }
    }
    relocateHazard(h) {
      const cell = this.findFreeCell(true, true);
      h.col = cell.col;
      h.row = cell.row;
      h.prevCol = cell.col;
      h.prevRow = cell.row;
      h.moveAccum = 0;
      const pos = this.cellToWorld(cell.col, cell.row);
      h.sprite.setPosition(pos.x, pos.y);
    }
    // -------------------------------------------------------------------------
    // Simulation Loop (fixed-step deterministic for both live play & window.game.sim)
    // -------------------------------------------------------------------------
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.08);
      this.pollHardwareGamepad();
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.updateParticles(dt);
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastContainer?.setVisible(false);
        } else if (this.toastTimer < 0.4 && this.toastContainer) {
          this.toastContainer.setAlpha(this.toastTimer / 0.4);
        }
      }
      if (this.screen === "title") {
        this.demoStepAccum += dt;
        const demoInterval = 0.36;
        while (this.demoStepAccum >= demoInterval) {
          this.demoStepAccum -= demoInterval;
          this.stepDemoSnake();
        }
        this.syncSnakeSprites(this.demoStepAccum / demoInterval);
        return;
      }
      if (this.screen !== "playing") return;
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }
      if (this.hurtFlashTimer > 0) {
        this.hurtFlashTimer = Math.max(0, this.hurtFlashTimer - dt);
        if (this.hurtFlashTimer === 0 && this.snakeHeadSprite) {
          this.snakeHeadSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      for (const t of this.tokens) {
        t.bobPhase += dt * 3.2;
        const base = this.cellToWorld(t.col, t.row);
        t.container.setPosition(base.x, base.y + Math.sin(t.bobPhase) * 2.5);
      }
      const hazardStepInterval = this.getStepInterval() * 3.2;
      for (const h of this.hazards) {
        h.moveAccum += dt;
        if (h.moveAccum >= hazardStepInterval) {
          h.moveAccum -= hazardStepInterval;
          this.stepHazard(h);
        }
        const alpha = import_phaser.default.Math.Clamp(h.moveAccum / hazardStepInterval, 0, 1);
        const p0 = this.cellToWorld(h.prevCol, h.prevRow);
        const p1 = this.cellToWorld(h.col, h.row);
        h.sprite.setPosition(
          import_phaser.default.Math.Linear(p0.x, p1.x, alpha),
          import_phaser.default.Math.Linear(p0.y, p1.y, alpha)
        );
        h.sprite.rotation = Math.sin(this.time.now * 3e-3 * h.spinSpeed) * 0.14;
      }
      const stepInterval = this.getStepInterval();
      this.stepAccum += dt;
      while (this.stepAccum >= stepInterval && this.screen === "playing") {
        this.stepAccum -= stepInterval;
        this.stepSnake();
      }
      if (this.screen === "playing") {
        const interp = import_phaser.default.Math.Clamp(this.stepAccum / stepInterval, 0, 1);
        this.syncSnakeSprites(interp);
      }
    }
    stepHazard(h) {
      h.prevCol = h.col;
      h.prevRow = h.row;
      let nextC = h.col + h.dCol;
      let nextR = h.row + h.dRow;
      const blockedByWall = nextC < 0 || nextC >= GRID_COLS || nextR < 0 || nextR >= GRID_ROWS;
      const blockedByToken = this.tokens.some(
        (t) => t.col === nextC && t.row === nextR
      );
      if (blockedByWall || blockedByToken) {
        h.dCol = -h.dCol;
        h.dRow = -h.dRow;
        nextC = h.col + h.dCol;
        nextR = h.row + h.dRow;
      }
      if (nextC >= 0 && nextC < GRID_COLS && nextR >= 0 && nextR < GRID_ROWS && !this.tokens.some((t) => t.col === nextC && t.row === nextR)) {
        h.col = nextC;
        h.row = nextR;
      }
      if (this.invulnTimer <= 0) {
        const hitSnake = this.snake.some(
          (seg) => seg.col === h.col && seg.row === h.row
        );
        if (hitSnake) {
          this.handleHazardHit(h);
        }
      }
    }
    stepSnake() {
      if (this.dirQueue.length > 0) {
        const next = this.dirQueue.shift();
        if (next !== OPPOSITE_DIR[this.direction]) {
          if (next !== this.direction) {
            this.soundMgr.playSfx("sfx_turn", 0.2);
          }
          this.direction = next;
        }
      }
      this.prevSnake = this.snake.map((p) => ({ ...p }));
      const head = this.snake[0];
      const d = DIR_DELTAS[this.direction];
      const nextCol = head.col + d.dc;
      const nextRow = head.row + d.dr;
      if (nextCol < 0 || nextCol >= GRID_COLS || nextRow < 0 || nextRow >= GRID_ROWS) {
        this.triggerGameOver("Hit the chalkboard wall!");
        return;
      }
      const checkLen = this.pendingGrowth > 0 ? this.snake.length : this.snake.length - 1;
      for (let i = 0; i < checkLen; i++) {
        if (this.snake[i].col === nextCol && this.snake[i].row === nextRow) {
          this.triggerGameOver("Ran into your own tail!");
          return;
        }
      }
      this.snake.unshift({ col: nextCol, row: nextRow });
      if (this.pendingGrowth > 0) {
        this.pendingGrowth--;
        this.prevSnake.push({ ...this.prevSnake[this.prevSnake.length - 1] });
      } else {
        this.snake.pop();
      }
      const tokenIdx = this.tokens.findIndex(
        (t) => t.col === nextCol && t.row === nextRow
      );
      if (tokenIdx !== -1) {
        const token = this.tokens[tokenIdx];
        this.handleTokenEaten(token, tokenIdx);
        if (this.screen !== "playing") return;
      }
      if (this.invulnTimer <= 0) {
        const hitHazard = this.hazards.find(
          (h) => h.col === nextCol && h.row === nextRow
        );
        if (hitHazard) {
          this.handleHazardHit(hitHazard);
        }
      }
    }
    handleTokenEaten(token, index) {
      const pos = this.cellToWorld(token.col, token.row);
      if (token.isCorrect) {
        this.streak++;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        this.equationsSolved++;
        const gained = 100 + (this.streak - 1) * 25;
        this.score += gained;
        if (this.score > this.highScore) {
          this.highScore = this.score;
          void storageSet("high_score", this.highScore);
        }
        this.pendingGrowth += 1;
        this.soundMgr.playCorrectBleep(this.streak);
        this.spawnCelebrationBurst(pos.x, pos.y, `+${gained}`);
        this.level = getDifficultyLevel(this.equationsSolved);
        const desiredHazards = this.level === 1 ? 1 : this.level === 2 ? 2 : 3;
        this.ensureHazardCount(desiredHazards);
        this.currentProblem = generateProblem(
          this.equationsSolved,
          this.currentProblem.sol
        );
        this.spawnTokensForProblem(this.currentProblem);
        this.refreshHud();
      } else {
        this.streak = 0;
        this.lives = Math.max(0, this.lives - 1);
        this.soundMgr.playSfx("sfx_wrong", 0.6);
        this.flashSnakeHurt();
        this.cameras.main.shake(180, 6e-3);
        token.container.destroy(true);
        this.tokens.splice(index, 1);
        this.spawnFloatingText(pos.x, pos.y, "Oops!", "#ff7675");
        this.showToast(`Try again!  ${this.currentProblem.hint}`, 12073787, 3);
        this.refreshHud();
        if (this.lives <= 0) {
          this.triggerGameOver(
            `Out of hearts! Answer: ${this.currentProblem.answer}`
          );
        }
      }
    }
    handleHazardHit(hazard) {
      const pos = this.cellToWorld(hazard.col, hazard.row);
      this.soundMgr.playSfx("sfx_hazard", 0.65);
      this.flashSnakeHurt();
      this.invulnTimer = 0.9;
      this.cameras.main.shake(200, 8e-3);
      this.relocateHazard(hazard);
      if (this.snake.length > MIN_SNAKE_LEN) {
        this.snake.pop();
        this.prevSnake.pop();
        this.spawnFloatingText(pos.x, pos.y, "-1 Length!", "#ff7675");
        this.showToast("Watch out! Drifting '-' hazards shrink your snake!", 12604961, 2.1);
      } else {
        this.lives = Math.max(0, this.lives - 1);
        this.spawnFloatingText(pos.x, pos.y, "-1 Heart!", "#ff7675");
        this.refreshHud();
        if (this.lives <= 0) {
          this.triggerGameOver("Shrunk by a drifting '-' hazard!");
        }
      }
    }
    flashSnakeHurt() {
      this.hurtFlashTimer = 0.25;
      if (this.snakeHeadSprite) {
        this.snakeHeadSprite.setTint(16732754).setTintMode(import_phaser.default.TintModes.FILL);
      }
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.gameOverReason = reason;
      setTouchGamepad(false);
      this.soundMgr.playSfx("sfx_gameover", 0.65);
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      void storageSet("high_score", this.highScore);
      this.refreshHud();
      this.createGameOverOverlay();
    }
    // -------------------------------------------------------------------------
    // Snake Rendering with Smooth Interpolation
    // -------------------------------------------------------------------------
    syncSnakeSprites(interp) {
      if (this.snake.length === 0) return;
      if (!this.snakeHeadSprite) {
        this.snakeHeadSprite = this.add.image(0, 0, "snake_head").setOrigin(0.5).setDepth(20);
      }
      const neededBody = Math.max(0, this.snake.length - 1);
      while (this.snakeBodySprites.length < neededBody) {
        const seg = this.add.image(0, 0, "snake_body").setOrigin(0.5).setDepth(18);
        this.snakeBodySprites.push(seg);
      }
      while (this.snakeBodySprites.length > neededBody) {
        this.snakeBodySprites.pop()?.destroy();
      }
      const { cellSize } = this.layout;
      const headScale = cellSize * 1.06 / 256;
      const bodyBaseSize = cellSize * 0.88;
      const blinkAlpha = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0 ? 0.45 : 1;
      const curHead = this.cellToWorld(this.snake[0].col, this.snake[0].row);
      const prevHeadCell = this.prevSnake[0] ?? this.snake[0];
      const prevHead = this.cellToWorld(prevHeadCell.col, prevHeadCell.row);
      this.snakeHeadSprite.setPosition(
        import_phaser.default.Math.Linear(prevHead.x, curHead.x, interp),
        import_phaser.default.Math.Linear(prevHead.y, curHead.y, interp)
      ).setScale(headScale).setRotation(DIR_DELTAS[this.direction].angle).setAlpha(blinkAlpha);
      for (let i = 1; i < this.snake.length; i++) {
        const sprite = this.snakeBodySprites[i - 1];
        const cur = this.cellToWorld(this.snake[i].col, this.snake[i].row);
        const prevCell = this.prevSnake[i] ?? this.snake[i];
        const prev = this.cellToWorld(prevCell.col, prevCell.row);
        const x = import_phaser.default.Math.Linear(prev.x, cur.x, interp);
        const y = import_phaser.default.Math.Linear(prev.y, cur.y, interp);
        const ahead = this.snake[i - 1];
        const angle = Math.atan2(
          ahead.row - this.snake[i].row,
          ahead.col - this.snake[i].col
        );
        const taper = 1 - Math.min(0.28, i / Math.max(4, this.snake.length) * 0.28);
        const segSize = bodyBaseSize * taper;
        sprite.setPosition(x, y).setDisplaySize(segSize, segSize).setRotation(angle).setDepth(19 - Math.min(8, i * 0.05)).setAlpha(blinkAlpha);
      }
    }
    // -------------------------------------------------------------------------
    // Bright Star & Math Symbol Particle Bursts
    // -------------------------------------------------------------------------
    spawnCelebrationBurst(x, y, scoreLabel) {
      for (let i = 0; i < 10; i++) {
        const angle = Math.PI * 2 * i / 10 + Math.random() * 0.35;
        const speed = 75 + Math.random() * 110;
        const star = this.add.image(x, y, "star_particle").setDepth(26).setScale(0.11 + Math.random() * 0.06);
        this.activePopups.push({
          obj: star,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          vr: (Math.random() - 0.5) * 7,
          life: 0.65,
          maxLife: 0.65,
          gravity: 120
        });
      }
      const symbols = ["+", "\u2212", "\xD7", "\xF7", "=", "\u2605"];
      const colors = ["#ffe066", "#74b9ff", "#55efc4", "#ff9ff3", "#ffffff"];
      for (let i = 0; i < 6; i++) {
        const angle = Math.PI * 2 * i / 6 + 0.25;
        const speed = 55 + Math.random() * 75;
        const sym = this.add.text(x, y, symbols[i % symbols.length], {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "22px",
          color: colors[i % colors.length],
          stroke: "#10241b",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(27);
        this.activePopups.push({
          obj: sym,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          vr: (Math.random() - 0.5) * 3,
          life: 0.72,
          maxLife: 0.72,
          gravity: 90
        });
      }
      this.spawnFloatingText(x, y - 10, scoreLabel, "#ffe066");
    }
    spawnFloatingText(x, y, label, color) {
      const txt = this.add.text(x, y, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color,
        stroke: "#10241b",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(28);
      this.activePopups.push({
        obj: txt,
        vx: 0,
        vy: -55,
        vr: 0,
        life: 0.85,
        maxLife: 0.85,
        gravity: 0
      });
    }
    updateParticles(dt) {
      for (let i = this.activePopups.length - 1; i >= 0; i--) {
        const p = this.activePopups[i];
        p.life -= dt;
        if (p.life <= 0) {
          p.obj.destroy();
          this.activePopups.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.obj.x += p.vx * dt;
        p.obj.y += p.vy * dt;
        if (typeof p.obj.rotation === "number") {
          p.obj.rotation += p.vr * dt;
        }
        p.obj.alpha = import_phaser.default.Math.Clamp(p.life / p.maxLife, 0, 1);
      }
    }
    // -------------------------------------------------------------------------
    // Inputs: Keyboard (Arrows + WASD), Touch Swipe, Hardware Gamepad
    // -------------------------------------------------------------------------
    bindInputs() {
      this.input.keyboard?.on("keydown", (event) => {
        const code = event.code;
        if (code === "ArrowUp" || code === "ArrowDown" || code === "ArrowLeft" || code === "ArrowRight" || code === "Space") {
          event.preventDefault();
        }
        if (this.screen !== "playing") {
          if (code === "Enter" || code === "Space") {
            this.startGame();
          }
          return;
        }
        if (code === "ArrowUp" || code === "KeyW") this.queueDirection("up");
        else if (code === "ArrowDown" || code === "KeyS") this.queueDirection("down");
        else if (code === "ArrowLeft" || code === "KeyA") this.queueDirection("left");
        else if (code === "ArrowRight" || code === "KeyD") this.queueDirection("right");
        else if (code === "KeyM") {
          const nowMuted = this.soundMgr.toggleMute();
          void storageSet("muted", nowMuted);
          this.refreshMuteButton();
        }
      });
      this.input.on("pointerdown", (p) => {
        this.soundMgr.unlockAndStartBgm();
        if (this.screen === "playing") {
          this.swipeStart = { x: p.x, y: p.y };
        }
      });
      this.input.on("pointermove", (p) => {
        if (!this.swipeStart || !p.isDown || this.screen !== "playing") return;
        const dx = p.x - this.swipeStart.x;
        const dy = p.y - this.swipeStart.y;
        if (Math.hypot(dx, dy) >= 24) {
          if (Math.abs(dx) > Math.abs(dy)) {
            this.queueDirection(dx > 0 ? "right" : "left");
          } else {
            this.queueDirection(dy > 0 ? "down" : "up");
          }
          this.swipeStart = { x: p.x, y: p.y };
        }
      });
      this.input.on("pointerup", () => {
        this.swipeStart = null;
      });
    }
    queueDirection(dir) {
      const lastPlanned = this.dirQueue.length > 0 ? this.dirQueue[this.dirQueue.length - 1] : this.direction;
      if (dir === lastPlanned || dir === OPPOSITE_DIR[lastPlanned]) return;
      if (this.dirQueue.length < 2) {
        this.dirQueue.push(dir);
      }
    }
    pollHardwareGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      for (const pad of pads) {
        if (!pad) continue;
        if (this.screen !== "playing") {
          if (pad.buttons[0]?.pressed || pad.buttons[9]?.pressed) {
            this.startGame();
          }
          return;
        }
        let dir = null;
        if (pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.5) dir = "up";
        else if (pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.5) dir = "down";
        else if (pad.buttons[14]?.pressed || (pad.axes[0] ?? 0) < -0.5) dir = "left";
        else if (pad.buttons[15]?.pressed || (pad.axes[0] ?? 0) > 0.5) dir = "right";
        if (dir && dir !== this.lastGamepadDir) {
          this.queueDirection(dir);
        }
        this.lastGamepadDir = dir;
        break;
      }
    }
    // -------------------------------------------------------------------------
    // Responsive Resize
    // -------------------------------------------------------------------------
    onResize(gameSize) {
      if (!this.scene || !this.scene.isActive()) return;
      this.layout = this.computeLayout(gameSize.width, gameSize.height);
      if (this.roomBg) {
        this.fitCoverImage(this.roomBg, this.layout.width, this.layout.height);
      }
      this.redrawBoardFrameAndAxes();
      this.layoutHud();
      const tokenSize = this.layout.cellSize * 0.96;
      const tokenFont = Math.max(14, Math.round(this.layout.cellSize * 0.44));
      for (const t of this.tokens) {
        const pos = this.cellToWorld(t.col, t.row);
        t.container.setPosition(pos.x, pos.y);
        t.badge.setDisplaySize(tokenSize, tokenSize);
        t.text.setFontSize(`${tokenFont}px`);
      }
      const hazSize = this.layout.cellSize * 0.92;
      for (const h of this.hazards) {
        const pos = this.cellToWorld(h.col, h.row);
        h.sprite.setPosition(pos.x, pos.y).setDisplaySize(hazSize, hazSize);
      }
      this.syncSnakeSprites(1);
      if (this.screen === "title") {
        this.createTitleOverlay();
      } else if (this.screen === "gameover") {
        this.createGameOverOverlay();
      }
    }
    // -------------------------------------------------------------------------
    // window.game Debug & Deterministic Playtest Bridge
    // -------------------------------------------------------------------------
    getStateSnapshot() {
      const head = this.snake[0] ?? { col: ORIGIN_COL, row: ORIGIN_ROW };
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        streak: this.streak,
        bestStreak: this.bestStreak,
        equationsSolved: this.equationsSolved,
        level: this.level,
        muted: this.soundMgr.isMuted(),
        currentEquation: this.currentProblem?.prompt ?? "",
        currentAnswer: this.currentProblem?.answer ?? "",
        currentSol: this.currentProblem?.sol ?? "6.CE.2",
        player: {
          col: head.col,
          row: head.row,
          x: head.col - ORIGIN_COL,
          y: ORIGIN_ROW - head.row,
          length: this.snake.length,
          direction: this.direction
        }
      };
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds / 0.016));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(stepDt);
          }
        },
        pause() {
          scene.paused = true;
        },
        resume() {
          scene.paused = false;
        },
        startGame() {
          scene.startGame();
        },
        setDirection(dir) {
          scene.queueDirection(dir);
        }
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const renderer = game.renderer;
    const nodes = renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.load) {
      try {
        await Promise.race([
          Promise.all([
            document.fonts.load("36px LilitaOne"),
            document.fonts.load("18px VarelaRound"),
            document.fonts.ready
          ]),
          new Promise((resolve) => setTimeout(resolve, 1500))
        ]);
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#163024",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          const canvas = game.canvas;
          if (canvas) {
            canvas.style.touchAction = "none";
            canvas.addEventListener(
              "webglcontextlost",
              (ev) => {
                ev.preventDefault();
              },
              false
            );
          }
        }
      },
      scene: [GameScene]
    };
    new import_phaser2.default.Game(config);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVFIcWc0QS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbWF0aC9lcXVhdGlvbnMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCByZW5kZXJlciA9IGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7XG4gICAgcmVuZGVyTm9kZXM/OiB7XG4gICAgICBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gUmVjb3JkPHN0cmluZywgYW55PiB8IHVuZGVmaW5lZDtcbiAgICB9O1xuICB9O1xuICBjb25zdCBub2RlcyA9IHJlbmRlcmVyPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eDogdW5rbm93biwgZ286IGFueSwgZWw6IHVua25vd24pIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LmxvYWQpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgUHJvbWlzZS5hbGwoW1xuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzM2cHggTGlsaXRhT25lJyksXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnMThweCBWYXJlbGFSb3VuZCcpLFxuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBdKSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTUwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBwcm9jZWVkIGV2ZW4gaWYgZm9udCBsb2FkaW5nIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTYzMDI0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5zdHlsZS50b3VjaEFjdGlvbiA9ICdub25lJztcbiAgICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAgICAgICAgICd3ZWJnbGNvbnRleHRsb3N0JyxcbiAgICAgICAgICAgIChldikgPT4ge1xuICAgICAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIGZhbHNlXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbR2FtZVNjZW5lXSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgZ2VuZXJhdGVQcm9ibGVtLCBnZXREaWZmaWN1bHR5TGV2ZWwgfSBmcm9tICcuLi9tYXRoL2VxdWF0aW9ucyc7XG5pbXBvcnQge1xuICByZWdpc3RlckF1dG9TYXZlLFxuICBzZXRUb3VjaEdhbWVwYWQsXG4gIHN0b3JhZ2VHZXQsXG4gIHN0b3JhZ2VTZXQsXG59IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHtcbiAgRGlyZWN0aW9uLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgR3JpZFBvcyxcbiAgSGF6YXJkRW50aXR5LFxuICBNYXRoUHJvYmxlbSxcbiAgU2NyZWVuU3RhdGUsXG4gIFRva2VuRW50aXR5LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IEdSSURfQ09MUyA9IDE5OyAvLyB4IGZyb20gLTkgdG8gKzlcbmNvbnN0IEdSSURfUk9XUyA9IDEzOyAvLyB5IGZyb20gKzYgdG8gLTZcbmNvbnN0IE9SSUdJTl9DT0wgPSA5O1xuY29uc3QgT1JJR0lOX1JPVyA9IDY7XG5jb25zdCBNQVhfTElWRVMgPSAzO1xuY29uc3QgTUlOX1NOQUtFX0xFTiA9IDI7XG5cbmNvbnN0IERJUl9ERUxUQVM6IFJlY29yZDxEaXJlY3Rpb24sIHsgZGM6IG51bWJlcjsgZHI6IG51bWJlcjsgYW5nbGU6IG51bWJlciB9PiA9IHtcbiAgcmlnaHQ6IHsgZGM6IDEsIGRyOiAwLCBhbmdsZTogMCB9LFxuICBkb3duOiB7IGRjOiAwLCBkcjogMSwgYW5nbGU6IE1hdGguUEkgLyAyIH0sXG4gIGxlZnQ6IHsgZGM6IC0xLCBkcjogMCwgYW5nbGU6IE1hdGguUEkgfSxcbiAgdXA6IHsgZGM6IDAsIGRyOiAtMSwgYW5nbGU6IC1NYXRoLlBJIC8gMiB9LFxufTtcblxuY29uc3QgT1BQT1NJVEVfRElSOiBSZWNvcmQ8RGlyZWN0aW9uLCBEaXJlY3Rpb24+ID0ge1xuICB1cDogJ2Rvd24nLFxuICBkb3duOiAndXAnLFxuICBsZWZ0OiAncmlnaHQnLFxuICByaWdodDogJ2xlZnQnLFxufTtcblxuaW50ZXJmYWNlIEJvYXJkTGF5b3V0IHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGh1ZEhlaWdodDogbnVtYmVyO1xuICBjZWxsU2l6ZTogbnVtYmVyO1xuICBib2FyZFg6IG51bWJlcjtcbiAgYm9hcmRZOiBudW1iZXI7XG4gIGJvYXJkVzogbnVtYmVyO1xuICBib2FyZEg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc291bmRNZ3IhOiBTb3VuZE1hbmFnZXI7XG4gIHByaXZhdGUgbGF5b3V0ITogQm9hcmRMYXlvdXQ7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gTUFYX0xJVkVTO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgZXF1YXRpb25zU29sdmVkID0gMDtcbiAgcHJpdmF0ZSBsZXZlbDogMSB8IDIgfCAzID0gMTtcbiAgcHJpdmF0ZSBnYW1lT3ZlclJlYXNvbiA9ICcnO1xuICBwcml2YXRlIGN1cnJlbnRQcm9ibGVtITogTWF0aFByb2JsZW07XG5cbiAgLy8gU25ha2Ugc3RhdGVcbiAgcHJpdmF0ZSBzbmFrZTogR3JpZFBvc1tdID0gW107XG4gIHByaXZhdGUgcHJldlNuYWtlOiBHcmlkUG9zW10gPSBbXTtcbiAgcHJpdmF0ZSBkaXJlY3Rpb246IERpcmVjdGlvbiA9ICdyaWdodCc7XG4gIHByaXZhdGUgZGlyUXVldWU6IERpcmVjdGlvbltdID0gW107XG4gIHByaXZhdGUgcGVuZGluZ0dyb3d0aCA9IDA7XG4gIHByaXZhdGUgc3RlcEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBodXJ0Rmxhc2hUaW1lciA9IDA7XG4gIHByaXZhdGUgaW52dWxuVGltZXIgPSAwO1xuXG4gIC8vIERlbW8gc25ha2UgZm9yIGxpdmUgdGl0bGUgYmFja2dyb3VuZFxuICBwcml2YXRlIGRlbW9QYXRoOiBHcmlkUG9zW10gPSBbXTtcbiAgcHJpdmF0ZSBkZW1vU3RlcEFjY3VtID0gMDtcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIHNuYWtlSGVhZFNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzbmFrZUJvZHlTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHRva2VuczogVG9rZW5FbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGhhemFyZHM6IEhhemFyZEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgbmV4dEVudGl0eUlkID0gMTtcblxuICAvLyBCYWNrZ3JvdW5kICYgY29vcmRpbmF0ZSBwbGFuZSBsYXllcnNcbiAgcHJpdmF0ZSByb29tQmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZnJhbWVHZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2hhbGtib2FyZFRpbGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBheGlzR2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGF4aXNMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICAvLyBIVUQgb2JqZWN0c1xuICBwcml2YXRlIGh1ZENvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkQmdHZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NvcmVUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmVzdFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdHJlYWtCYWRnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNvbEJhZGdlVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVxdWF0aW9uVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhlYXJ0SWNvbnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgbXV0ZUJ0bkNvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0bkJnPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5UZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gVG9hc3QgZmVlZGJhY2tcbiAgcHJpdmF0ZSB0b2FzdENvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdG9hc3RCZz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0b2FzdFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcblxuICAvLyBPdmVybGF5c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheT86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ2FtZU92ZXJPdmVybGF5PzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBJbnB1dCAmIHN3aXBlXG4gIHByaXZhdGUgc3dpcGVTdGFydDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWREaXI6IERpcmVjdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuXG4gIC8vIFBhcnRpY2xlc1xuICBwcml2YXRlIGFjdGl2ZVBvcHVwczogQXJyYXk8e1xuICAgIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QgJiB7XG4gICAgICB4OiBudW1iZXI7XG4gICAgICB5OiBudW1iZXI7XG4gICAgICBhbHBoYTogbnVtYmVyO1xuICAgICAgc2NhbGU6IG51bWJlcjtcbiAgICAgIHJvdGF0aW9uPzogbnVtYmVyO1xuICAgIH07XG4gICAgdng6IG51bWJlcjtcbiAgICB2eTogbnVtYmVyO1xuICAgIHZyOiBudW1iZXI7XG4gICAgbGlmZTogbnVtYmVyO1xuICAgIG1heExpZmU6IG51bWJlcjtcbiAgICBncmF2aXR5OiBudW1iZXI7XG4gIH0+ID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjbGFzc3Jvb21fYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2NsYXNzcm9vbV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NoYWxrYm9hcmRfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvY2hhbGtib2FyZF90aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc25ha2VfaGVhZCcsICdhc3NldHMvc3ByaXRlcy9zbmFrZV9oZWFkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc25ha2VfYm9keScsICdhc3NldHMvc3ByaXRlcy9zbmFrZV9ib2R5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndG9rZW5fcG9zaXRpdmUnLCAnYXNzZXRzL3Nwcml0ZXMvdG9rZW5fcG9zaXRpdmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0b2tlbl9uZWdhdGl2ZScsICdhc3NldHMvc3ByaXRlcy90b2tlbl9uZWdhdGl2ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rva2VuX3plcm8nLCAnYXNzZXRzL3Nwcml0ZXMvdG9rZW5femVyby5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hhemFyZF9taW51cycsICdhc3NldHMvc3ByaXRlcy9oYXphcmRfbWludXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoZWFydF9pY29uJywgJ2Fzc2V0cy9zcHJpdGVzL2hlYXJ0X2ljb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFyX3BhcnRpY2xlJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXJfcGFydGljbGUucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV9jbGFzc3Jvb20nLCAnYXNzZXRzL2F1ZGlvL2JnbV9jbGFzc3Jvb20ubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF93cm9uZycsICdhc3NldHMvYXVkaW8vc2Z4X3dyb25nLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2hhemFyZCcsICdhc3NldHMvYXVkaW8vc2Z4X2hhemFyZC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9nYW1lb3ZlcicsICdhc3NldHMvYXVkaW8vc2Z4X2dhbWVvdmVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3R1cm4nLCAnYXNzZXRzL2F1ZGlvL3NmeF90dXJuLndhdicpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHkgb24gc2NlbmUgY3JlYXRlL3Jlc3RhcnRcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMuZXF1YXRpb25zU29sdmVkID0gMDtcbiAgICB0aGlzLmxldmVsID0gMTtcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gJyc7XG4gICAgdGhpcy5kaXJRdWV1ZSA9IFtdO1xuICAgIHRoaXMucGVuZGluZ0dyb3d0aCA9IDA7XG4gICAgdGhpcy5zdGVwQWNjdW0gPSAwO1xuICAgIHRoaXMuaHVydEZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuaW52dWxuVGltZXIgPSAwO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSBbXTtcbiAgICB0aGlzLmhhemFyZHMgPSBbXTtcbiAgICB0aGlzLnNuYWtlSGVhZFNwcml0ZSA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnNuYWtlQm9keVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwcyA9IFtdO1xuICAgIHRoaXMuYXhpc0xhYmVscyA9IFtdO1xuICAgIHRoaXMuaGVhcnRJY29ucyA9IFtdO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdW5kZWZpbmVkO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5ID0gdW5kZWZpbmVkO1xuXG4gICAgdGhpcy5zb3VuZE1nciA9IG5ldyBTb3VuZE1hbmFnZXIodGhpcyk7XG4gICAgdGhpcy5jdXJyZW50UHJvYmxlbSA9IGdlbmVyYXRlUHJvYmxlbSgwKTtcblxuICAgIC8vIENvbXB1dGUgaW5pdGlhbCByZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIEJ1aWxkIHZpc3VhbCBsYXllcnNcbiAgICB0aGlzLmNyZWF0ZUJvYXJkTGF5ZXJzKCk7XG4gICAgdGhpcy5jcmVhdGVIdWQoKTtcbiAgICB0aGlzLmNyZWF0ZVRvYXN0KCk7XG4gICAgdGhpcy5pbml0RGVtb1NuYWtlKCk7XG4gICAgdGhpcy5jcmVhdGVUaXRsZU92ZXJsYXkoKTtcblxuICAgIC8vIFNldHVwIGlucHV0c1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemUgaGFuZGxlclxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemUsIHRoaXMpO1xuXG4gICAgLy8gSHlkcmF0ZSBwZXJzaXN0ZWQgaGlnaCBzY29yZSAmIG11dGUgcHJlZmVyZW5jZSB3aXRob3V0IGJsb2NraW5nIHN0YXJ0dXBcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVN0b3JhZ2UoKTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHtcbiAgICAgIGhpZ2hfc2NvcmU6IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIG11dGVkOiB0aGlzLnNvdW5kTWdyLmlzTXV0ZWQoKSxcbiAgICB9KSk7XG5cbiAgICAvLyBSZWdpc3RlciB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyAmIHRvb2xpbmdcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBDbGVhbiB0ZWFyZG93biBvbiBzY2VuZSBzaHV0ZG93blxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICAgIHNldFRvdWNoR2FtZXBhZChmYWxzZSk7XG4gICAgICB0aGlzLnNvdW5kTWdyLmRlc3Ryb3koKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVN0b3JhZ2UoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3Qgc2F2ZWRIaWdoID0gYXdhaXQgc3RvcmFnZUdldDxudW1iZXI+KCdoaWdoX3Njb3JlJywgMCk7XG4gICAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZEhpZ2gpICYmIHNhdmVkSGlnaCA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHNhdmVkSGlnaDtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH1cbiAgICBjb25zdCBzYXZlZE11dGVkID0gYXdhaXQgc3RvcmFnZUdldDxib29sZWFuPignbXV0ZWQnLCBmYWxzZSk7XG4gICAgaWYgKHR5cGVvZiBzYXZlZE11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgIHRoaXMuc291bmRNZ3Iuc2V0TXV0ZWQoc2F2ZWRNdXRlZCk7XG4gICAgICB0aGlzLnJlZnJlc2hNdXRlQnV0dG9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogQm9hcmRMYXlvdXQge1xuICAgIGNvbnN0IGh1ZEhlaWdodCA9IE1hdGgubWF4KDcwLCBNYXRoLm1pbig5MiwgTWF0aC5yb3VuZChoZWlnaHQgKiAwLjEzNSkpKTtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTIsIE1hdGgucm91bmQod2lkdGggKiAwLjAyKSk7XG4gICAgY29uc3QgcGFkVG9wID0gMTA7XG4gICAgY29uc3QgcGFkQm90dG9tID0gTWF0aC5tYXgoMTIsIE1hdGgucm91bmQoaGVpZ2h0ICogMC4wMikpO1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjAwLCB3aWR0aCAtIHBhZFggKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNjAsIGhlaWdodCAtIGh1ZEhlaWdodCAtIHBhZFRvcCAtIHBhZEJvdHRvbSk7XG4gICAgY29uc3QgY2VsbFNpemUgPSBNYXRoLm1heChcbiAgICAgIDE0LFxuICAgICAgTWF0aC5mbG9vcihNYXRoLm1pbihhdmFpbFcgLyBHUklEX0NPTFMsIGF2YWlsSCAvIEdSSURfUk9XUykpXG4gICAgKTtcbiAgICBjb25zdCBib2FyZFcgPSBjZWxsU2l6ZSAqIEdSSURfQ09MUztcbiAgICBjb25zdCBib2FyZEggPSBjZWxsU2l6ZSAqIEdSSURfUk9XUztcbiAgICBjb25zdCBib2FyZFggPSBNYXRoLmZsb29yKCh3aWR0aCAtIGJvYXJkVykgLyAyKTtcbiAgICBjb25zdCBib2FyZFkgPSBNYXRoLmZsb29yKGh1ZEhlaWdodCArIHBhZFRvcCArIChhdmFpbEggLSBib2FyZEgpIC8gMik7XG5cbiAgICByZXR1cm4geyB3aWR0aCwgaGVpZ2h0LCBodWRIZWlnaHQsIGNlbGxTaXplLCBib2FyZFgsIGJvYXJkWSwgYm9hcmRXLCBib2FyZEggfTtcbiAgfVxuXG4gIHByaXZhdGUgY2VsbFRvV29ybGQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5sYXlvdXQuYm9hcmRYICsgKGNvbCArIDAuNSkgKiB0aGlzLmxheW91dC5jZWxsU2l6ZSxcbiAgICAgIHk6IHRoaXMubGF5b3V0LmJvYXJkWSArIChyb3cgKyAwLjUpICogdGhpcy5sYXlvdXQuY2VsbFNpemUsXG4gICAgfTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gQm9hcmQgJiA0LVF1YWRyYW50IENvb3JkaW5hdGUgUGxhbmUgKFNPTCA2Lk1HLjMpXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuICBwcml2YXRlIGNyZWF0ZUJvYXJkTGF5ZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgYm9hcmRYLCBib2FyZFksIGJvYXJkVywgYm9hcmRIIH0gPSB0aGlzLmxheW91dDtcblxuICAgIHRoaXMucm9vbUJnID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsICdjbGFzc3Jvb21fYmcnKVxuICAgICAgLnNldERlcHRoKDApXG4gICAgICAuc2V0QWxwaGEoMC4zMik7XG4gICAgdGhpcy5maXRDb3ZlckltYWdlKHRoaXMucm9vbUJnLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIHRoaXMuZnJhbWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuY2hhbGtib2FyZFRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoYm9hcmRYLCBib2FyZFksIGJvYXJkVywgYm9hcmRILCAnY2hhbGtib2FyZF90aWxlJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgyKTtcblxuICAgIHRoaXMuYXhpc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5yZWRyYXdCb2FyZEZyYW1lQW5kQXhlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaXRDb3ZlckltYWdlKFxuICAgIGltZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlLFxuICAgIHRhcmdldFc6IG51bWJlcixcbiAgICB0YXJnZXRIOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh0YXJnZXRXIC8gaW1nLndpZHRoLCB0YXJnZXRIIC8gaW1nLmhlaWdodCk7XG4gICAgaW1nLnNldFBvc2l0aW9uKHRhcmdldFcgLyAyLCB0YXJnZXRIIC8gMikuc2V0U2NhbGUoc2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdCb2FyZEZyYW1lQW5kQXhlcygpOiB2b2lkIHtcbiAgICBjb25zdCB7IGJvYXJkWCwgYm9hcmRZLCBib2FyZFcsIGJvYXJkSCwgY2VsbFNpemUgfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gRGVzdHJveSBvbGQgYXhpcyBsYWJlbHNcbiAgICBmb3IgKGNvbnN0IGxibCBvZiB0aGlzLmF4aXNMYWJlbHMpIGxibC5kZXN0cm95KCk7XG4gICAgdGhpcy5heGlzTGFiZWxzID0gW107XG5cbiAgICBpZiAodGhpcy5jaGFsa2JvYXJkVGlsZSkge1xuICAgICAgdGhpcy5jaGFsa2JvYXJkVGlsZVxuICAgICAgICAuc2V0UG9zaXRpb24oYm9hcmRYLCBib2FyZFkpXG4gICAgICAgIC5zZXRTaXplKGJvYXJkVywgYm9hcmRIKVxuICAgICAgICAuc2V0VGlsZVNjYWxlKGNlbGxTaXplIC8gMTI4LCBjZWxsU2l6ZSAvIDEyOCk7XG4gICAgfVxuXG4gICAgLy8gV29vZGVuIGNoYWxrYm9hcmQgZnJhbWUgKyBjaGFsayB0cmF5XG4gICAgaWYgKHRoaXMuZnJhbWVHZngpIHtcbiAgICAgIHRoaXMuZnJhbWVHZnguY2xlYXIoKTtcbiAgICAgIGNvbnN0IGJvcmRlciA9IE1hdGgubWF4KDgsIE1hdGgucm91bmQoY2VsbFNpemUgKiAwLjI4KSk7XG4gICAgICAvLyBPdXRlciBkcm9wIHNoYWRvd1xuICAgICAgdGhpcy5mcmFtZUdmeC5maWxsU3R5bGUoMHgwYjFhMTMsIDAuNTUpO1xuICAgICAgdGhpcy5mcmFtZUdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgIGJvYXJkWCAtIGJvcmRlciArIDQsXG4gICAgICAgIGJvYXJkWSAtIGJvcmRlciArIDUsXG4gICAgICAgIGJvYXJkVyArIGJvcmRlciAqIDIsXG4gICAgICAgIGJvYXJkSCArIGJvcmRlciAqIDIsXG4gICAgICAgIDE0XG4gICAgICApO1xuICAgICAgLy8gV2FybSBob25leS1vYWsgd29vZCBmcmFtZVxuICAgICAgdGhpcy5mcmFtZUdmeC5maWxsU3R5bGUoMHg4ZDU3MmEsIDEpO1xuICAgICAgdGhpcy5mcmFtZUdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgIGJvYXJkWCAtIGJvcmRlcixcbiAgICAgICAgYm9hcmRZIC0gYm9yZGVyLFxuICAgICAgICBib2FyZFcgKyBib3JkZXIgKiAyLFxuICAgICAgICBib2FyZEggKyBib3JkZXIgKiAyLFxuICAgICAgICAxMlxuICAgICAgKTtcbiAgICAgIC8vIElubmVyIGJldmVsIGhpZ2hsaWdodFxuICAgICAgdGhpcy5mcmFtZUdmeC5saW5lU3R5bGUoMiwgMHhjOThhNGIsIDAuODUpO1xuICAgICAgdGhpcy5mcmFtZUdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgYm9hcmRYIC0gYm9yZGVyICsgMixcbiAgICAgICAgYm9hcmRZIC0gYm9yZGVyICsgMixcbiAgICAgICAgYm9hcmRXICsgYm9yZGVyICogMiAtIDQsXG4gICAgICAgIGJvYXJkSCArIGJvcmRlciAqIDIgLSA0LFxuICAgICAgICAxMFxuICAgICAgKTtcbiAgICAgIC8vIERhcmsgaW5uZXIgcmltXG4gICAgICB0aGlzLmZyYW1lR2Z4LmxpbmVTdHlsZSgyLCAweDNiMjIxMCwgMC45KTtcbiAgICAgIHRoaXMuZnJhbWVHZnguc3Ryb2tlUmVjdChib2FyZFggLSAxLCBib2FyZFkgLSAxLCBib2FyZFcgKyAyLCBib2FyZEggKyAyKTtcbiAgICB9XG5cbiAgICAvLyBDb29yZGluYXRlIFBsYW5lIEdyaWQsIEF4ZXMsIE9yaWdpbiAmIFF1YWRyYW50cyBJXHUyMDEzSVYgKFNPTCA2Lk1HLjMpXG4gICAgaWYgKHRoaXMuYXhpc0dmeCkge1xuICAgICAgdGhpcy5heGlzR2Z4LmNsZWFyKCk7XG5cbiAgICAgIC8vIFN1YnRsZSBjaGFsayBjZWxsIGdyaWQgbGluZXNcbiAgICAgIHRoaXMuYXhpc0dmeC5saW5lU3R5bGUoMSwgMHhmZmZmZmYsIDAuMDgpO1xuICAgICAgZm9yIChsZXQgYyA9IDE7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCB4ID0gYm9hcmRYICsgYyAqIGNlbGxTaXplO1xuICAgICAgICB0aGlzLmF4aXNHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuYXhpc0dmeC5tb3ZlVG8oeCwgYm9hcmRZKTtcbiAgICAgICAgdGhpcy5heGlzR2Z4LmxpbmVUbyh4LCBib2FyZFkgKyBib2FyZEgpO1xuICAgICAgICB0aGlzLmF4aXNHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgICAgZm9yIChsZXQgciA9IDE7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgICBjb25zdCB5ID0gYm9hcmRZICsgciAqIGNlbGxTaXplO1xuICAgICAgICB0aGlzLmF4aXNHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuYXhpc0dmeC5tb3ZlVG8oYm9hcmRYLCB5KTtcbiAgICAgICAgdGhpcy5heGlzR2Z4LmxpbmVUbyhib2FyZFggKyBib2FyZFcsIHkpO1xuICAgICAgICB0aGlzLmF4aXNHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWluIFggYW5kIFkgYXhlcyBwYXNzaW5nIHRocm91Z2ggY2VudGVyIG9mIG9yaWdpbiBjZWxsIChPUklHSU5fQ09MLCBPUklHSU5fUk9XKVxuICAgICAgY29uc3Qgb3JpZ2luUG9zID0gdGhpcy5jZWxsVG9Xb3JsZChPUklHSU5fQ09MLCBPUklHSU5fUk9XKTtcbiAgICAgIHRoaXMuYXhpc0dmeC5saW5lU3R5bGUoMiwgMHhmMmY3ZTgsIDAuNDIpO1xuICAgICAgLy8gWC1heGlzXG4gICAgICB0aGlzLmF4aXNHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmF4aXNHZngubW92ZVRvKGJvYXJkWCArIDYsIG9yaWdpblBvcy55KTtcbiAgICAgIHRoaXMuYXhpc0dmeC5saW5lVG8oYm9hcmRYICsgYm9hcmRXIC0gNiwgb3JpZ2luUG9zLnkpO1xuICAgICAgdGhpcy5heGlzR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIC8vIFktYXhpc1xuICAgICAgdGhpcy5heGlzR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5heGlzR2Z4Lm1vdmVUbyhvcmlnaW5Qb3MueCwgYm9hcmRZICsgNik7XG4gICAgICB0aGlzLmF4aXNHZngubGluZVRvKG9yaWdpblBvcy54LCBib2FyZFkgKyBib2FyZEggLSA2KTtcbiAgICAgIHRoaXMuYXhpc0dmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIEF4aXMgYXJyb3doZWFkc1xuICAgICAgY29uc3QgYXJyb3cgPSBNYXRoLm1heCg1LCBNYXRoLnJvdW5kKGNlbGxTaXplICogMC4xNikpO1xuICAgICAgdGhpcy5heGlzR2Z4LmZpbGxTdHlsZSgweGYyZjdlOCwgMC41NSk7XG4gICAgICAvLyArWCBhcnJvd1xuICAgICAgdGhpcy5heGlzR2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgICAgYm9hcmRYICsgYm9hcmRXIC0gMyxcbiAgICAgICAgb3JpZ2luUG9zLnksXG4gICAgICAgIGJvYXJkWCArIGJvYXJkVyAtIDMgLSBhcnJvdyxcbiAgICAgICAgb3JpZ2luUG9zLnkgLSBhcnJvdyAqIDAuNjUsXG4gICAgICAgIGJvYXJkWCArIGJvYXJkVyAtIDMgLSBhcnJvdyxcbiAgICAgICAgb3JpZ2luUG9zLnkgKyBhcnJvdyAqIDAuNjVcbiAgICAgICk7XG4gICAgICAvLyAtWCBhcnJvd1xuICAgICAgdGhpcy5heGlzR2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgICAgYm9hcmRYICsgMyxcbiAgICAgICAgb3JpZ2luUG9zLnksXG4gICAgICAgIGJvYXJkWCArIDMgKyBhcnJvdyxcbiAgICAgICAgb3JpZ2luUG9zLnkgLSBhcnJvdyAqIDAuNjUsXG4gICAgICAgIGJvYXJkWCArIDMgKyBhcnJvdyxcbiAgICAgICAgb3JpZ2luUG9zLnkgKyBhcnJvdyAqIDAuNjVcbiAgICAgICk7XG4gICAgICAvLyArWSBhcnJvd1xuICAgICAgdGhpcy5heGlzR2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgICAgb3JpZ2luUG9zLngsXG4gICAgICAgIGJvYXJkWSArIDMsXG4gICAgICAgIG9yaWdpblBvcy54IC0gYXJyb3cgKiAwLjY1LFxuICAgICAgICBib2FyZFkgKyAzICsgYXJyb3csXG4gICAgICAgIG9yaWdpblBvcy54ICsgYXJyb3cgKiAwLjY1LFxuICAgICAgICBib2FyZFkgKyAzICsgYXJyb3dcbiAgICAgICk7XG4gICAgICAvLyAtWSBhcnJvd1xuICAgICAgdGhpcy5heGlzR2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgICAgb3JpZ2luUG9zLngsXG4gICAgICAgIGJvYXJkWSArIGJvYXJkSCAtIDMsXG4gICAgICAgIG9yaWdpblBvcy54IC0gYXJyb3cgKiAwLjY1LFxuICAgICAgICBib2FyZFkgKyBib2FyZEggLSAzIC0gYXJyb3csXG4gICAgICAgIG9yaWdpblBvcy54ICsgYXJyb3cgKiAwLjY1LFxuICAgICAgICBib2FyZFkgKyBib2FyZEggLSAzIC0gYXJyb3dcbiAgICAgICk7XG5cbiAgICAgIC8vIE9yaWdpbiBkb3RcbiAgICAgIHRoaXMuYXhpc0dmeC5maWxsU3R5bGUoMHhmZmUwNjYsIDAuNjUpO1xuICAgICAgdGhpcy5heGlzR2Z4LmZpbGxDaXJjbGUob3JpZ2luUG9zLngsIG9yaWdpblBvcy55LCBNYXRoLm1heCgzLCBjZWxsU2l6ZSAqIDAuMSkpO1xuXG4gICAgICAvLyBTdWJ0bGUgcXVhZHJhbnQgd2F0ZXJtYXJrcyBJLCBJSSwgSUlJLCBJVlxuICAgICAgY29uc3QgcXVhZEZvbnRTaXplID0gTWF0aC5tYXgoMTgsIE1hdGgucm91bmQoY2VsbFNpemUgKiAwLjg1KSk7XG4gICAgICBjb25zdCBxdWFkU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtxdWFkRm9udFNpemV9cHhgLFxuICAgICAgICBjb2xvcjogJyNlOGY1ZTknLFxuICAgICAgfTtcbiAgICAgIGNvbnN0IHF1YWREZWZzOiBBcnJheTx7IGxhYmVsOiBzdHJpbmc7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9PiA9IFtcbiAgICAgICAgeyBsYWJlbDogJ0knLCBjb2w6IE9SSUdJTl9DT0wgKyA1LCByb3c6IE9SSUdJTl9ST1cgLSAzLjUgfSxcbiAgICAgICAgeyBsYWJlbDogJ0lJJywgY29sOiBPUklHSU5fQ09MIC0gNSwgcm93OiBPUklHSU5fUk9XIC0gMy41IH0sXG4gICAgICAgIHsgbGFiZWw6ICdJSUknLCBjb2w6IE9SSUdJTl9DT0wgLSA1LCByb3c6IE9SSUdJTl9ST1cgKyAzLjUgfSxcbiAgICAgICAgeyBsYWJlbDogJ0lWJywgY29sOiBPUklHSU5fQ09MICsgNSwgcm93OiBPUklHSU5fUk9XICsgMy41IH0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBxIG9mIHF1YWREZWZzKSB7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuY2VsbFRvV29ybGQocS5jb2wsIHEucm93KTtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQocG9zLngsIHBvcy55LCBxLmxhYmVsLCBxdWFkU3R5bGUpXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgICAgLnNldEFscGhhKDAuMTQpXG4gICAgICAgICAgLnNldERlcHRoKDMpO1xuICAgICAgICB0aGlzLmF4aXNMYWJlbHMucHVzaCh0KTtcbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIGF4aXMgbGFiZWxzICh4LCB5LCBhbmQgdGljayBudW1iZXJzIGV2ZXJ5IDIgdW5pdHMpXG4gICAgICBjb25zdCB0aWNrU2l6ZSA9IE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKGNlbGxTaXplICogMC4yNykpO1xuICAgICAgY29uc3QgdGlja1N0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHt0aWNrU2l6ZX1weGAsXG4gICAgICAgIGNvbG9yOiAnI2UzZjJlNicsXG4gICAgICB9O1xuXG4gICAgICBjb25zdCB4TGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoYm9hcmRYICsgYm9hcmRXIC0gMTAsIG9yaWdpblBvcy55IC0gdGlja1NpemUgKiAwLjksICd4Jywge1xuICAgICAgICAgIC4uLnRpY2tTdHlsZSxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjYyKVxuICAgICAgICAuc2V0RGVwdGgoMyk7XG4gICAgICBjb25zdCB5TGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQob3JpZ2luUG9zLnggKyB0aWNrU2l6ZSAqIDAuOCwgYm9hcmRZICsgMTAsICd5Jywge1xuICAgICAgICAgIC4uLnRpY2tTdHlsZSxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgICAuc2V0QWxwaGEoMC42MilcbiAgICAgICAgLnNldERlcHRoKDMpO1xuICAgICAgdGhpcy5heGlzTGFiZWxzLnB1c2goeExibCwgeUxibCk7XG5cbiAgICAgIGlmIChjZWxsU2l6ZSA+PSAyNCkge1xuICAgICAgICBmb3IgKGxldCBkeCA9IC04OyBkeCA8PSA4OyBkeCArPSAyKSB7XG4gICAgICAgICAgaWYgKGR4ID09PSAwKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBwID0gdGhpcy5jZWxsVG9Xb3JsZChPUklHSU5fQ09MICsgZHgsIE9SSUdJTl9ST1cpO1xuICAgICAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAgICAgLnRleHQocC54LCBwLnkgKyBjZWxsU2l6ZSAqIDAuMzQsIFN0cmluZyhkeCksIHRpY2tTdHlsZSlcbiAgICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgICAgICAgLnNldEFscGhhKDAuMzYpXG4gICAgICAgICAgICAuc2V0RGVwdGgoMyk7XG4gICAgICAgICAgdGhpcy5heGlzTGFiZWxzLnB1c2godCk7XG4gICAgICAgIH1cbiAgICAgICAgZm9yIChsZXQgZHkgPSAtNDsgZHkgPD0gNDsgZHkgKz0gMikge1xuICAgICAgICAgIGlmIChkeSA9PT0gMCkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcCA9IHRoaXMuY2VsbFRvV29ybGQoT1JJR0lOX0NPTCwgT1JJR0lOX1JPVyAtIGR5KTtcbiAgICAgICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgICAgIC50ZXh0KHAueCArIGNlbGxTaXplICogMC4zMiwgcC55LCBTdHJpbmcoZHkpLCB0aWNrU3R5bGUpXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgICAgIC5zZXRBbHBoYSgwLjM2KVxuICAgICAgICAgICAgLnNldERlcHRoKDMpO1xuICAgICAgICAgIHRoaXMuYXhpc0xhYmVscy5wdXNoKHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBUb3AgQ2hhbGtib2FyZCBIVUQgKG5vbi1vdmVybGFwcGluZyAzLXRyYWNrIGxheW91dClcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMwKTtcbiAgICB0aGlzLmh1ZEJnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQodGhpcy5odWRCZ0dmeCk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICBjb2xvcjogJyNmZmUwNjYnLFxuICAgICAgc3Ryb2tlOiAnIzEwMjQxYicsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSk7XG5cbiAgICB0aGlzLmJlc3RUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnQkVTVCAwJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNjOGU2ZDAnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zdHJlYWtCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZhZTQyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzEwMjQxYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnNvbEJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVkEgU09MIDYuQ0UuMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjYThlNmNmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzE2MzgyOScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5lcXVhdGlvblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJy00ICsgNyA9ID8nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMGQyMjE4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuc2NvcmVUZXh0LFxuICAgICAgdGhpcy5iZXN0VGV4dCxcbiAgICAgIHRoaXMuc3RyZWFrQmFkZ2UsXG4gICAgICB0aGlzLnNvbEJhZGdlVGV4dCxcbiAgICAgIHRoaXMuZXF1YXRpb25UZXh0LFxuICAgIF0pO1xuXG4gICAgdGhpcy5oZWFydEljb25zID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNQVhfTElWRVM7IGkrKykge1xuICAgICAgY29uc3QgaCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdoZWFydF9pY29uJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLmhlYXJ0SWNvbnMucHVzaChoKTtcbiAgICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChoKTtcbiAgICB9XG5cbiAgICAvLyBUYWN0aWxlIE11dGUgQnV0dG9uXG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlggT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuYWRkKFt0aGlzLm11dGVCdG5CZywgdGhpcy5tdXRlQnRuVGV4dF0pO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTM4LCAtMTgsIDc2LCAzNiksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnNcbiAgICApO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5pbnB1dCEuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICB0aGlzLnNvdW5kTWdyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBub3dNdXRlZCA9IHRoaXMuc291bmRNZ3IudG9nZ2xlTXV0ZSgpO1xuICAgICAgdm9pZCBzdG9yYWdlU2V0KCdtdXRlZCcsIG5vd011dGVkKTtcbiAgICAgIGlmICghbm93TXV0ZWQpIHRoaXMuc291bmRNZ3IucGxheVNmeCgnc2Z4X2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLnJlZnJlc2hNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMubXV0ZUJ0bkNvbnRhaW5lcik7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgdGhpcy5sYXlvdXRIdWQoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLnJlZnJlc2hNdXRlQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBodWRIZWlnaHQgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3aWR0aCA8IDc2MDtcbiAgICBjb25zdCBzYWZlWCA9IGNvbXBhY3QgPyAxMiA6IDIwO1xuXG4gICAgaWYgKHRoaXMuaHVkQmdHZngpIHtcbiAgICAgIHRoaXMuaHVkQmdHZnguY2xlYXIoKTtcbiAgICAgIC8vIENoYWxrYm9hcmQgdG9wIGJhclxuICAgICAgdGhpcy5odWRCZ0dmeC5maWxsU3R5bGUoMHgxNjM4MjksIDAuOTYpO1xuICAgICAgdGhpcy5odWRCZ0dmeC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaHVkSGVpZ2h0KTtcbiAgICAgIC8vIFdhcm0gd29vZGVuIHRyaW0gdW5kZXJsaW5lXG4gICAgICB0aGlzLmh1ZEJnR2Z4LmZpbGxTdHlsZSgweDhkNTcyYSwgMSk7XG4gICAgICB0aGlzLmh1ZEJnR2Z4LmZpbGxSZWN0KDAsIGh1ZEhlaWdodCAtIDUsIHdpZHRoLCA1KTtcbiAgICAgIHRoaXMuaHVkQmdHZnguZmlsbFN0eWxlKDB4Yzk4YTRiLCAwLjkpO1xuICAgICAgdGhpcy5odWRCZ0dmeC5maWxsUmVjdCgwLCBodWRIZWlnaHQgLSA1LCB3aWR0aCwgMik7XG5cbiAgICAgIC8vIENlbnRlciBlcXVhdGlvbiBjaGFsayBmcmFtZVxuICAgICAgY29uc3QgZXFCb3hXID0gTWF0aC5taW4oY29tcGFjdCA/IHdpZHRoICogMC40OCA6IDUyMCwgd2lkdGggKiAwLjUyKTtcbiAgICAgIGNvbnN0IGVxQm94SCA9IGh1ZEhlaWdodCAtIDE2O1xuICAgICAgY29uc3QgZXFCb3hYID0gKHdpZHRoIC0gZXFCb3hXKSAvIDI7XG4gICAgICBjb25zdCBlcUJveFkgPSA2O1xuICAgICAgdGhpcy5odWRCZ0dmeC5maWxsU3R5bGUoMHgxZjRiMzcsIDEpO1xuICAgICAgdGhpcy5odWRCZ0dmeC5maWxsUm91bmRlZFJlY3QoZXFCb3hYLCBlcUJveFksIGVxQm94VywgZXFCb3hILCAxMCk7XG4gICAgICB0aGlzLmh1ZEJnR2Z4LmxpbmVTdHlsZSgyLCAweDhmZDNhOCwgMC41KTtcbiAgICAgIHRoaXMuaHVkQmdHZnguc3Ryb2tlUm91bmRlZFJlY3QoZXFCb3hYLCBlcUJveFksIGVxQm94VywgZXFCb3hILCAxMCk7XG4gICAgfVxuXG4gICAgLy8gTGVmdCB0cmFjazogU2NvcmUsIEJlc3QsIFN0cmVha1xuICAgIGNvbnN0IHNjb3JlRm9udCA9IGNvbXBhY3QgPyAxOCA6IDI0O1xuICAgIGNvbnN0IHN1YkZvbnQgPSBjb21wYWN0ID8gMTIgOiAxNDtcbiAgICB0aGlzLnNjb3JlVGV4dFxuICAgICAgPy5zZXRGb250U2l6ZShgJHtzY29yZUZvbnR9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKHNhZmVYLCBNYXRoLnJvdW5kKGh1ZEhlaWdodCAqIDAuMTQpKTtcbiAgICB0aGlzLmJlc3RUZXh0XG4gICAgICA/LnNldEZvbnRTaXplKGAke3N1YkZvbnR9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKHNhZmVYLCBNYXRoLnJvdW5kKGh1ZEhlaWdodCAqIDAuNTYpKTtcbiAgICB0aGlzLnN0cmVha0JhZGdlXG4gICAgICA/LnNldEZvbnRTaXplKGAke2NvbXBhY3QgPyAxMiA6IDE1fXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbihcbiAgICAgICAgc2FmZVggKyAoY29tcGFjdCA/IDY4IDogODQpLFxuICAgICAgICBNYXRoLnJvdW5kKGh1ZEhlaWdodCAqIDAuNTUpXG4gICAgICApO1xuXG4gICAgLy8gQ2VudGVyIHRyYWNrOiBTT0wgdGFnICsgRXF1YXRpb24gKGd1YXJhbnRlZWQgbm9uLW92ZXJsYXBwaW5nIG9uIGNvbXBhY3QvbW9iaWxlIHZpZXdwb3J0cylcbiAgICBjb25zdCBzaG9ydEh1ZCA9IGh1ZEhlaWdodCA8IDg0O1xuICAgIHRoaXMuc29sQmFkZ2VUZXh0XG4gICAgICA/LnNldEZvbnRTaXplKGAke3Nob3J0SHVkIHx8IGNvbXBhY3QgPyAxMCA6IDEyfXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIHNob3J0SHVkID8gMTMgOiAxNik7XG4gICAgdGhpcy5lcXVhdGlvblRleHQ/LnNldFBvc2l0aW9uKFxuICAgICAgd2lkdGggLyAyLFxuICAgICAgTWF0aC5yb3VuZChodWRIZWlnaHQgKiAoc2hvcnRIdWQgPyAwLjYyIDogMC41OCkpXG4gICAgKTtcbiAgICB0aGlzLmZpdEVxdWF0aW9uVGV4dCgpO1xuXG4gICAgLy8gUmlnaHQgdHJhY2s6IE11dGUgYnV0dG9uICsgSGVhcnRzXG4gICAgY29uc3QgbXV0ZVcgPSBjb21wYWN0ID8gNjIgOiA3NjtcbiAgICBjb25zdCBtdXRlSCA9IGNvbXBhY3QgPyAzMCA6IDM0O1xuICAgIGNvbnN0IG11dGVYID0gd2lkdGggLSBzYWZlWCAtIG11dGVXIC8gMjtcbiAgICBjb25zdCBtdXRlWSA9IE1hdGgucm91bmQoKGh1ZEhlaWdodCAtIDUpIC8gMik7XG4gICAgaWYgKHRoaXMubXV0ZUJ0bkNvbnRhaW5lciAmJiB0aGlzLm11dGVCdG5CZyAmJiB0aGlzLm11dGVCdG5UZXh0KSB7XG4gICAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0Rm9udFNpemUoYCR7Y29tcGFjdCA/IDEyIDogMTR9cHhgKTtcbiAgICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5pbnB1dD8uaGl0QXJlYT8uc2V0VG8/LihcbiAgICAgICAgLW11dGVXIC8gMixcbiAgICAgICAgLW11dGVIIC8gMixcbiAgICAgICAgbXV0ZVcsXG4gICAgICAgIG11dGVIXG4gICAgICApO1xuICAgICAgdGhpcy5yZWZyZXNoTXV0ZUJ1dHRvbigpO1xuICAgIH1cblxuICAgIGNvbnN0IGhlYXJ0U2l6ZSA9IGNvbXBhY3QgPyAyMiA6IDI4O1xuICAgIGNvbnN0IGhlYXJ0R2FwID0gY29tcGFjdCA/IDI1IDogMzM7XG4gICAgY29uc3QgaGVhcnRzUmlnaHRFZGdlID0gbXV0ZVggLSBtdXRlVyAvIDIgLSAoY29tcGFjdCA/IDE0IDogMjApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5oZWFydEljb25zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBoeCA9IGhlYXJ0c1JpZ2h0RWRnZSAtIChNQVhfTElWRVMgLSAxIC0gaSkgKiBoZWFydEdhcCAtIGhlYXJ0U2l6ZSAvIDI7XG4gICAgICB0aGlzLmhlYXJ0SWNvbnNbaV1cbiAgICAgICAgLnNldFBvc2l0aW9uKGh4LCBtdXRlWSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKGhlYXJ0U2l6ZSwgaGVhcnRTaXplKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpdEVxdWF0aW9uVGV4dCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZXF1YXRpb25UZXh0KSByZXR1cm47XG4gICAgY29uc3QgeyB3aWR0aCwgaHVkSGVpZ2h0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjb21wYWN0ID0gd2lkdGggPCA3NjA7XG4gICAgY29uc3Qgc2hvcnRIdWQgPSBodWRIZWlnaHQgPCA4NDtcbiAgICBjb25zdCBtYXhCb3hXID0gTWF0aC5taW4oY29tcGFjdCA/IHdpZHRoICogMC40NSA6IDQ5Miwgd2lkdGggKiAwLjQ5KTtcbiAgICBjb25zdCBtYXhFcUggPSBzaG9ydEh1ZCA/IDI4IDogNDI7XG4gICAgbGV0IHNpemUgPSBzaG9ydEh1ZCA/IDIyIDogY29tcGFjdCA/IDI0IDogMzQ7XG4gICAgdGhpcy5lcXVhdGlvblRleHQuc2V0Rm9udFNpemUoYCR7c2l6ZX1weGApO1xuICAgIHdoaWxlIChcbiAgICAgICh0aGlzLmVxdWF0aW9uVGV4dC53aWR0aCA+IG1heEJveFcgfHwgdGhpcy5lcXVhdGlvblRleHQuaGVpZ2h0ID4gbWF4RXFIKSAmJlxuICAgICAgc2l6ZSA+IDEzXG4gICAgKSB7XG4gICAgICBzaXplIC09IDI7XG4gICAgICB0aGlzLmVxdWF0aW9uVGV4dC5zZXRGb250U2l6ZShgJHtzaXplfXB4YCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubXV0ZUJ0bkJnIHx8ICF0aGlzLm11dGVCdG5UZXh0KSByZXR1cm47XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMubGF5b3V0LndpZHRoIDwgNzYwO1xuICAgIGNvbnN0IHcgPSBjb21wYWN0ID8gNjIgOiA3NjtcbiAgICBjb25zdCBoID0gY29tcGFjdCA/IDMwIDogMzQ7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kTWdyLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZShtdXRlZCA/IDB4NmIzYTNhIDogMHgyZDdhNGYsIDEpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDIsIG11dGVkID8gMHhlMDhlOGUgOiAweDliZTViOCwgMC45KTtcbiAgICB0aGlzLm11dGVCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEVEJyA6ICdTT1VORCcpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmVUZXh0Py5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5iZXN0VGV4dD8uc2V0VGV4dChgQkVTVCAke01hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKX1gKTtcbiAgICBpZiAodGhpcy5zdHJlYWsgPj0gMikge1xuICAgICAgdGhpcy5zdHJlYWtCYWRnZT8uc2V0VGV4dChgU1RSRUFLIFx1MDBENyR7dGhpcy5zdHJlYWt9YCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdHJlYWtCYWRnZT8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmN1cnJlbnRQcm9ibGVtKSB7XG4gICAgICB0aGlzLnNvbEJhZGdlVGV4dD8uc2V0VGV4dChcbiAgICAgICAgdGhpcy5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICAgICA/ICdWSVJHSU5JQSBHUkFERSA2IE1BVEggU09McydcbiAgICAgICAgICA6IGBWQSBTT0wgJHt0aGlzLmN1cnJlbnRQcm9ibGVtLnNvbH0gIFx1MjAyMiAgTFZMICR7dGhpcy5sZXZlbH1gXG4gICAgICApO1xuICAgICAgdGhpcy5lcXVhdGlvblRleHQ/LnNldFRleHQoXG4gICAgICAgIHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gJ1JFQURZIFRPIFNPTFZFPycgOiB0aGlzLmN1cnJlbnRQcm9ibGVtLnByb21wdFxuICAgICAgKTtcbiAgICAgIHRoaXMuZml0RXF1YXRpb25UZXh0KCk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5oZWFydEljb25zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhbGl2ZSA9IGkgPCB0aGlzLmxpdmVzO1xuICAgICAgdGhpcy5oZWFydEljb25zW2ldLnNldEFscGhhKGFsaXZlID8gMSA6IDAuMjIpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gVG9hc3QgRWR1Y2F0aW9uYWwgSGludCBCYW5uZXJcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgY3JlYXRlVG9hc3QoKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50b2FzdEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRvYXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY4ZTEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLmFkZChbdGhpcy50b2FzdEJnLCB0aGlzLnRvYXN0VGV4dF0pO1xuICAgIHRoaXMudG9hc3RDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBjb2xvckhleCA9IDB4YzYzZjNmLCBkdXJhdGlvbiA9IDIuNik6IHZvaWQge1xuICAgIGlmICghdGhpcy50b2FzdENvbnRhaW5lciB8fCAhdGhpcy50b2FzdEJnIHx8ICF0aGlzLnRvYXN0VGV4dCkgcmV0dXJuO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLmxheW91dC53aWR0aCA8IDcwMDtcbiAgICB0aGlzLnRvYXN0VGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnKS5zZXRUZXh0KG1lc3NhZ2UpO1xuICAgIGNvbnN0IHBhZFggPSAxODtcbiAgICBjb25zdCBwYWRZID0gODtcbiAgICBjb25zdCB3ID0gTWF0aC5taW4odGhpcy5sYXlvdXQud2lkdGggLSAyOCwgdGhpcy50b2FzdFRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgY29uc3QgaCA9IHRoaXMudG9hc3RUZXh0LmhlaWdodCArIHBhZFkgKiAyO1xuXG4gICAgdGhpcy50b2FzdEJnLmNsZWFyKCk7XG4gICAgdGhpcy50b2FzdEJnLmZpbGxTdHlsZShjb2xvckhleCwgMC45NCk7XG4gICAgdGhpcy50b2FzdEJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIHRoaXMudG9hc3RCZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuNzUpO1xuICAgIHRoaXMudG9hc3RCZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuXG4gICAgdGhpcy50b2FzdENvbnRhaW5lclxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LndpZHRoIC8gMiwgdGhpcy5sYXlvdXQuYm9hcmRZICsgaCAvIDIgKyA4KVxuICAgICAgLnNldEFscGhhKDEpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gVGl0bGUgJiBHYW1lIE92ZXIgT3ZlcmxheXMgKEluLUNhbnZhcyBDaGFsa2JvYXJkIEFlc3RoZXRpYylcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgY3JlYXRlVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuZGVzdHJveVRpdGxlT3ZlcmxheSgpO1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgaHVkSGVpZ2h0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjeCA9IHdpZHRoIC8gMjtcbiAgICBjb25zdCBjeSA9IGh1ZEhlaWdodCArIChoZWlnaHQgLSBodWRIZWlnaHQpIC8gMjtcbiAgICBjb25zdCBjb21wYWN0ID0gd2lkdGggPCA3MjAgfHwgaGVpZ2h0IDwgNDgwO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3aWR0aCAtIDMyLCBjb21wYWN0ID8gNDQwIDogNTgwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGhlaWdodCAtIGh1ZEhlaWdodCAtIDI4LCBjb21wYWN0ID8gMjUwIDogMzAwKTtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpLnNldERlcHRoKDQwKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgLy8gU29mdCBiYWNrZHJvcCBkaW1cbiAgICBiZy5maWxsU3R5bGUoMHgwYzFmMTcsIDAuNDIpO1xuICAgIGJnLmZpbGxSZWN0KC1jeCwgLWN5LCB3aWR0aCwgaGVpZ2h0KTtcbiAgICAvLyBXb29kZW4gY2hhbGtib2FyZCBwbGFxdWVcbiAgICBiZy5maWxsU3R5bGUoMHg4ZDU3MmEsIDEpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyIC0gOCwgLWNhcmRIIC8gMiAtIDgsIGNhcmRXICsgMTYsIGNhcmRIICsgMTYsIDE4KTtcbiAgICBiZy5maWxsU3R5bGUoMHgxYjQ1MzIsIDAuOTgpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEyKTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHg5Y2UzYjgsIDAuNTUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIgKyA0LCAtY2FyZEggLyAyICsgNCwgY2FyZFcgLSA4LCBjYXJkSCAtIDgsIDEwKTtcblxuICAgIGNvbnN0IHRpdGxlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1jYXJkSCAqIDAuMjgsICdJTlRFR0VSIFNMSVRIRVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICczOHB4JyA6ICc1MnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDY2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzBlMjQxYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzb2xUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWNhcmRIICogMC4wOCwgJ0dyYWRlIDYgTWF0aCAgXHUyMDIyICBWQSBTT0xzIDYuQ0UuMiBcdTIwMjIgNi5OUy4yIFx1MjAyMiA2Lk1HLjMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNhOGU2Y2YnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGluc3RyVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICBjYXJkSCAqIDAuMDgsXG4gICAgICAgIFwiRWF0IHRoZSBpbnRlZ2VyIHRoYXQgc29sdmVzIHRoZSBlcXVhdGlvbiEgQXZvaWQgZHJpZnRpbmcgJy0nIGhhemFyZHMuXCIsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDQ0IH0sXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMTgwIDogMjEwO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDggOiA1NjtcbiAgICBjb25zdCBidG5ZID0gY2FyZEggKiAwLjM7XG4gICAgY29uc3QgcGxheUJ0biA9IHRoaXMuY3JlYXRlQ2hhbGtCdXR0b24oMCwgYnRuWSwgYnRuVywgYnRuSCwgJ1BMQVknLCAweDJlY2M3MSwgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2JnLCB0aXRsZVR4dCwgc29sVHh0LCBpbnN0clR4dCwgcGxheUJ0bl0pO1xuICAgIGNvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBjb250YWluZXI7XG4gIH1cblxuICBwcml2YXRlIGRlc3Ryb3lUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5kZXN0cm95KHRydWUpO1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkgPSB1bmRlZmluZWQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5kZXN0cm95R2FtZU92ZXJPdmVybGF5KCk7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCBodWRIZWlnaHQgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGN4ID0gd2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gaHVkSGVpZ2h0ICsgKGhlaWdodCAtIGh1ZEhlaWdodCkgLyAyO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3aWR0aCA8IDcyMCB8fCBoZWlnaHQgPCA0ODA7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHdpZHRoIC0gMzIsIGNvbXBhY3QgPyA0MjAgOiA1MDApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaGVpZ2h0IC0gaHVkSGVpZ2h0IC0gMjgsIGNvbXBhY3QgPyAyNzAgOiAzMjApO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBjeSkuc2V0RGVwdGgoNDUpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgwYjFhMTMsIDAuNTUpO1xuICAgIGJnLmZpbGxSZWN0KC1jeCwgLWN5LCB3aWR0aCwgaGVpZ2h0KTtcbiAgICBiZy5maWxsU3R5bGUoMHg4ZDU3MmEsIDEpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyIC0gOCwgLWNhcmRIIC8gMiAtIDgsIGNhcmRXICsgMTYsIGNhcmRIICsgMTYsIDE4KTtcbiAgICBiZy5maWxsU3R5bGUoMHgxYjQ1MzIsIDAuOTgpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEyKTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHhmZmUwNjYsIDAuNjUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIgKyA0LCAtY2FyZEggLyAyICsgNCwgY2FyZFcgLSA4LCBjYXJkSCAtIDgsIDEwKTtcblxuICAgIGNvbnN0IGhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWNhcmRIICogMC4zNCwgJ0dBTUUgT1ZFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzM0cHgnIDogJzQ0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZjc2NzUnLFxuICAgICAgICBzdHJva2U6ICcjMGUyNDFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHJlYXNvblR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtY2FyZEggKiAwLjE3LCB0aGlzLmdhbWVPdmVyUmVhc29uLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmVhYTcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN0YXRzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICBjYXJkSCAqIDAuMDQsXG4gICAgICAgIGBGaW5hbCBTY29yZTogJHt0aGlzLnNjb3JlfSAgIFx1MjAyMiAgIEJlc3Q6ICR7dGhpcy5oaWdoU2NvcmV9XFxuRXF1YXRpb25zIFNvbHZlZDogJHt0aGlzLmVxdWF0aW9uc1NvbHZlZH0gICBcdTIwMjIgICBCZXN0IFN0cmVhazogJHt0aGlzLmJlc3RTdHJlYWt9YCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMTkwIDogMjIwO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDggOiA1NDtcbiAgICBjb25zdCByZXRyeUJ0biA9IHRoaXMuY3JlYXRlQ2hhbGtCdXR0b24oXG4gICAgICAwLFxuICAgICAgY2FyZEggKiAwLjMxLFxuICAgICAgYnRuVyxcbiAgICAgIGJ0bkgsXG4gICAgICAnUExBWSBBR0FJTicsXG4gICAgICAweDJlY2M3MSxcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgY29udGFpbmVyLmFkZChbYmcsIGhlYWRpbmcsIHJlYXNvblR4dCwgc3RhdHNUeHQsIHJldHJ5QnRuXSk7XG4gICAgY29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheSA9IGNvbnRhaW5lcjtcbiAgfVxuXG4gIHByaXZhdGUgZGVzdHJveUdhbWVPdmVyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5nYW1lT3Zlck92ZXJsYXkpIHtcbiAgICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LmRlc3Ryb3kodHJ1ZSk7XG4gICAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheSA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNoYWxrQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYnRuID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdCdG4gPSAoY29sb3I6IG51bWJlciwgcHJlc3NlZCA9IGZhbHNlKSA9PiB7XG4gICAgICBnLmNsZWFyKCk7XG4gICAgICAvLyBEcm9wIHNoYWRvd1xuICAgICAgZy5maWxsU3R5bGUoMHgwZDIyMTgsIDAuNyk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiArIChwcmVzc2VkID8gMiA6IDUpLCB3LCBoLCAxNCk7XG4gICAgICAvLyBCdXR0b24gYm9keVxuICAgICAgZy5maWxsU3R5bGUoY29sb3IsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyAocHJlc3NlZCA/IDIgOiAwKSwgdywgaCwgMTQpO1xuICAgICAgZy5saW5lU3R5bGUoMywgMHhmZmZmZmYsIDAuOSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiArIDEsIC1oIC8gMiArIChwcmVzc2VkID8gMyA6IDEpLCB3IC0gMiwgaCAtIDIsIDEzKTtcbiAgICB9O1xuICAgIGRyYXdCdG4oZmlsbENvbG9yKTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzEwM2IyMicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBidG4uYWRkKFtnLCB0eHRdKTtcbiAgICBidG4uc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC13IC8gMiwgLWggLyAyLCB3LCBoKSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWluc1xuICAgICk7XG4gICAgYnRuLmlucHV0IS5jdXJzb3IgPSAncG9pbnRlcic7XG4gICAgYnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGRyYXdCdG4oMHgzZWUwODIpO1xuICAgICAgYnRuLnNldFNjYWxlKDEuMDQpO1xuICAgIH0pO1xuICAgIGJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGRyYXdCdG4oZmlsbENvbG9yKTtcbiAgICAgIGJ0bi5zZXRTY2FsZSgxLjApO1xuICAgIH0pO1xuICAgIGJ0bi5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICBkcmF3QnRuKDB4MjdhZTYwLCB0cnVlKTtcbiAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheVNmeCgnc2Z4X2NsaWNrJywgMC41NSk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgcmV0dXJuIGJ0bjtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gTGl2ZSBEZW1vIFNuYWtlIG9uIFRpdGxlIFNjcmVlblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBpbml0RGVtb1NuYWtlKCk6IHZvaWQge1xuICAgIHRoaXMuZGVtb1BhdGggPSBbXG4gICAgICB7IGNvbDogT1JJR0lOX0NPTCwgcm93OiBPUklHSU5fUk9XIH0sXG4gICAgICB7IGNvbDogT1JJR0lOX0NPTCAtIDEsIHJvdzogT1JJR0lOX1JPVyB9LFxuICAgICAgeyBjb2w6IE9SSUdJTl9DT0wgLSAyLCByb3c6IE9SSUdJTl9ST1cgfSxcbiAgICAgIHsgY29sOiBPUklHSU5fQ09MIC0gMywgcm93OiBPUklHSU5fUk9XIH0sXG4gICAgXTtcbiAgICB0aGlzLnNuYWtlID0gdGhpcy5kZW1vUGF0aC5tYXAoKHApID0+ICh7IC4uLnAgfSkpO1xuICAgIHRoaXMucHJldlNuYWtlID0gdGhpcy5kZW1vUGF0aC5tYXAoKHApID0+ICh7IC4uLnAgfSkpO1xuICAgIHRoaXMuZGlyZWN0aW9uID0gJ3JpZ2h0JztcbiAgICB0aGlzLnN5bmNTbmFrZVNwcml0ZXMoMSk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBEZW1vU25ha2UoKTogdm9pZCB7XG4gICAgdGhpcy5wcmV2U25ha2UgPSB0aGlzLnNuYWtlLm1hcCgocCkgPT4gKHsgLi4ucCB9KSk7XG4gICAgY29uc3QgaGVhZCA9IHRoaXMuc25ha2VbMF07XG4gICAgLy8gT3JiaXQgbmVhdGx5IGFyb3VuZCB0aGUgY2VudGVyIG9mIHRoZSBjb29yZGluYXRlIHBsYW5lXG4gICAgY29uc3QgbWluQyA9IE9SSUdJTl9DT0wgLSA1O1xuICAgIGNvbnN0IG1heEMgPSBPUklHSU5fQ09MICsgNTtcbiAgICBjb25zdCBtaW5SID0gT1JJR0lOX1JPVyAtIDM7XG4gICAgY29uc3QgbWF4UiA9IE9SSUdJTl9ST1cgKyAzO1xuICAgIGlmICh0aGlzLmRpcmVjdGlvbiA9PT0gJ3JpZ2h0JyAmJiBoZWFkLmNvbCA+PSBtYXhDKSB0aGlzLmRpcmVjdGlvbiA9ICdkb3duJztcbiAgICBlbHNlIGlmICh0aGlzLmRpcmVjdGlvbiA9PT0gJ2Rvd24nICYmIGhlYWQucm93ID49IG1heFIpIHRoaXMuZGlyZWN0aW9uID0gJ2xlZnQnO1xuICAgIGVsc2UgaWYgKHRoaXMuZGlyZWN0aW9uID09PSAnbGVmdCcgJiYgaGVhZC5jb2wgPD0gbWluQykgdGhpcy5kaXJlY3Rpb24gPSAndXAnO1xuICAgIGVsc2UgaWYgKHRoaXMuZGlyZWN0aW9uID09PSAndXAnICYmIGhlYWQucm93IDw9IG1pblIpIHRoaXMuZGlyZWN0aW9uID0gJ3JpZ2h0JztcblxuICAgIGNvbnN0IGQgPSBESVJfREVMVEFTW3RoaXMuZGlyZWN0aW9uXTtcbiAgICBjb25zdCBuZXh0SGVhZCA9IHsgY29sOiBoZWFkLmNvbCArIGQuZGMsIHJvdzogaGVhZC5yb3cgKyBkLmRyIH07XG4gICAgdGhpcy5zbmFrZS51bnNoaWZ0KG5leHRIZWFkKTtcbiAgICB0aGlzLnNuYWtlLnBvcCgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBDb3JlIEdhbWVwbGF5IFN0YXJ0LCBFbnRpdGllcywgU3Bhd25pbmcgJiBDb2xsaXNpb25cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuZGVzdHJveVRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuZGVzdHJveUdhbWVPdmVyT3ZlcmxheSgpO1xuICAgIHRoaXMuY2xlYXJUb2tlbnMoKTtcbiAgICB0aGlzLmNsZWFySGF6YXJkcygpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMuZXF1YXRpb25zU29sdmVkID0gMDtcbiAgICB0aGlzLmxldmVsID0gMTtcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gJyc7XG4gICAgdGhpcy5kaXJRdWV1ZSA9IFtdO1xuICAgIHRoaXMucGVuZGluZ0dyb3d0aCA9IDA7XG4gICAgdGhpcy5zdGVwQWNjdW0gPSAwO1xuICAgIHRoaXMuaHVydEZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuaW52dWxuVGltZXIgPSAwO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDA7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lcj8uc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBTdGFydCBzbmFrZSBjZW50ZXJlZCBuZWFyIG9yaWdpbiBmYWNpbmcgcmlnaHRcbiAgICB0aGlzLmRpcmVjdGlvbiA9ICdyaWdodCc7XG4gICAgdGhpcy5zbmFrZSA9IFtcbiAgICAgIHsgY29sOiBPUklHSU5fQ09MIC0gMiwgcm93OiBPUklHSU5fUk9XIH0sXG4gICAgICB7IGNvbDogT1JJR0lOX0NPTCAtIDMsIHJvdzogT1JJR0lOX1JPVyB9LFxuICAgICAgeyBjb2w6IE9SSUdJTl9DT0wgLSA0LCByb3c6IE9SSUdJTl9ST1cgfSxcbiAgICBdO1xuICAgIHRoaXMucHJldlNuYWtlID0gdGhpcy5zbmFrZS5tYXAoKHApID0+ICh7IC4uLnAgfSkpO1xuICAgIHRoaXMuc3luY1NuYWtlU3ByaXRlcygxKTtcblxuICAgIC8vIFNwYXduIGluaXRpYWwgZXF1YXRpb24gKyB0b2tlbnMgKyBmaXJzdCBkcmlmdGluZyBtaW51cyBoYXphcmRcbiAgICB0aGlzLmN1cnJlbnRQcm9ibGVtID0gZ2VuZXJhdGVQcm9ibGVtKDApO1xuICAgIHRoaXMuc3Bhd25Ub2tlbnNGb3JQcm9ibGVtKHRoaXMuY3VycmVudFByb2JsZW0pO1xuICAgIHRoaXMuZW5zdXJlSGF6YXJkQ291bnQoMSk7XG5cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICBzZXRUb3VjaEdhbWVwYWQodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGdldFN0ZXBJbnRlcnZhbCgpOiBudW1iZXIge1xuICAgIC8vIFJlbGF4ZWQgZWR1Y2F0aW9uYWwgcGFjaW5nOiB+Mi42IGNlbGxzL3NlYyBhdCBMZXZlbCAxLCBnZW50bHkgcmFtcGluZyB1cCB0byB+NC4yIGNlbGxzL3NlY1xuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5taW4oNC4yLCAyLjYgKyB0aGlzLmVxdWF0aW9uc1NvbHZlZCAqIDAuMDgpO1xuICAgIHJldHVybiAxIC8gc3BlZWQ7XG4gIH1cblxuICBwcml2YXRlIGlzQ2VsbE9jY3VwaWVkKFxuICAgIGNvbDogbnVtYmVyLFxuICAgIHJvdzogbnVtYmVyLFxuICAgIGF2b2lkU25ha2VGcm9udCA9IGZhbHNlXG4gICk6IGJvb2xlYW4ge1xuICAgIGlmIChjb2wgPCAwIHx8IGNvbCA+PSBHUklEX0NPTFMgfHwgcm93IDwgMCB8fCByb3cgPj0gR1JJRF9ST1dTKSByZXR1cm4gdHJ1ZTtcbiAgICBmb3IgKGNvbnN0IHNlZyBvZiB0aGlzLnNuYWtlKSB7XG4gICAgICBpZiAoc2VnLmNvbCA9PT0gY29sICYmIHNlZy5yb3cgPT09IHJvdykgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIGlmIChhdm9pZFNuYWtlRnJvbnQgJiYgdGhpcy5zbmFrZS5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBoZWFkID0gdGhpcy5zbmFrZVswXTtcbiAgICAgIGNvbnN0IGQgPSBESVJfREVMVEFTW3RoaXMuZGlyZWN0aW9uXTtcbiAgICAgIC8vIERvbid0IGRyb3AgYSB0b2tlbiBvciBoYXphcmQgcmlnaHQgaW4gZnJvbnQgb2YgdGhlIHNuYWtlJ3Mgbm9zZVxuICAgICAgZm9yIChsZXQgZGlzdCA9IDE7IGRpc3QgPD0gMjsgZGlzdCsrKSB7XG4gICAgICAgIGlmIChoZWFkLmNvbCArIGQuZGMgKiBkaXN0ID09PSBjb2wgJiYgaGVhZC5yb3cgKyBkLmRyICogZGlzdCA9PT0gcm93KSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudG9rZW5zKSB7XG4gICAgICBpZiAodC5jb2wgPT09IGNvbCAmJiB0LnJvdyA9PT0gcm93KSByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMuaGF6YXJkcykge1xuICAgICAgaWYgKGguY29sID09PSBjb2wgJiYgaC5yb3cgPT09IHJvdykgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZEZyZWVDZWxsKGF2b2lkU25ha2VGcm9udCA9IHRydWUsIHByZWZlckVkZ2UgPSBmYWxzZSk6IEdyaWRQb3Mge1xuICAgIGZvciAobGV0IGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgMjAwOyBhdHRlbXB0KyspIHtcbiAgICAgIGxldCBjb2w6IG51bWJlcjtcbiAgICAgIGxldCByb3c6IG51bWJlcjtcbiAgICAgIGlmIChwcmVmZXJFZGdlICYmIGF0dGVtcHQgPCA4MCkge1xuICAgICAgICBjb25zdCBlZGdlID0gYXR0ZW1wdCAlIDQ7XG4gICAgICAgIGlmIChlZGdlID09PSAwKSB7XG4gICAgICAgICAgY29sID0gUGhhc2VyLk1hdGguQmV0d2VlbigxLCBHUklEX0NPTFMgLSAyKTtcbiAgICAgICAgICByb3cgPSAxO1xuICAgICAgICB9IGVsc2UgaWYgKGVkZ2UgPT09IDEpIHtcbiAgICAgICAgICBjb2wgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDEsIEdSSURfQ09MUyAtIDIpO1xuICAgICAgICAgIHJvdyA9IEdSSURfUk9XUyAtIDI7XG4gICAgICAgIH0gZWxzZSBpZiAoZWRnZSA9PT0gMikge1xuICAgICAgICAgIGNvbCA9IDE7XG4gICAgICAgICAgcm93ID0gUGhhc2VyLk1hdGguQmV0d2VlbigxLCBHUklEX1JPV1MgLSAyKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb2wgPSBHUklEX0NPTFMgLSAyO1xuICAgICAgICAgIHJvdyA9IFBoYXNlci5NYXRoLkJldHdlZW4oMSwgR1JJRF9ST1dTIC0gMik7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMSwgR1JJRF9DT0xTIC0gMik7XG4gICAgICAgIHJvdyA9IFBoYXNlci5NYXRoLkJldHdlZW4oMSwgR1JJRF9ST1dTIC0gMik7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuaXNDZWxsT2NjdXBpZWQoY29sLCByb3csIGF2b2lkU25ha2VGcm9udCkpIHtcbiAgICAgICAgcmV0dXJuIHsgY29sLCByb3cgfTtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gRmFsbGJhY2sgbGluZWFyIHNjYW5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGlmICghdGhpcy5pc0NlbGxPY2N1cGllZChjLCByLCBmYWxzZSkpIHJldHVybiB7IGNvbDogYywgcm93OiByIH07XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB7IGNvbDogT1JJR0lOX0NPTCwgcm93OiBPUklHSU5fUk9XIH07XG4gIH1cblxuICBwcml2YXRlIGNsZWFyVG9rZW5zKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRva2Vucykge1xuICAgICAgdC5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICB9XG4gICAgdGhpcy50b2tlbnMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Ub2tlbnNGb3JQcm9ibGVtKHByb2JsZW06IE1hdGhQcm9ibGVtKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclRva2VucygpO1xuICAgIGNvbnN0IGNob2ljZXM6IEFycmF5PHsgbGFiZWw6IHN0cmluZzsgaXNDb3JyZWN0OiBib29sZWFuIH0+ID0gW1xuICAgICAgeyBsYWJlbDogcHJvYmxlbS5hbnN3ZXIsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgLi4ucHJvYmxlbS5kaXN0cmFjdG9ycy5tYXAoKGQpID0+ICh7IGxhYmVsOiBkLCBpc0NvcnJlY3Q6IGZhbHNlIH0pKSxcbiAgICBdO1xuICAgIFBoYXNlci5VdGlscy5BcnJheS5TaHVmZmxlKGNob2ljZXMpO1xuXG4gICAgZm9yIChjb25zdCBjaG9pY2Ugb2YgY2hvaWNlcykge1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZmluZEZyZWVDZWxsKHRydWUsIGZhbHNlKTtcbiAgICAgIGNvbnN0IHBhcnNlZCA9IE51bWJlcihjaG9pY2UubGFiZWwpO1xuICAgICAgY29uc3QgbnVtZXJpY1ZhbHVlID0gTnVtYmVyLmlzRmluaXRlKHBhcnNlZCkgPyBwYXJzZWQgOiBudWxsO1xuXG4gICAgICBsZXQgdGV4dHVyZUtleSA9ICd0b2tlbl96ZXJvJztcbiAgICAgIGlmIChudW1lcmljVmFsdWUgIT09IG51bGwpIHtcbiAgICAgICAgaWYgKG51bWVyaWNWYWx1ZSA+IDApIHRleHR1cmVLZXkgPSAndG9rZW5fcG9zaXRpdmUnO1xuICAgICAgICBlbHNlIGlmIChudW1lcmljVmFsdWUgPCAwKSB0ZXh0dXJlS2V5ID0gJ3Rva2VuX25lZ2F0aXZlJztcbiAgICAgIH1cblxuICAgICAgY29uc3QgcG9zID0gdGhpcy5jZWxsVG9Xb3JsZChjZWxsLmNvbCwgY2VsbC5yb3cpO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHBvcy54LCBwb3MueSkuc2V0RGVwdGgoMTIpO1xuICAgICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0ZXh0dXJlS2V5KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGZvbnRTaXplID0gTWF0aC5tYXgoMTQsIE1hdGgucm91bmQodGhpcy5sYXlvdXQuY2VsbFNpemUgKiAwLjQ0KSk7XG4gICAgICBjb25zdCB0ZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgY2hvaWNlLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGAke2ZvbnRTaXplfXB4YCxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyMxNjI2MWQnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiYWRnZSwgdGV4dF0pO1xuICAgICAgY29uc3QgdG9rZW5TaXplID0gdGhpcy5sYXlvdXQuY2VsbFNpemUgKiAwLjk2O1xuICAgICAgYmFkZ2Uuc2V0RGlzcGxheVNpemUodG9rZW5TaXplLCB0b2tlblNpemUpO1xuXG4gICAgICAvLyBHZW50bGUgcG9wLWluIHNjYWxlXG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMC4yKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgICAgc2NhbGU6IDEsXG4gICAgICAgIGR1cmF0aW9uOiAyMjAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudG9rZW5zLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgICAgY29sOiBjZWxsLmNvbCxcbiAgICAgICAgcm93OiBjZWxsLnJvdyxcbiAgICAgICAgbGFiZWw6IGNob2ljZS5sYWJlbCxcbiAgICAgICAgbnVtZXJpY1ZhbHVlLFxuICAgICAgICBpc0NvcnJlY3Q6IGNob2ljZS5pc0NvcnJlY3QsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmFkZ2UsXG4gICAgICAgIHRleHQsXG4gICAgICAgIGJvYlBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFySGF6YXJkcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5oYXphcmRzKSB7XG4gICAgICBoLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuaGF6YXJkcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVIYXphcmRDb3VudCh0YXJnZXRDb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgd2hpbGUgKHRoaXMuaGF6YXJkcy5sZW5ndGggPCB0YXJnZXRDb3VudCkge1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZmluZEZyZWVDZWxsKHRydWUsIHRydWUpO1xuICAgICAgY29uc3QgZGlycyA9IFtcbiAgICAgICAgeyBkYzogMSwgZHI6IDAgfSxcbiAgICAgICAgeyBkYzogLTEsIGRyOiAwIH0sXG4gICAgICAgIHsgZGM6IDAsIGRyOiAxIH0sXG4gICAgICAgIHsgZGM6IDAsIGRyOiAtMSB9LFxuICAgICAgXTtcbiAgICAgIGNvbnN0IGNob3NlbiA9IFBoYXNlci5VdGlscy5BcnJheS5HZXRSYW5kb20oZGlycyk7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmNlbGxUb1dvcmxkKGNlbGwuY29sLCBjZWxsLnJvdyk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocG9zLngsIHBvcy55LCAnaGF6YXJkX21pbnVzJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNCk7XG4gICAgICBjb25zdCBzaXplID0gdGhpcy5sYXlvdXQuY2VsbFNpemUgKiAwLjkyO1xuICAgICAgc3ByaXRlLnNldERpc3BsYXlTaXplKHNpemUsIHNpemUpO1xuXG4gICAgICB0aGlzLmhhemFyZHMucHVzaCh7XG4gICAgICAgIGlkOiB0aGlzLm5leHRFbnRpdHlJZCsrLFxuICAgICAgICBjb2w6IGNlbGwuY29sLFxuICAgICAgICByb3c6IGNlbGwucm93LFxuICAgICAgICBwcmV2Q29sOiBjZWxsLmNvbCxcbiAgICAgICAgcHJldlJvdzogY2VsbC5yb3csXG4gICAgICAgIGRDb2w6IGNob3Nlbi5kYyxcbiAgICAgICAgZFJvdzogY2hvc2VuLmRyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIG1vdmVBY2N1bTogMCxcbiAgICAgICAgc3BpblNwZWVkOiAoTWF0aC5yYW5kb20oKSA8IDAuNSA/IDEgOiAtMSkgKiAwLjksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbG9jYXRlSGF6YXJkKGg6IEhhemFyZEVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IGNlbGwgPSB0aGlzLmZpbmRGcmVlQ2VsbCh0cnVlLCB0cnVlKTtcbiAgICBoLmNvbCA9IGNlbGwuY29sO1xuICAgIGgucm93ID0gY2VsbC5yb3c7XG4gICAgaC5wcmV2Q29sID0gY2VsbC5jb2w7XG4gICAgaC5wcmV2Um93ID0gY2VsbC5yb3c7XG4gICAgaC5tb3ZlQWNjdW0gPSAwO1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuY2VsbFRvV29ybGQoY2VsbC5jb2wsIGNlbGwucm93KTtcbiAgICBoLnNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBTaW11bGF0aW9uIExvb3AgKGZpeGVkLXN0ZXAgZGV0ZXJtaW5pc3RpYyBmb3IgYm90aCBsaXZlIHBsYXkgJiB3aW5kb3cuZ2FtZS5zaW0pXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wOCk7XG4gICAgdGhpcy5wb2xsSGFyZHdhcmVHYW1lcGFkKCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFVwZGF0ZSBjZWxlYnJhdG9yeSBwYXJ0aWNsZXMgJiBwb3B1cHMgaW4gYWxsIHN0YXRlc1xuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0KTtcblxuICAgIC8vIFVwZGF0ZSB0b2FzdCB0aW1lclxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy50b2FzdENvbnRhaW5lcj8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudG9hc3RUaW1lciA8IDAuNCAmJiB0aGlzLnRvYXN0Q29udGFpbmVyKSB7XG4gICAgICAgIHRoaXMudG9hc3RDb250YWluZXIuc2V0QWxwaGEodGhpcy50b2FzdFRpbWVyIC8gMC40KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZGVtb1N0ZXBBY2N1bSArPSBkdDtcbiAgICAgIGNvbnN0IGRlbW9JbnRlcnZhbCA9IDAuMzY7XG4gICAgICB3aGlsZSAodGhpcy5kZW1vU3RlcEFjY3VtID49IGRlbW9JbnRlcnZhbCkge1xuICAgICAgICB0aGlzLmRlbW9TdGVwQWNjdW0gLT0gZGVtb0ludGVydmFsO1xuICAgICAgICB0aGlzLnN0ZXBEZW1vU25ha2UoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1NuYWtlU3ByaXRlcyh0aGlzLmRlbW9TdGVwQWNjdW0gLyBkZW1vSW50ZXJ2YWwpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBUaW1lcnNcbiAgICBpZiAodGhpcy5pbnZ1bG5UaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaW52dWxuVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmludnVsblRpbWVyIC0gZHQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5odXJ0Rmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaHVydEZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmh1cnRGbGFzaFRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuaHVydEZsYXNoVGltZXIgPT09IDAgJiYgdGhpcy5zbmFrZUhlYWRTcHJpdGUpIHtcbiAgICAgICAgdGhpcy5zbmFrZUhlYWRTcHJpdGVcbiAgICAgICAgICAuY2xlYXJUaW50KClcbiAgICAgICAgICAuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIGZsb2F0aW5nIGJvYiBvbiBpbnRlZ2VyIHRva2Vuc1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRva2Vucykge1xuICAgICAgdC5ib2JQaGFzZSArPSBkdCAqIDMuMjtcbiAgICAgIGNvbnN0IGJhc2UgPSB0aGlzLmNlbGxUb1dvcmxkKHQuY29sLCB0LnJvdyk7XG4gICAgICB0LmNvbnRhaW5lci5zZXRQb3NpdGlvbihiYXNlLngsIGJhc2UueSArIE1hdGguc2luKHQuYm9iUGhhc2UpICogMi41KTtcbiAgICB9XG5cbiAgICAvLyBEcmlmdGluZyAnLScgaGF6YXJkcyBtb3ZlIHNsb3dseSBhY3Jvc3MgdGhlIGdyaWRcbiAgICBjb25zdCBoYXphcmRTdGVwSW50ZXJ2YWwgPSB0aGlzLmdldFN0ZXBJbnRlcnZhbCgpICogMy4yO1xuICAgIGZvciAoY29uc3QgaCBvZiB0aGlzLmhhemFyZHMpIHtcbiAgICAgIGgubW92ZUFjY3VtICs9IGR0O1xuICAgICAgaWYgKGgubW92ZUFjY3VtID49IGhhemFyZFN0ZXBJbnRlcnZhbCkge1xuICAgICAgICBoLm1vdmVBY2N1bSAtPSBoYXphcmRTdGVwSW50ZXJ2YWw7XG4gICAgICAgIHRoaXMuc3RlcEhhemFyZChoKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGFscGhhID0gUGhhc2VyLk1hdGguQ2xhbXAoaC5tb3ZlQWNjdW0gLyBoYXphcmRTdGVwSW50ZXJ2YWwsIDAsIDEpO1xuICAgICAgY29uc3QgcDAgPSB0aGlzLmNlbGxUb1dvcmxkKGgucHJldkNvbCwgaC5wcmV2Um93KTtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy5jZWxsVG9Xb3JsZChoLmNvbCwgaC5yb3cpO1xuICAgICAgaC5zcHJpdGUuc2V0UG9zaXRpb24oXG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihwMC54LCBwMS54LCBhbHBoYSksXG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihwMC55LCBwMS55LCBhbHBoYSlcbiAgICAgICk7XG4gICAgICBoLnNwcml0ZS5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAwMyAqIGguc3BpblNwZWVkKSAqIDAuMTQ7XG4gICAgfVxuXG4gICAgLy8gU25ha2UgZ3JpZCBtb3ZlbWVudFxuICAgIGNvbnN0IHN0ZXBJbnRlcnZhbCA9IHRoaXMuZ2V0U3RlcEludGVydmFsKCk7XG4gICAgdGhpcy5zdGVwQWNjdW0gKz0gZHQ7XG4gICAgd2hpbGUgKHRoaXMuc3RlcEFjY3VtID49IHN0ZXBJbnRlcnZhbCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnN0ZXBBY2N1bSAtPSBzdGVwSW50ZXJ2YWw7XG4gICAgICB0aGlzLnN0ZXBTbmFrZSgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBpbnRlcnAgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnN0ZXBBY2N1bSAvIHN0ZXBJbnRlcnZhbCwgMCwgMSk7XG4gICAgICB0aGlzLnN5bmNTbmFrZVNwcml0ZXMoaW50ZXJwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBIYXphcmQoaDogSGF6YXJkRW50aXR5KTogdm9pZCB7XG4gICAgaC5wcmV2Q29sID0gaC5jb2w7XG4gICAgaC5wcmV2Um93ID0gaC5yb3c7XG4gICAgbGV0IG5leHRDID0gaC5jb2wgKyBoLmRDb2w7XG4gICAgbGV0IG5leHRSID0gaC5yb3cgKyBoLmRSb3c7XG5cbiAgICBjb25zdCBibG9ja2VkQnlXYWxsID1cbiAgICAgIG5leHRDIDwgMCB8fCBuZXh0QyA+PSBHUklEX0NPTFMgfHwgbmV4dFIgPCAwIHx8IG5leHRSID49IEdSSURfUk9XUztcbiAgICBjb25zdCBibG9ja2VkQnlUb2tlbiA9IHRoaXMudG9rZW5zLnNvbWUoXG4gICAgICAodCkgPT4gdC5jb2wgPT09IG5leHRDICYmIHQucm93ID09PSBuZXh0UlxuICAgICk7XG5cbiAgICBpZiAoYmxvY2tlZEJ5V2FsbCB8fCBibG9ja2VkQnlUb2tlbikge1xuICAgICAgaC5kQ29sID0gLWguZENvbDtcbiAgICAgIGguZFJvdyA9IC1oLmRSb3c7XG4gICAgICBuZXh0QyA9IGguY29sICsgaC5kQ29sO1xuICAgICAgbmV4dFIgPSBoLnJvdyArIGguZFJvdztcbiAgICB9XG5cbiAgICBpZiAoXG4gICAgICBuZXh0QyA+PSAwICYmXG4gICAgICBuZXh0QyA8IEdSSURfQ09MUyAmJlxuICAgICAgbmV4dFIgPj0gMCAmJlxuICAgICAgbmV4dFIgPCBHUklEX1JPV1MgJiZcbiAgICAgICF0aGlzLnRva2Vucy5zb21lKCh0KSA9PiB0LmNvbCA9PT0gbmV4dEMgJiYgdC5yb3cgPT09IG5leHRSKVxuICAgICkge1xuICAgICAgaC5jb2wgPSBuZXh0QztcbiAgICAgIGgucm93ID0gbmV4dFI7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgaGF6YXJkIGRyaWZ0ZWQgZGlyZWN0bHkgb250byBzbmFrZVxuICAgIGlmICh0aGlzLmludnVsblRpbWVyIDw9IDApIHtcbiAgICAgIGNvbnN0IGhpdFNuYWtlID0gdGhpcy5zbmFrZS5zb21lKFxuICAgICAgICAoc2VnKSA9PiBzZWcuY29sID09PSBoLmNvbCAmJiBzZWcucm93ID09PSBoLnJvd1xuICAgICAgKTtcbiAgICAgIGlmIChoaXRTbmFrZSkge1xuICAgICAgICB0aGlzLmhhbmRsZUhhemFyZEhpdChoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTbmFrZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kaXJRdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBuZXh0ID0gdGhpcy5kaXJRdWV1ZS5zaGlmdCgpITtcbiAgICAgIGlmIChuZXh0ICE9PSBPUFBPU0lURV9ESVJbdGhpcy5kaXJlY3Rpb25dKSB7XG4gICAgICAgIGlmIChuZXh0ICE9PSB0aGlzLmRpcmVjdGlvbikge1xuICAgICAgICAgIHRoaXMuc291bmRNZ3IucGxheVNmeCgnc2Z4X3R1cm4nLCAwLjIpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZGlyZWN0aW9uID0gbmV4dDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnByZXZTbmFrZSA9IHRoaXMuc25ha2UubWFwKChwKSA9PiAoeyAuLi5wIH0pKTtcbiAgICBjb25zdCBoZWFkID0gdGhpcy5zbmFrZVswXTtcbiAgICBjb25zdCBkID0gRElSX0RFTFRBU1t0aGlzLmRpcmVjdGlvbl07XG4gICAgY29uc3QgbmV4dENvbCA9IGhlYWQuY29sICsgZC5kYztcbiAgICBjb25zdCBuZXh0Um93ID0gaGVhZC5yb3cgKyBkLmRyO1xuXG4gICAgLy8gV2FsbCBjb2xsaXNpb25cbiAgICBpZiAoXG4gICAgICBuZXh0Q29sIDwgMCB8fFxuICAgICAgbmV4dENvbCA+PSBHUklEX0NPTFMgfHxcbiAgICAgIG5leHRSb3cgPCAwIHx8XG4gICAgICBuZXh0Um93ID49IEdSSURfUk9XU1xuICAgICkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ0hpdCB0aGUgY2hhbGtib2FyZCB3YWxsIScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNlbGYgY29sbGlzaW9uIChpZ25vcmUgbGFzdCB0YWlsIHNlZ21lbnQgaWYgd2UgYXJlIG5vdCBncm93aW5nIHRoaXMgdGljaylcbiAgICBjb25zdCBjaGVja0xlbiA9XG4gICAgICB0aGlzLnBlbmRpbmdHcm93dGggPiAwID8gdGhpcy5zbmFrZS5sZW5ndGggOiB0aGlzLnNuYWtlLmxlbmd0aCAtIDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjaGVja0xlbjsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zbmFrZVtpXS5jb2wgPT09IG5leHRDb2wgJiYgdGhpcy5zbmFrZVtpXS5yb3cgPT09IG5leHRSb3cpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ1JhbiBpbnRvIHlvdXIgb3duIHRhaWwhJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIHNuYWtlXG4gICAgdGhpcy5zbmFrZS51bnNoaWZ0KHsgY29sOiBuZXh0Q29sLCByb3c6IG5leHRSb3cgfSk7XG4gICAgaWYgKHRoaXMucGVuZGluZ0dyb3d0aCA+IDApIHtcbiAgICAgIHRoaXMucGVuZGluZ0dyb3d0aC0tO1xuICAgICAgdGhpcy5wcmV2U25ha2UucHVzaCh7IC4uLnRoaXMucHJldlNuYWtlW3RoaXMucHJldlNuYWtlLmxlbmd0aCAtIDFdIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNuYWtlLnBvcCgpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGludGVnZXIgdG9rZW4gY29sbGlzaW9uXG4gICAgY29uc3QgdG9rZW5JZHggPSB0aGlzLnRva2Vucy5maW5kSW5kZXgoXG4gICAgICAodCkgPT4gdC5jb2wgPT09IG5leHRDb2wgJiYgdC5yb3cgPT09IG5leHRSb3dcbiAgICApO1xuICAgIGlmICh0b2tlbklkeCAhPT0gLTEpIHtcbiAgICAgIGNvbnN0IHRva2VuID0gdGhpcy50b2tlbnNbdG9rZW5JZHhdO1xuICAgICAgdGhpcy5oYW5kbGVUb2tlbkVhdGVuKHRva2VuLCB0b2tlbklkeCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGRyaWZ0aW5nICctJyBoYXphcmQgY29sbGlzaW9uXG4gICAgaWYgKHRoaXMuaW52dWxuVGltZXIgPD0gMCkge1xuICAgICAgY29uc3QgaGl0SGF6YXJkID0gdGhpcy5oYXphcmRzLmZpbmQoXG4gICAgICAgIChoKSA9PiBoLmNvbCA9PT0gbmV4dENvbCAmJiBoLnJvdyA9PT0gbmV4dFJvd1xuICAgICAgKTtcbiAgICAgIGlmIChoaXRIYXphcmQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVIYXphcmRIaXQoaGl0SGF6YXJkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRva2VuRWF0ZW4odG9rZW46IFRva2VuRW50aXR5LCBpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5jZWxsVG9Xb3JsZCh0b2tlbi5jb2wsIHRva2VuLnJvdyk7XG5cbiAgICBpZiAodG9rZW4uaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLnN0cmVhaysrO1xuICAgICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLnN0cmVhaztcbiAgICAgIHRoaXMuZXF1YXRpb25zU29sdmVkKys7XG4gICAgICBjb25zdCBnYWluZWQgPSAxMDAgKyAodGhpcy5zdHJlYWsgLSAxKSAqIDI1O1xuICAgICAgdGhpcy5zY29yZSArPSBnYWluZWQ7XG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgICAgdm9pZCBzdG9yYWdlU2V0KCdoaWdoX3Njb3JlJywgdGhpcy5oaWdoU2NvcmUpO1xuICAgICAgfVxuICAgICAgdGhpcy5wZW5kaW5nR3Jvd3RoICs9IDE7XG5cbiAgICAgIHRoaXMuc291bmRNZ3IucGxheUNvcnJlY3RCbGVlcCh0aGlzLnN0cmVhayk7XG4gICAgICB0aGlzLnNwYXduQ2VsZWJyYXRpb25CdXJzdChwb3MueCwgcG9zLnksIGArJHtnYWluZWR9YCk7XG5cbiAgICAgIC8vIERpZmZpY3VsdHkgcHJvZ3Jlc3Npb25cbiAgICAgIHRoaXMubGV2ZWwgPSBnZXREaWZmaWN1bHR5TGV2ZWwodGhpcy5lcXVhdGlvbnNTb2x2ZWQpO1xuICAgICAgY29uc3QgZGVzaXJlZEhhemFyZHMgPSB0aGlzLmxldmVsID09PSAxID8gMSA6IHRoaXMubGV2ZWwgPT09IDIgPyAyIDogMztcbiAgICAgIHRoaXMuZW5zdXJlSGF6YXJkQ291bnQoZGVzaXJlZEhhemFyZHMpO1xuXG4gICAgICAvLyBOZXh0IGVxdWF0aW9uXG4gICAgICB0aGlzLmN1cnJlbnRQcm9ibGVtID0gZ2VuZXJhdGVQcm9ibGVtKFxuICAgICAgICB0aGlzLmVxdWF0aW9uc1NvbHZlZCxcbiAgICAgICAgdGhpcy5jdXJyZW50UHJvYmxlbS5zb2xcbiAgICAgICk7XG4gICAgICB0aGlzLnNwYXduVG9rZW5zRm9yUHJvYmxlbSh0aGlzLmN1cnJlbnRQcm9ibGVtKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXcm9uZyBpbnRlZ2VyIHRva2VuOiBjbGVhciBmZWVkYmFjaywgc3RyZWFrIHJlc2V0LCBjb3N0IDEgaGVhcnQsIGtlZXAgZXF1YXRpb24gKyBzaG93IGhpbnRcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXlTZngoJ3NmeF93cm9uZycsIDAuNik7XG4gICAgICB0aGlzLmZsYXNoU25ha2VIdXJ0KCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA2KTtcblxuICAgICAgLy8gUmVtb3ZlIGVhdGVuIHdyb25nIHRva2VuXG4gICAgICB0b2tlbi5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICAgIHRoaXMudG9rZW5zLnNwbGljZShpbmRleCwgMSk7XG5cbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocG9zLngsIHBvcy55LCAnT29wcyEnLCAnI2ZmNzY3NScpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYFRyeSBhZ2FpbiEgICR7dGhpcy5jdXJyZW50UHJvYmxlbS5oaW50fWAsIDB4YjgzYjNiLCAzLjApO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG5cbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoXG4gICAgICAgICAgYE91dCBvZiBoZWFydHMhIEFuc3dlcjogJHt0aGlzLmN1cnJlbnRQcm9ibGVtLmFuc3dlcn1gXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVIYXphcmRIaXQoaGF6YXJkOiBIYXphcmRFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBwb3MgPSB0aGlzLmNlbGxUb1dvcmxkKGhhemFyZC5jb2wsIGhhemFyZC5yb3cpO1xuICAgIHRoaXMuc291bmRNZ3IucGxheVNmeCgnc2Z4X2hhemFyZCcsIDAuNjUpO1xuICAgIHRoaXMuZmxhc2hTbmFrZUh1cnQoKTtcbiAgICB0aGlzLmludnVsblRpbWVyID0gMC45O1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIwMCwgMC4wMDgpO1xuICAgIHRoaXMucmVsb2NhdGVIYXphcmQoaGF6YXJkKTtcblxuICAgIGlmICh0aGlzLnNuYWtlLmxlbmd0aCA+IE1JTl9TTkFLRV9MRU4pIHtcbiAgICAgIHRoaXMuc25ha2UucG9wKCk7XG4gICAgICB0aGlzLnByZXZTbmFrZS5wb3AoKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocG9zLngsIHBvcy55LCAnLTEgTGVuZ3RoIScsICcjZmY3Njc1Jyk7XG4gICAgICB0aGlzLnNob3dUb2FzdChcIldhdGNoIG91dCEgRHJpZnRpbmcgJy0nIGhhemFyZHMgc2hyaW5rIHlvdXIgc25ha2UhXCIsIDB4YzA1NjIxLCAyLjEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwb3MueCwgcG9zLnksICctMSBIZWFydCEnLCAnI2ZmNzY3NScpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKFwiU2hydW5rIGJ5IGEgZHJpZnRpbmcgJy0nIGhhemFyZCFcIik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmbGFzaFNuYWtlSHVydCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1cnRGbGFzaFRpbWVyID0gMC4yNTtcbiAgICBpZiAodGhpcy5zbmFrZUhlYWRTcHJpdGUpIHtcbiAgICAgIHRoaXMuc25ha2VIZWFkU3ByaXRlXG4gICAgICAgIC5zZXRUaW50KDB4ZmY1MjUyKVxuICAgICAgICAuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gcmVhc29uO1xuICAgIHNldFRvdWNoR2FtZXBhZChmYWxzZSk7XG4gICAgdGhpcy5zb3VuZE1nci5wbGF5U2Z4KCdzZnhfZ2FtZW92ZXInLCAwLjY1KTtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuICAgIHZvaWQgc3RvcmFnZVNldCgnaGlnaF9zY29yZScsIHRoaXMuaGlnaFNjb3JlKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLmNyZWF0ZUdhbWVPdmVyT3ZlcmxheSgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBTbmFrZSBSZW5kZXJpbmcgd2l0aCBTbW9vdGggSW50ZXJwb2xhdGlvblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBzeW5jU25ha2VTcHJpdGVzKGludGVycDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc25ha2UubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBpZiAoIXRoaXMuc25ha2VIZWFkU3ByaXRlKSB7XG4gICAgICB0aGlzLnNuYWtlSGVhZFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnc25ha2VfaGVhZCcpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMjApO1xuICAgIH1cblxuICAgIGNvbnN0IG5lZWRlZEJvZHkgPSBNYXRoLm1heCgwLCB0aGlzLnNuYWtlLmxlbmd0aCAtIDEpO1xuICAgIHdoaWxlICh0aGlzLnNuYWtlQm9keVNwcml0ZXMubGVuZ3RoIDwgbmVlZGVkQm9keSkge1xuICAgICAgY29uc3Qgc2VnID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICdzbmFrZV9ib2R5JylcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxOCk7XG4gICAgICB0aGlzLnNuYWtlQm9keVNwcml0ZXMucHVzaChzZWcpO1xuICAgIH1cbiAgICB3aGlsZSAodGhpcy5zbmFrZUJvZHlTcHJpdGVzLmxlbmd0aCA+IG5lZWRlZEJvZHkpIHtcbiAgICAgIHRoaXMuc25ha2VCb2R5U3ByaXRlcy5wb3AoKT8uZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHsgY2VsbFNpemUgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGhlYWRTY2FsZSA9IChjZWxsU2l6ZSAqIDEuMDYpIC8gMjU2O1xuICAgIGNvbnN0IGJvZHlCYXNlU2l6ZSA9IGNlbGxTaXplICogMC44ODtcblxuICAgIGNvbnN0IGJsaW5rQWxwaGEgPVxuICAgICAgdGhpcy5pbnZ1bG5UaW1lciA+IDAgJiYgTWF0aC5mbG9vcih0aGlzLmludnVsblRpbWVyICogMTQpICUgMiA9PT0gMFxuICAgICAgICA/IDAuNDVcbiAgICAgICAgOiAxO1xuXG4gICAgLy8gUG9zaXRpb24gaGVhZFxuICAgIGNvbnN0IGN1ckhlYWQgPSB0aGlzLmNlbGxUb1dvcmxkKHRoaXMuc25ha2VbMF0uY29sLCB0aGlzLnNuYWtlWzBdLnJvdyk7XG4gICAgY29uc3QgcHJldkhlYWRDZWxsID0gdGhpcy5wcmV2U25ha2VbMF0gPz8gdGhpcy5zbmFrZVswXTtcbiAgICBjb25zdCBwcmV2SGVhZCA9IHRoaXMuY2VsbFRvV29ybGQocHJldkhlYWRDZWxsLmNvbCwgcHJldkhlYWRDZWxsLnJvdyk7XG4gICAgdGhpcy5zbmFrZUhlYWRTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihcbiAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHByZXZIZWFkLngsIGN1ckhlYWQueCwgaW50ZXJwKSxcbiAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHByZXZIZWFkLnksIGN1ckhlYWQueSwgaW50ZXJwKVxuICAgICAgKVxuICAgICAgLnNldFNjYWxlKGhlYWRTY2FsZSlcbiAgICAgIC5zZXRSb3RhdGlvbihESVJfREVMVEFTW3RoaXMuZGlyZWN0aW9uXS5hbmdsZSlcbiAgICAgIC5zZXRBbHBoYShibGlua0FscGhhKTtcblxuICAgIC8vIFBvc2l0aW9uIGJvZHkgc2VnbWVudHMgd2l0aCBnZW50bGUgdGFwZXIgdG93YXJkIHRoZSB0YWlsXG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCB0aGlzLnNuYWtlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLnNuYWtlQm9keVNwcml0ZXNbaSAtIDFdO1xuICAgICAgY29uc3QgY3VyID0gdGhpcy5jZWxsVG9Xb3JsZCh0aGlzLnNuYWtlW2ldLmNvbCwgdGhpcy5zbmFrZVtpXS5yb3cpO1xuICAgICAgY29uc3QgcHJldkNlbGwgPSB0aGlzLnByZXZTbmFrZVtpXSA/PyB0aGlzLnNuYWtlW2ldO1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMuY2VsbFRvV29ybGQocHJldkNlbGwuY29sLCBwcmV2Q2VsbC5yb3cpO1xuICAgICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkxpbmVhcihwcmV2LngsIGN1ci54LCBpbnRlcnApO1xuICAgICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkxpbmVhcihwcmV2LnksIGN1ci55LCBpbnRlcnApO1xuXG4gICAgICBjb25zdCBhaGVhZCA9IHRoaXMuc25ha2VbaSAtIDFdO1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKFxuICAgICAgICBhaGVhZC5yb3cgLSB0aGlzLnNuYWtlW2ldLnJvdyxcbiAgICAgICAgYWhlYWQuY29sIC0gdGhpcy5zbmFrZVtpXS5jb2xcbiAgICAgICk7XG4gICAgICBjb25zdCB0YXBlciA9IDEgLSBNYXRoLm1pbigwLjI4LCAoaSAvIE1hdGgubWF4KDQsIHRoaXMuc25ha2UubGVuZ3RoKSkgKiAwLjI4KTtcbiAgICAgIGNvbnN0IHNlZ1NpemUgPSBib2R5QmFzZVNpemUgKiB0YXBlcjtcbiAgICAgIHNwcml0ZVxuICAgICAgICAuc2V0UG9zaXRpb24oeCwgeSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKHNlZ1NpemUsIHNlZ1NpemUpXG4gICAgICAgIC5zZXRSb3RhdGlvbihhbmdsZSlcbiAgICAgICAgLnNldERlcHRoKDE5IC0gTWF0aC5taW4oOCwgaSAqIDAuMDUpKVxuICAgICAgICAuc2V0QWxwaGEoYmxpbmtBbHBoYSk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBCcmlnaHQgU3RhciAmIE1hdGggU3ltYm9sIFBhcnRpY2xlIEJ1cnN0c1xuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBzcGF3bkNlbGVicmF0aW9uQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIHNjb3JlTGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIC8vIEdvbGRlbiBzdGFyIHNwcml0ZXMgYnVyc3Rpbmcgb3V0d2FyZFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDEwICsgTWF0aC5yYW5kb20oKSAqIDAuMzU7XG4gICAgICBjb25zdCBzcGVlZCA9IDc1ICsgTWF0aC5yYW5kb20oKSAqIDExMDtcbiAgICAgIGNvbnN0IHN0YXIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ3N0YXJfcGFydGljbGUnKVxuICAgICAgICAuc2V0RGVwdGgoMjYpXG4gICAgICAgIC5zZXRTY2FsZSgwLjExICsgTWF0aC5yYW5kb20oKSAqIDAuMDYpO1xuICAgICAgdGhpcy5hY3RpdmVQb3B1cHMucHVzaCh7XG4gICAgICAgIG9iajogc3RhcixcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAyNSxcbiAgICAgICAgdnI6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDcsXG4gICAgICAgIGxpZmU6IDAuNjUsXG4gICAgICAgIG1heExpZmU6IDAuNjUsXG4gICAgICAgIGdyYXZpdHk6IDEyMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENvbG9yZnVsIG1hdGggc3ltYm9scyAoKywgLSwgXHUwMEQ3LCBcdTAwRjcsID0sIHx4fClcbiAgICBjb25zdCBzeW1ib2xzID0gWycrJywgJ1x1MjIxMicsICdcdTAwRDcnLCAnXHUwMEY3JywgJz0nLCAnXHUyNjA1J107XG4gICAgY29uc3QgY29sb3JzID0gWycjZmZlMDY2JywgJyM3NGI5ZmYnLCAnIzU1ZWZjNCcsICcjZmY5ZmYzJywgJyNmZmZmZmYnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDYgKyAwLjI1O1xuICAgICAgY29uc3Qgc3BlZWQgPSA1NSArIE1hdGgucmFuZG9tKCkgKiA3NTtcbiAgICAgIGNvbnN0IHN5bSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHgsIHksIHN5bWJvbHNbaSAlIHN5bWJvbHMubGVuZ3RoXSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgICAgY29sb3I6IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICAgICAgc3Ryb2tlOiAnIzEwMjQxYicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDI3KTtcbiAgICAgIHRoaXMuYWN0aXZlUG9wdXBzLnB1c2goe1xuICAgICAgICBvYmo6IHN5bSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAzNSxcbiAgICAgICAgdnI6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMsXG4gICAgICAgIGxpZmU6IDAuNzIsXG4gICAgICAgIG1heExpZmU6IDAuNzIsXG4gICAgICAgIGdyYXZpdHk6IDkwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh4LCB5IC0gMTAsIHNjb3JlTGFiZWwsICcjZmZlMDY2Jyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBjb2xvcjogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMxMDI0MWInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjgpO1xuICAgIHRoaXMuYWN0aXZlUG9wdXBzLnB1c2goe1xuICAgICAgb2JqOiB0eHQsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAtNTUsXG4gICAgICB2cjogMCxcbiAgICAgIGxpZmU6IDAuODUsXG4gICAgICBtYXhMaWZlOiAwLjg1LFxuICAgICAgZ3Jhdml0eTogMCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5hY3RpdmVQb3B1cHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFjdGl2ZVBvcHVwc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICBwLm9iai5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuYWN0aXZlUG9wdXBzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZ5ICs9IHAuZ3Jhdml0eSAqIGR0O1xuICAgICAgcC5vYmoueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLm9iai55ICs9IHAudnkgKiBkdDtcbiAgICAgIGlmICh0eXBlb2YgcC5vYmoucm90YXRpb24gPT09ICdudW1iZXInKSB7XG4gICAgICAgIHAub2JqLnJvdGF0aW9uICs9IHAudnIgKiBkdDtcbiAgICAgIH1cbiAgICAgIHAub2JqLmFscGhhID0gUGhhc2VyLk1hdGguQ2xhbXAocC5saWZlIC8gcC5tYXhMaWZlLCAwLCAxKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIElucHV0czogS2V5Ym9hcmQgKEFycm93cyArIFdBU0QpLCBUb3VjaCBTd2lwZSwgSGFyZHdhcmUgR2FtZXBhZFxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2ZW50OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBjb25zdCBjb2RlID0gZXZlbnQuY29kZTtcbiAgICAgIGlmIChcbiAgICAgICAgY29kZSA9PT0gJ0Fycm93VXAnIHx8XG4gICAgICAgIGNvZGUgPT09ICdBcnJvd0Rvd24nIHx8XG4gICAgICAgIGNvZGUgPT09ICdBcnJvd0xlZnQnIHx8XG4gICAgICAgIGNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fFxuICAgICAgICBjb2RlID09PSAnU3BhY2UnXG4gICAgICApIHtcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKGNvZGUgPT09ICdFbnRlcicgfHwgY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoY29kZSA9PT0gJ0Fycm93VXAnIHx8IGNvZGUgPT09ICdLZXlXJykgdGhpcy5xdWV1ZURpcmVjdGlvbigndXAnKTtcbiAgICAgIGVsc2UgaWYgKGNvZGUgPT09ICdBcnJvd0Rvd24nIHx8IGNvZGUgPT09ICdLZXlTJykgdGhpcy5xdWV1ZURpcmVjdGlvbignZG93bicpO1xuICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgY29kZSA9PT0gJ0tleUEnKSB0aGlzLnF1ZXVlRGlyZWN0aW9uKCdsZWZ0Jyk7XG4gICAgICBlbHNlIGlmIChjb2RlID09PSAnQXJyb3dSaWdodCcgfHwgY29kZSA9PT0gJ0tleUQnKSB0aGlzLnF1ZXVlRGlyZWN0aW9uKCdyaWdodCcpO1xuICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIGNvbnN0IG5vd011dGVkID0gdGhpcy5zb3VuZE1nci50b2dnbGVNdXRlKCk7XG4gICAgICAgIHZvaWQgc3RvcmFnZVNldCgnbXV0ZWQnLCBub3dNdXRlZCk7XG4gICAgICAgIHRoaXMucmVmcmVzaE11dGVCdXR0b24oKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFRvdWNoIHN3aXBlIHN0ZWVyaW5nIG9uIHRoZSBwbGF5ZmllbGRcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zd2lwZVN0YXJ0ID0geyB4OiBwLngsIHk6IHAueSB9O1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc3dpcGVTdGFydCB8fCAhcC5pc0Rvd24gfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwLnggLSB0aGlzLnN3aXBlU3RhcnQueDtcbiAgICAgIGNvbnN0IGR5ID0gcC55IC0gdGhpcy5zd2lwZVN0YXJ0Lnk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpID49IDI0KSB7XG4gICAgICAgIGlmIChNYXRoLmFicyhkeCkgPiBNYXRoLmFicyhkeSkpIHtcbiAgICAgICAgICB0aGlzLnF1ZXVlRGlyZWN0aW9uKGR4ID4gMCA/ICdyaWdodCcgOiAnbGVmdCcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucXVldWVEaXJlY3Rpb24oZHkgPiAwID8gJ2Rvd24nIDogJ3VwJyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zd2lwZVN0YXJ0ID0geyB4OiBwLngsIHk6IHAueSB9O1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3dpcGVTdGFydCA9IG51bGw7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcXVldWVEaXJlY3Rpb24oZGlyOiBEaXJlY3Rpb24pOiB2b2lkIHtcbiAgICBjb25zdCBsYXN0UGxhbm5lZCA9XG4gICAgICB0aGlzLmRpclF1ZXVlLmxlbmd0aCA+IDBcbiAgICAgICAgPyB0aGlzLmRpclF1ZXVlW3RoaXMuZGlyUXVldWUubGVuZ3RoIC0gMV1cbiAgICAgICAgOiB0aGlzLmRpcmVjdGlvbjtcbiAgICBpZiAoZGlyID09PSBsYXN0UGxhbm5lZCB8fCBkaXIgPT09IE9QUE9TSVRFX0RJUltsYXN0UGxhbm5lZF0pIHJldHVybjtcbiAgICBpZiAodGhpcy5kaXJRdWV1ZS5sZW5ndGggPCAyKSB7XG4gICAgICB0aGlzLmRpclF1ZXVlLnB1c2goZGlyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzldPy5wcmVzc2VkKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBsZXQgZGlyOiBEaXJlY3Rpb24gfCBudWxsID0gbnVsbDtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxMl0/LnByZXNzZWQgfHwgKHBhZC5heGVzWzFdID8/IDApIDwgLTAuNSkgZGlyID0gJ3VwJztcbiAgICAgIGVsc2UgaWYgKHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCB8fCAocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjUpIGRpciA9ICdkb3duJztcbiAgICAgIGVsc2UgaWYgKHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCB8fCAocGFkLmF4ZXNbMF0gPz8gMCkgPCAtMC41KSBkaXIgPSAnbGVmdCc7XG4gICAgICBlbHNlIGlmIChwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQgfHwgKHBhZC5heGVzWzBdID8/IDApID4gMC41KSBkaXIgPSAncmlnaHQnO1xuXG4gICAgICBpZiAoZGlyICYmIGRpciAhPT0gdGhpcy5sYXN0R2FtZXBhZERpcikge1xuICAgICAgICB0aGlzLnF1ZXVlRGlyZWN0aW9uKGRpcik7XG4gICAgICB9XG4gICAgICB0aGlzLmxhc3RHYW1lcGFkRGlyID0gZGlyO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBSZXNwb25zaXZlIFJlc2l6ZVxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBvblJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZSB8fCAhdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5yb29tQmcpIHtcbiAgICAgIHRoaXMuZml0Q292ZXJJbWFnZSh0aGlzLnJvb21CZywgdGhpcy5sYXlvdXQud2lkdGgsIHRoaXMubGF5b3V0LmhlaWdodCk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3Qm9hcmRGcmFtZUFuZEF4ZXMoKTtcbiAgICB0aGlzLmxheW91dEh1ZCgpO1xuXG4gICAgLy8gUmVzY2FsZSAmIHJlcG9zaXRpb24gYWN0aXZlIHRva2Vuc1xuICAgIGNvbnN0IHRva2VuU2l6ZSA9IHRoaXMubGF5b3V0LmNlbGxTaXplICogMC45NjtcbiAgICBjb25zdCB0b2tlbkZvbnQgPSBNYXRoLm1heCgxNCwgTWF0aC5yb3VuZCh0aGlzLmxheW91dC5jZWxsU2l6ZSAqIDAuNDQpKTtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50b2tlbnMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuY2VsbFRvV29ybGQodC5jb2wsIHQucm93KTtcbiAgICAgIHQuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICB0LmJhZGdlLnNldERpc3BsYXlTaXplKHRva2VuU2l6ZSwgdG9rZW5TaXplKTtcbiAgICAgIHQudGV4dC5zZXRGb250U2l6ZShgJHt0b2tlbkZvbnR9cHhgKTtcbiAgICB9XG5cbiAgICAvLyBSZXNjYWxlICYgcmVwb3NpdGlvbiBoYXphcmRzXG4gICAgY29uc3QgaGF6U2l6ZSA9IHRoaXMubGF5b3V0LmNlbGxTaXplICogMC45MjtcbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5oYXphcmRzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmNlbGxUb1dvcmxkKGguY29sLCBoLnJvdyk7XG4gICAgICBoLnNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpLnNldERpc3BsYXlTaXplKGhhelNpemUsIGhhelNpemUpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1NuYWtlU3ByaXRlcygxKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5jcmVhdGVUaXRsZU92ZXJsYXkoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmNyZWF0ZUdhbWVPdmVyT3ZlcmxheSgpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gd2luZG93LmdhbWUgRGVidWcgJiBEZXRlcm1pbmlzdGljIFBsYXl0ZXN0IEJyaWRnZVxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBoZWFkID0gdGhpcy5zbmFrZVswXSA/PyB7IGNvbDogT1JJR0lOX0NPTCwgcm93OiBPUklHSU5fUk9XIH07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBlcXVhdGlvbnNTb2x2ZWQ6IHRoaXMuZXF1YXRpb25zU29sdmVkLFxuICAgICAgbGV2ZWw6IHRoaXMubGV2ZWwsXG4gICAgICBtdXRlZDogdGhpcy5zb3VuZE1nci5pc011dGVkKCksXG4gICAgICBjdXJyZW50RXF1YXRpb246IHRoaXMuY3VycmVudFByb2JsZW0/LnByb21wdCA/PyAnJyxcbiAgICAgIGN1cnJlbnRBbnN3ZXI6IHRoaXMuY3VycmVudFByb2JsZW0/LmFuc3dlciA/PyAnJyxcbiAgICAgIGN1cnJlbnRTb2w6IHRoaXMuY3VycmVudFByb2JsZW0/LnNvbCA/PyAnNi5DRS4yJyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBjb2w6IGhlYWQuY29sLFxuICAgICAgICByb3c6IGhlYWQucm93LFxuICAgICAgICB4OiBoZWFkLmNvbCAtIE9SSUdJTl9DT0wsXG4gICAgICAgIHk6IE9SSUdJTl9ST1cgLSBoZWFkLnJvdyxcbiAgICAgICAgbGVuZ3RoOiB0aGlzLnNuYWtlLmxlbmd0aCxcbiAgICAgICAgZGlyZWN0aW9uOiB0aGlzLmRpcmVjdGlvbixcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmUgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIHNldERpcmVjdGlvbihkaXI6IERpcmVjdGlvbik6IHZvaWQge1xuICAgICAgICBzY2VuZS5xdWV1ZURpcmVjdGlvbihkaXIpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG4vLyBQZW50YXRvbmljLWlzaCBicmlnaHQgbWFqb3IgYXJjYWRlIHNjYWxlIGludGVydmFscyAoc2VtaXRvbmVzIGFib3ZlIEM1ID0gNTIzLjI1IEh6KVxuY29uc3QgU1RSRUFLX1NFTUlUT05FUyA9IFswLCAyLCA0LCA3LCA5LCAxMiwgMTQsIDE2LCAxOSwgMjEsIDI0LCAyNiwgMjgsIDMxXTtcblxuZXhwb3J0IGNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBiZ20/OiBQaGFzZXIuU291bmQuQmFzZVNvdW5kO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3ZWJBdWRpb0N0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSBtdXRlO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgaWYgKG11dGUgJiYgdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuYmdtLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKCFtdXRlICYmIHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgaWYgKHRoaXMuYmdtLmlzUGF1c2VkKSB7XG4gICAgICAgICAgdGhpcy5iZ20ucmVzdW1lKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgICBpZiAodGhpcy5iZ20uaXNQYXVzZWQpIHRoaXMuYmdtLnJlc3VtZSgpO1xuICAgICAgICBlbHNlIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICB3aW5kb3cuQXVkaW9Db250ZXh0IHx8XG4gICAgICAgICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHQgfSlcbiAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4ICYmICF0aGlzLndlYkF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMud2ViQXVkaW9DdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLndlYkF1ZGlvQ3R4ICYmIHRoaXMud2ViQXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgdGhpcy53ZWJBdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBhdWRpbyBjb250ZXh0IGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgaWYgKCF0aGlzLmJnbSAmJiB0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnYmdtX2NsYXNzcm9vbScpKSB7XG4gICAgICAgIHRoaXMuYmdtID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ2JnbV9jbGFzc3Jvb20nLCB7XG4gICAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgICB2b2x1bWU6IDAuMjgsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBhdXRvcGxheSBpc3N1ZXNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUNvcnJlY3RCbGVlcChzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGN0eCA9IHRoaXMud2ViQXVkaW9DdHg7XG4gICAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHZvaWQgY3R4LnJlc3VtZSgpO1xuXG4gICAgICBjb25zdCBpZHggPSBNYXRoLm1pbihNYXRoLm1heCgwLCBzdHJlYWsgLSAxKSwgU1RSRUFLX1NFTUlUT05FUy5sZW5ndGggLSAxKTtcbiAgICAgIGNvbnN0IHNlbWlzID0gU1RSRUFLX1NFTUlUT05FU1tpZHhdO1xuICAgICAgY29uc3QgYmFzZUZyZXEgPSA1MjMuMjUgKiBNYXRoLnBvdygyLCBzZW1pcyAvIDEyKTtcbiAgICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgICAgLy8gVHdvLW5vdGUgY3Jpc3AgcmV0cm8gYXJjYWRlIGJsZWVwIChyb290IC0+IHBlcmZlY3QgZmlmdGggc3BhcmtsZSlcbiAgICAgIGNvbnN0IG5vdGVzID0gW1xuICAgICAgICB7IGZyZXE6IGJhc2VGcmVxLCBzdGFydDogbm93LCBkdXI6IDAuMDg1LCBnYWluOiAwLjE2IH0sXG4gICAgICAgIHsgZnJlcTogYmFzZUZyZXEgKiAxLjQ5OCwgc3RhcnQ6IG5vdyArIDAuMDY1LCBkdXI6IDAuMTUsIGdhaW46IDAuMTQgfSxcbiAgICAgIF07XG5cbiAgICAgIGZvciAoY29uc3QgbiBvZiBub3Rlcykge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAnc3F1YXJlJztcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShuLmZyZXEsIG4uc3RhcnQpO1xuXG4gICAgICAgIC8vIFNvZnQgbG93cGFzcyBmaWx0ZXIgc28gdGhlIHJldHJvIGJsZWVwIHNvdW5kcyB3YXJtIGFuZCBjbGFzc3Jvb20tZnJpZW5kbHlcbiAgICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzMjAwLCBuLnN0YXJ0KTtcblxuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG4uc3RhcnQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUobi5nYWluLCBuLnN0YXJ0ICsgMC4wMSk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBuLnN0YXJ0ICsgbi5kdXIpO1xuXG4gICAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgICAgb3NjLnN0YXJ0KG4uc3RhcnQpO1xuICAgICAgICBvc2Muc3RvcChuLnN0YXJ0ICsgbi5kdXIgKyAwLjAxKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBhdWRpbyBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChcbiAgICBrZXk6ICdzZnhfY2xpY2snIHwgJ3NmeF93cm9uZycgfCAnc2Z4X2hhemFyZCcgfCAnc2Z4X2dhbWVvdmVyJyB8ICdzZnhfdHVybicsXG4gICAgdm9sdW1lID0gMC41NVxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkge1xuICAgICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgICB0aGlzLmJnbS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuYmdtID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBNYXRoUHJvYmxlbSwgU29sU3RhbmRhcmQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmZ1bmN0aW9uIHJhbmRJbnQobWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChtYXggLSBtaW4gKyAxKSkgKyBtaW47XG59XG5cbmZ1bmN0aW9uIHBpY2s8VD4oYXJyOiByZWFkb25seSBUW10pOiBUIHtcbiAgcmV0dXJuIGFycltNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBhcnIubGVuZ3RoKV07XG59XG5cbmZ1bmN0aW9uIGZtdFNpZ25lZChuOiBudW1iZXIpOiBzdHJpbmcge1xuICByZXR1cm4gbiA8IDAgPyBgKCR7bn0pYCA6IGAke259YDtcbn1cblxuZnVuY3Rpb24gYnVpbGROdW1lcmljRGlzdHJhY3RvcnMoYW5zd2VyOiBudW1iZXIsIGNhbmRpZGF0ZXM6IG51bWJlcltdKTogc3RyaW5nW10ge1xuICBjb25zdCBzZXQgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgZm9yIChjb25zdCBjIG9mIGNhbmRpZGF0ZXMpIHtcbiAgICBpZiAoYyAhPT0gYW5zd2VyICYmIGMgPj0gLTM2ICYmIGMgPD0gMzYpIHtcbiAgICAgIHNldC5hZGQoYyk7XG4gICAgfVxuICAgIGlmIChzZXQuc2l6ZSA+PSAzKSBicmVhaztcbiAgfVxuICBjb25zdCBvZmZzZXRzID0gWzEsIC0xLCAyLCAtMiwgMywgLTMsIDQsIC00LCA1LCAtNV07XG4gIGxldCBndWFyZCA9IDA7XG4gIHdoaWxlIChzZXQuc2l6ZSA8IDMgJiYgZ3VhcmQgPCA0MCkge1xuICAgIGd1YXJkKys7XG4gICAgY29uc3QgZGVsdGEgPSBwaWNrKG9mZnNldHMpO1xuICAgIGNvbnN0IGFsdCA9IGFuc3dlciArIGRlbHRhO1xuICAgIGlmIChhbHQgIT09IGFuc3dlciAmJiBhbHQgPj0gLTMwICYmIGFsdCA8PSAzMCkge1xuICAgICAgc2V0LmFkZChhbHQpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gQXJyYXkuZnJvbShzZXQpLnNsaWNlKDAsIDMpLm1hcChTdHJpbmcpO1xufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbi8vIDYuQ0UuMjogQWRkLCBzdWJ0cmFjdCwgbXVsdGlwbHksIGRpdmlkZSB0d28gaW50ZWdlcnMsIGFic29sdXRlIHZhbHVlIGJhcnMsXG4vLyAgICAgICAgIGFuZCBzaG9ydCAxLXN0ZXAgLyAyLXN0ZXAgY29udGV4dHVhbCB3b3JkIHByb2JsZW1zXG4vLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuZnVuY3Rpb24gZ2VuQWRkU2ltcGxlKCk6IE1hdGhQcm9ibGVtIHtcbiAgY29uc3QgYSA9IHJhbmRJbnQoLTEwLCAxMCk7XG4gIGxldCBiID0gcmFuZEludCgtMTAsIDEwKTtcbiAgaWYgKGEgPj0gMCAmJiBiID49IDApIHtcbiAgICAvLyBFbnN1cmUgYXQgbGVhc3Qgb25lIG5lZ2F0aXZlIGludGVnZXIgZm9yIEdyYWRlIDYgaW50ZWdlciBwcmFjdGljZVxuICAgIGIgPSAtcmFuZEludCgyLCAxMCk7XG4gIH1cbiAgY29uc3QgYW5zID0gYSArIGI7XG4gIGNvbnN0IHByb21wdCA9IGIgPCAwID8gYCR7YX0gKyAoJHtifSkgPSA/YCA6IGAke2F9ICsgJHtifSA9ID9gO1xuICBjb25zdCBkaXN0cmFjdG9ycyA9IGJ1aWxkTnVtZXJpY0Rpc3RyYWN0b3JzKGFucywgW1xuICAgIC1hbnMsXG4gICAgYSAtIGIsXG4gICAgTWF0aC5hYnMoYSkgKyBNYXRoLmFicyhiKSxcbiAgICBhbnMgKyAyLFxuICAgIGFucyAtIDIsXG4gIF0pO1xuICByZXR1cm4ge1xuICAgIHNvbDogJzYuQ0UuMicsXG4gICAgcHJvbXB0LFxuICAgIGFuc3dlcjogU3RyaW5nKGFucyksXG4gICAgbnVtZXJpY1ZhbHVlOiBhbnMsXG4gICAgZGlzdHJhY3RvcnMsXG4gICAgaGludDogYCR7YX0gKyAke2ZtdFNpZ25lZChiKX0gPSAke2Fuc31gLFxuICAgIGRpZmZpY3VsdHk6IDEsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGdlblN1YnRyYWN0QmFzaWMoKTogTWF0aFByb2JsZW0ge1xuICBsZXQgYSA9IHJhbmRJbnQoLTksIDcpO1xuICBsZXQgYiA9IHJhbmRJbnQoMiwgMTApO1xuICBpZiAoYSA+PSAwICYmIGEgPj0gYikge1xuICAgIC8vIEVuc3VyZSB3ZSBjcm9zcyB6ZXJvIGludG8gbmVnYXRpdmUgaW50ZWdlcnMgZm9yIEdyYWRlIDYgcHJhY3RpY2VcbiAgICBiID0gYSArIHJhbmRJbnQoMiwgOSk7XG4gIH1cbiAgY29uc3QgYW5zID0gYSAtIGI7XG4gIGNvbnN0IHByb21wdCA9IGAke2F9IC0gJHtifSA9ID9gO1xuICBjb25zdCBkaXN0cmFjdG9ycyA9IGJ1aWxkTnVtZXJpY0Rpc3RyYWN0b3JzKGFucywgW1xuICAgIC1hbnMsXG4gICAgYSArIGIsXG4gICAgYiAtIGEsXG4gICAgYW5zICsgMSxcbiAgICBhbnMgLSAxLFxuICBdKTtcbiAgcmV0dXJuIHtcbiAgICBzb2w6ICc2LkNFLjInLFxuICAgIHByb21wdCxcbiAgICBhbnN3ZXI6IFN0cmluZyhhbnMpLFxuICAgIG51bWVyaWNWYWx1ZTogYW5zLFxuICAgIGRpc3RyYWN0b3JzLFxuICAgIGhpbnQ6IGAke2F9IC0gJHtifSA9ICR7YW5zfWAsXG4gICAgZGlmZmljdWx0eTogMSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gZ2VuU3VidHJhY3ROZWdhdGl2ZSgpOiBNYXRoUHJvYmxlbSB7XG4gIGNvbnN0IGEgPSByYW5kSW50KC0xMCwgMTApO1xuICBjb25zdCBiID0gLXJhbmRJbnQoMSwgMTApO1xuICBjb25zdCBhbnMgPSBhIC0gYjsgLy8gYSArIHxifFxuICBjb25zdCBwcm9tcHQgPSBgJHthfSAtICgke2J9KSA9ID9gO1xuICBjb25zdCBkaXN0cmFjdG9ycyA9IGJ1aWxkTnVtZXJpY0Rpc3RyYWN0b3JzKGFucywgW1xuICAgIGEgKyBiLCAvLyBjb21tb24gZXJyb3I6IHN1YnRyYWN0aW5nIGluc3RlYWQgb2YgYWRkaW5nXG4gICAgLWFucyxcbiAgICAtKE1hdGguYWJzKGEpICsgTWF0aC5hYnMoYikpLFxuICAgIGFucyAtIDIsXG4gIF0pO1xuICByZXR1cm4ge1xuICAgIHNvbDogJzYuQ0UuMicsXG4gICAgcHJvbXB0LFxuICAgIGFuc3dlcjogU3RyaW5nKGFucyksXG4gICAgbnVtZXJpY1ZhbHVlOiBhbnMsXG4gICAgZGlzdHJhY3RvcnMsXG4gICAgaGludDogYCR7YX0gLSAoJHtifSkgPSAke2F9ICsgJHtNYXRoLmFicyhiKX0gPSAke2Fuc31gLFxuICAgIGRpZmZpY3VsdHk6IDIsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGdlbk11bHRpcGx5SW50ZWdlcnMoKTogTWF0aFByb2JsZW0ge1xuICBjb25zdCBhID0gcmFuZEludCgtNywgNykgfHwgLTM7XG4gIGxldCBiID0gcmFuZEludCgtNiwgNikgfHwgLTQ7XG4gIGlmIChhID4gMCAmJiBiID4gMCkgYiA9IC1iO1xuICBjb25zdCBhbnMgPSBhICogYjtcbiAgY29uc3QgcHJvbXB0ID0gYCR7Zm10U2lnbmVkKGEpfSBcdTAwRDcgJHtmbXRTaWduZWQoYil9ID0gP2A7XG4gIGNvbnN0IGRpc3RyYWN0b3JzID0gYnVpbGROdW1lcmljRGlzdHJhY3RvcnMoYW5zLCBbXG4gICAgLWFucyxcbiAgICBhICsgYixcbiAgICBhbnMgKyBNYXRoLmFicyhhKSxcbiAgICBhbnMgLSBNYXRoLmFicyhiKSxcbiAgXSk7XG4gIGNvbnN0IHJ1bGUgPVxuICAgIGEgPCAwICYmIGIgPCAwXG4gICAgICA/ICduZWdhdGl2ZSBcdTAwRDcgbmVnYXRpdmUgPSBwb3NpdGl2ZSdcbiAgICAgIDogJ2RpZmZlcmVudCBzaWducyA9IG5lZ2F0aXZlJztcbiAgcmV0dXJuIHtcbiAgICBzb2w6ICc2LkNFLjInLFxuICAgIHByb21wdCxcbiAgICBhbnN3ZXI6IFN0cmluZyhhbnMpLFxuICAgIG51bWVyaWNWYWx1ZTogYW5zLFxuICAgIGRpc3RyYWN0b3JzLFxuICAgIGhpbnQ6IGAke3J1bGV9IFx1MjE5MiAke2Fuc31gLFxuICAgIGRpZmZpY3VsdHk6IDIsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGdlbkRpdmlkZUludGVnZXJzKCk6IE1hdGhQcm9ibGVtIHtcbiAgY29uc3QgZGl2aXNvciA9IHBpY2soWy02LCAtNSwgLTQsIC0zLCAtMiwgMiwgMywgNCwgNSwgNl0pO1xuICBsZXQgcXVvdGllbnQgPSByYW5kSW50KC02LCA2KTtcbiAgaWYgKHF1b3RpZW50ID09PSAwKSBxdW90aWVudCA9IC0zO1xuICBpZiAoZGl2aXNvciA+IDAgJiYgcXVvdGllbnQgPiAwKSBxdW90aWVudCA9IC1xdW90aWVudDtcbiAgY29uc3QgZGl2aWRlbmQgPSBkaXZpc29yICogcXVvdGllbnQ7XG4gIGNvbnN0IHByb21wdCA9IGAke2RpdmlkZW5kfSBcdTAwRjcgJHtmbXRTaWduZWQoZGl2aXNvcil9ID0gP2A7XG4gIGNvbnN0IGRpc3RyYWN0b3JzID0gYnVpbGROdW1lcmljRGlzdHJhY3RvcnMocXVvdGllbnQsIFtcbiAgICAtcXVvdGllbnQsXG4gICAgcXVvdGllbnQgKyAxLFxuICAgIHF1b3RpZW50IC0gMSxcbiAgICBkaXZpZGVuZCAtIGRpdmlzb3IsXG4gIF0pO1xuICByZXR1cm4ge1xuICAgIHNvbDogJzYuQ0UuMicsXG4gICAgcHJvbXB0LFxuICAgIGFuc3dlcjogU3RyaW5nKHF1b3RpZW50KSxcbiAgICBudW1lcmljVmFsdWU6IHF1b3RpZW50LFxuICAgIGRpc3RyYWN0b3JzLFxuICAgIGhpbnQ6IGAke2RpdmlkZW5kfSBcdTAwRjcgJHtmbXRTaWduZWQoZGl2aXNvcil9ID0gJHtxdW90aWVudH1gLFxuICAgIGRpZmZpY3VsdHk6IDIsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGdlbkFic29sdXRlVmFsdWVFeHByKCk6IE1hdGhQcm9ibGVtIHtcbiAgY29uc3QgdmFyaWFudCA9IHJhbmRJbnQoMCwgMik7XG4gIGlmICh2YXJpYW50ID09PSAwKSB7XG4gICAgLy8gLXxhIC0gYnxcbiAgICBjb25zdCBhID0gcmFuZEludCgyLCA5KTtcbiAgICBjb25zdCBiID0gYSArIHJhbmRJbnQoMiwgNyk7IC8vIGluc2lkZSBpcyBuZWdhdGl2ZVxuICAgIGNvbnN0IGluc2lkZSA9IGEgLSBiO1xuICAgIGNvbnN0IGFucyA9IC1NYXRoLmFicyhpbnNpZGUpO1xuICAgIGNvbnN0IHByb21wdCA9IGAtfCR7YX0gLSAke2J9fCA9ID9gO1xuICAgIGNvbnN0IGRpc3RyYWN0b3JzID0gYnVpbGROdW1lcmljRGlzdHJhY3RvcnMoYW5zLCBbXG4gICAgICBNYXRoLmFicyhpbnNpZGUpLCAvLyBmb3Jnb3Qgb3V0ZXIgbmVnYXRpdmVcbiAgICAgIGEgKyBiLFxuICAgICAgLShhICsgYiksXG4gICAgICBhbnMgLSAxLFxuICAgIF0pO1xuICAgIHJldHVybiB7XG4gICAgICBzb2w6ICc2LkNFLjInLFxuICAgICAgcHJvbXB0LFxuICAgICAgYW5zd2VyOiBTdHJpbmcoYW5zKSxcbiAgICAgIG51bWVyaWNWYWx1ZTogYW5zLFxuICAgICAgZGlzdHJhY3RvcnMsXG4gICAgICBoaW50OiBgfCR7aW5zaWRlfXwgPSAke01hdGguYWJzKGluc2lkZSl9LCB0aGVuIG5lZ2F0ZSBcdTIxOTIgJHthbnN9YCxcbiAgICAgIGRpZmZpY3VsdHk6IDMsXG4gICAgfTtcbiAgfVxuICBpZiAodmFyaWFudCA9PT0gMSkge1xuICAgIC8vIHxhICsgYnxcbiAgICBjb25zdCBhID0gLXJhbmRJbnQoMywgMTApO1xuICAgIGNvbnN0IGIgPSByYW5kSW50KDEsIDEyKTtcbiAgICBjb25zdCBpbnNpZGUgPSBhICsgYjtcbiAgICBjb25zdCBhbnMgPSBNYXRoLmFicyhpbnNpZGUpO1xuICAgIGNvbnN0IHByb21wdCA9IGB8JHthfSArICR7Yn18ID0gP2A7XG4gICAgY29uc3QgZGlzdHJhY3RvcnMgPSBidWlsZE51bWVyaWNEaXN0cmFjdG9ycyhhbnMsIFtcbiAgICAgIC1hbnMsXG4gICAgICBNYXRoLmFicyhhKSArIE1hdGguYWJzKGIpLFxuICAgICAgTWF0aC5hYnMoYSkgLSBiLFxuICAgICAgYW5zICsgMixcbiAgICBdKTtcbiAgICByZXR1cm4ge1xuICAgICAgc29sOiAnNi5DRS4yJyxcbiAgICAgIHByb21wdCxcbiAgICAgIGFuc3dlcjogU3RyaW5nKGFucyksXG4gICAgICBudW1lcmljVmFsdWU6IGFucyxcbiAgICAgIGRpc3RyYWN0b3JzLFxuICAgICAgaGludDogYHwke2F9ICsgJHtifXwgPSB8JHtpbnNpZGV9fCA9ICR7YW5zfWAsXG4gICAgICBkaWZmaWN1bHR5OiAzLFxuICAgIH07XG4gIH1cbiAgLy8gfC1hfCAtIGJcbiAgY29uc3QgYSA9IC1yYW5kSW50KDMsIDEwKTtcbiAgY29uc3QgYiA9IHJhbmRJbnQoNCwgMTIpO1xuICBjb25zdCBhbnMgPSBNYXRoLmFicyhhKSAtIGI7XG4gIGNvbnN0IHByb21wdCA9IGB8JHthfXwgLSAke2J9ID0gP2A7XG4gIGNvbnN0IGRpc3RyYWN0b3JzID0gYnVpbGROdW1lcmljRGlzdHJhY3RvcnMoYW5zLCBbXG4gICAgYSAtIGIsXG4gICAgTWF0aC5hYnMoYSkgKyBiLFxuICAgIC1hbnMsXG4gICAgYW5zICsgMixcbiAgXSk7XG4gIHJldHVybiB7XG4gICAgc29sOiAnNi5DRS4yJyxcbiAgICBwcm9tcHQsXG4gICAgYW5zd2VyOiBTdHJpbmcoYW5zKSxcbiAgICBudW1lcmljVmFsdWU6IGFucyxcbiAgICBkaXN0cmFjdG9ycyxcbiAgICBoaW50OiBgfCR7YX18ID0gJHtNYXRoLmFicyhhKX0sIHRoZW4gJHtNYXRoLmFicyhhKX0gLSAke2J9ID0gJHthbnN9YCxcbiAgICBkaWZmaWN1bHR5OiAzLFxuICB9O1xufVxuXG5mdW5jdGlvbiBnZW5Xb3JkUHJvYmxlbSgpOiBNYXRoUHJvYmxlbSB7XG4gIGNvbnN0IHRlbXBsYXRlczogQXJyYXk8KCkgPT4gTWF0aFByb2JsZW0+ID0gW1xuICAgICgpID0+IHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gLXJhbmRJbnQoMywgMTIpO1xuICAgICAgY29uc3QgcmlzZSA9IHJhbmRJbnQoNSwgMTYpO1xuICAgICAgY29uc3QgYW5zID0gc3RhcnQgKyByaXNlO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc29sOiAnNi5DRS4yJyxcbiAgICAgICAgcHJvbXB0OiBgVGVtcCAke3N0YXJ0fVx1MDBCMEYgcmlzZXMgJHtyaXNlfVx1MDBCMEYuIE5vdz9gLFxuICAgICAgICBhbnN3ZXI6IFN0cmluZyhhbnMpLFxuICAgICAgICBudW1lcmljVmFsdWU6IGFucyxcbiAgICAgICAgZGlzdHJhY3RvcnM6IGJ1aWxkTnVtZXJpY0Rpc3RyYWN0b3JzKGFucywgW1xuICAgICAgICAgIHN0YXJ0IC0gcmlzZSxcbiAgICAgICAgICAtYW5zLFxuICAgICAgICAgIHJpc2UgLSBNYXRoLmFicyhzdGFydCkgKyAyLFxuICAgICAgICBdKSxcbiAgICAgICAgaGludDogYCR7c3RhcnR9ICsgJHtyaXNlfSA9ICR7YW5zfVx1MDBCMEZgLFxuICAgICAgICBkaWZmaWN1bHR5OiAzLFxuICAgICAgfTtcbiAgICB9LFxuICAgICgpID0+IHtcbiAgICAgIGNvbnN0IGRlcHRoID0gLXJhbmRJbnQoNiwgMTUpO1xuICAgICAgY29uc3QgZGl2ZSA9IHJhbmRJbnQoMywgOSk7XG4gICAgICBjb25zdCBhbnMgPSBkZXB0aCAtIGRpdmU7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzb2w6ICc2LkNFLjInLFxuICAgICAgICBwcm9tcHQ6IGBEaXZlciBhdCAke2RlcHRofW0gZGl2ZXMgJHtkaXZlfW0gZGVlcGVyP2AsXG4gICAgICAgIGFuc3dlcjogU3RyaW5nKGFucyksXG4gICAgICAgIG51bWVyaWNWYWx1ZTogYW5zLFxuICAgICAgICBkaXN0cmFjdG9yczogYnVpbGROdW1lcmljRGlzdHJhY3RvcnMoYW5zLCBbXG4gICAgICAgICAgZGVwdGggKyBkaXZlLFxuICAgICAgICAgIC1hbnMsXG4gICAgICAgICAgZGl2ZSAtIE1hdGguYWJzKGRlcHRoKSxcbiAgICAgICAgXSksXG4gICAgICAgIGhpbnQ6IGAke2RlcHRofSAtICR7ZGl2ZX0gPSAke2Fuc31tYCxcbiAgICAgICAgZGlmZmljdWx0eTogMyxcbiAgICAgIH07XG4gICAgfSxcbiAgICAoKSA9PiB7XG4gICAgICBjb25zdCBzdGFydCA9IHJhbmRJbnQoNCwgMTApO1xuICAgICAgY29uc3QgZHJvcCA9IHJhbmRJbnQoOCwgMTYpO1xuICAgICAgY29uc3QgYW5zID0gc3RhcnQgLSBkcm9wO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc29sOiAnNi5DRS4yJyxcbiAgICAgICAgcHJvbXB0OiBgRWxldmF0aW9uICR7c3RhcnR9bSBkcm9wcyAke2Ryb3B9bS4gTm93P2AsXG4gICAgICAgIGFuc3dlcjogU3RyaW5nKGFucyksXG4gICAgICAgIG51bWVyaWNWYWx1ZTogYW5zLFxuICAgICAgICBkaXN0cmFjdG9yczogYnVpbGROdW1lcmljRGlzdHJhY3RvcnMoYW5zLCBbXG4gICAgICAgICAgLWFucyxcbiAgICAgICAgICBzdGFydCArIGRyb3AsXG4gICAgICAgICAgYW5zIC0gMixcbiAgICAgICAgXSksXG4gICAgICAgIGhpbnQ6IGAke3N0YXJ0fSAtICR7ZHJvcH0gPSAke2Fuc31tYCxcbiAgICAgICAgZGlmZmljdWx0eTogMyxcbiAgICAgIH07XG4gICAgfSxcbiAgICAoKSA9PiB7XG4gICAgICBjb25zdCBvd2UgPSAtcmFuZEludCg1LCAxMik7XG4gICAgICBjb25zdCBlYXJuID0gcmFuZEludCgxMCwgMjApO1xuICAgICAgY29uc3Qgc3BlbmQgPSByYW5kSW50KDIsIDYpO1xuICAgICAgY29uc3QgYW5zID0gb3dlICsgZWFybiAtIHNwZW5kO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc29sOiAnNi5DRS4yJyxcbiAgICAgICAgcHJvbXB0OiBgU3RhcnQgJCR7b3dlfSwgZWFybiAkJHtlYXJufSwgc3BlbmQgJCR7c3BlbmR9P2AsXG4gICAgICAgIGFuc3dlcjogU3RyaW5nKGFucyksXG4gICAgICAgIG51bWVyaWNWYWx1ZTogYW5zLFxuICAgICAgICBkaXN0cmFjdG9yczogYnVpbGROdW1lcmljRGlzdHJhY3RvcnMoYW5zLCBbXG4gICAgICAgICAgb3dlICsgZWFybiArIHNwZW5kLFxuICAgICAgICAgIC1hbnMsXG4gICAgICAgICAgZWFybiAtIHNwZW5kLFxuICAgICAgICBdKSxcbiAgICAgICAgaGludDogYCR7b3dlfSArICR7ZWFybn0gLSAke3NwZW5kfSA9ICR7YW5zfWAsXG4gICAgICAgIGRpZmZpY3VsdHk6IDMsXG4gICAgICB9O1xuICAgIH0sXG4gIF07XG4gIHJldHVybiBwaWNrKHRlbXBsYXRlcykoKTtcbn1cblxuLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4vLyA2Lk5TLjI6IEFic29sdXRlIHZhbHVlIGFzIGRpc3RhbmNlIGZyb20gemVybywgY29tcGFyaW5nICYgb3JkZXJpbmcgaW50ZWdlcnNcbi8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG5mdW5jdGlvbiBnZW5BYnNvbHV0ZURpc3RhbmNlKCk6IE1hdGhQcm9ibGVtIHtcbiAgY29uc3QgbiA9IC1yYW5kSW50KDMsIDE4KTtcbiAgY29uc3QgYW5zID0gTWF0aC5hYnMobik7XG4gIGNvbnN0IHVzZVdvcmQgPSBNYXRoLnJhbmRvbSgpIDwgMC41NTtcbiAgY29uc3QgcHJvbXB0ID0gdXNlV29yZCA/IGBEaXN0YW5jZSBvZiAke259IGZyb20gMD9gIDogYHwke259fCA9ID9gO1xuICBjb25zdCBkaXN0cmFjdG9ycyA9IGJ1aWxkTnVtZXJpY0Rpc3RyYWN0b3JzKGFucywgW24sIGFucyAtIDEsIGFucyArIDEsIDBdKTtcbiAgcmV0dXJuIHtcbiAgICBzb2w6ICc2Lk5TLjInLFxuICAgIHByb21wdCxcbiAgICBhbnN3ZXI6IFN0cmluZyhhbnMpLFxuICAgIG51bWVyaWNWYWx1ZTogYW5zLFxuICAgIGRpc3RyYWN0b3JzLFxuICAgIGhpbnQ6IGBBYnNvbHV0ZSB2YWx1ZSBpcyBkaXN0YW5jZSBmcm9tIDA6IHwke259fCA9ICR7YW5zfWAsXG4gICAgZGlmZmljdWx0eTogMSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gZ2VuQ29tcGFyZUludGVnZXJzKCk6IE1hdGhQcm9ibGVtIHtcbiAgY29uc3QgZmluZEdyZWF0ZXN0ID0gTWF0aC5yYW5kb20oKSA8IDAuNTtcbiAgY29uc3QgcG9vbCA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAvLyBJbmNsdWRlIG1vc3RseSBuZWdhdGl2ZSBpbnRlZ2VycyBzbyBzdHVkZW50cyBwcmFjdGljZSBuZWdhdGl2ZSBvcmRlcmluZyFcbiAgd2hpbGUgKHBvb2wuc2l6ZSA8IDQpIHtcbiAgICBwb29sLmFkZChyYW5kSW50KC0xNiwgNCkpO1xuICB9XG4gIGNvbnN0IG51bXMgPSBBcnJheS5mcm9tKHBvb2wpO1xuICBjb25zdCBhbnMgPSBmaW5kR3JlYXRlc3QgPyBNYXRoLm1heCguLi5udW1zKSA6IE1hdGgubWluKC4uLm51bXMpO1xuICBjb25zdCBkaXN0cmFjdG9ycyA9IG51bXMuZmlsdGVyKCh4KSA9PiB4ICE9PSBhbnMpLm1hcChTdHJpbmcpO1xuICBjb25zdCBwcm9tcHQgPSBmaW5kR3JlYXRlc3RcbiAgICA/IGBFYXQgdGhlIEdSRUFURVNUIGludGVnZXIhYFxuICAgIDogYEVhdCB0aGUgTEVBU1QgaW50ZWdlciFgO1xuICByZXR1cm4ge1xuICAgIHNvbDogJzYuTlMuMicsXG4gICAgcHJvbXB0LFxuICAgIGFuc3dlcjogU3RyaW5nKGFucyksXG4gICAgbnVtZXJpY1ZhbHVlOiBhbnMsXG4gICAgZGlzdHJhY3RvcnMsXG4gICAgaGludDogZmluZEdyZWF0ZXN0XG4gICAgICA/IGAke2Fuc30gaXMgZmFydGhlc3QgcmlnaHQgb24gdGhlIG51bWJlciBsaW5lYFxuICAgICAgOiBgJHthbnN9IGlzIGZhcnRoZXN0IGxlZnQgb24gdGhlIG51bWJlciBsaW5lYCxcbiAgICBkaWZmaWN1bHR5OiAyLFxuICB9O1xufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbi8vIDYuTUcuMzogQ29vcmRpbmF0ZSBQbGFuZSBcdTIwMTQgUXVhZHJhbnRzIElcdTIwMTNJViBhbmQgeC95IGNvb3JkaW5hdGVzXG4vLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuZnVuY3Rpb24gZ2VuUXVhZHJhbnRRdWVzdGlvbigpOiBNYXRoUHJvYmxlbSB7XG4gIGNvbnN0IHF1YWRyYW50czogQXJyYXk8eyBxOiBzdHJpbmc7IHN4OiBudW1iZXI7IHN5OiBudW1iZXI7IGRlc2M6IHN0cmluZyB9PiA9IFtcbiAgICB7IHE6ICdJJywgc3g6IDEsIHN5OiAxLCBkZXNjOiAnKCssICspIFx1MjE5MiBRdWFkcmFudCBJJyB9LFxuICAgIHsgcTogJ0lJJywgc3g6IC0xLCBzeTogMSwgZGVzYzogJygtLCArKSBcdTIxOTIgUXVhZHJhbnQgSUknIH0sXG4gICAgeyBxOiAnSUlJJywgc3g6IC0xLCBzeTogLTEsIGRlc2M6ICcoLSwgLSkgXHUyMTkyIFF1YWRyYW50IElJSScgfSxcbiAgICB7IHE6ICdJVicsIHN4OiAxLCBzeTogLTEsIGRlc2M6ICcoKywgLSkgXHUyMTkyIFF1YWRyYW50IElWJyB9LFxuICBdO1xuICBjb25zdCBjaG9zZW4gPSBwaWNrKHF1YWRyYW50cyk7XG4gIGNvbnN0IHggPSBjaG9zZW4uc3ggKiByYW5kSW50KDEsIDgpO1xuICBjb25zdCB5ID0gY2hvc2VuLnN5ICogcmFuZEludCgxLCA2KTtcbiAgY29uc3QgZGlzdHJhY3RvcnMgPSBxdWFkcmFudHNcbiAgICAuZmlsdGVyKChpdGVtKSA9PiBpdGVtLnEgIT09IGNob3Nlbi5xKVxuICAgIC5tYXAoKGl0ZW0pID0+IGl0ZW0ucSk7XG4gIHJldHVybiB7XG4gICAgc29sOiAnNi5NRy4zJyxcbiAgICBwcm9tcHQ6IGBXaGljaCBxdWFkcmFudCBpcyAoJHt4fSwgJHt5fSkgaW4/YCxcbiAgICBhbnN3ZXI6IGNob3Nlbi5xLFxuICAgIG51bWVyaWNWYWx1ZTogbnVsbCxcbiAgICBkaXN0cmFjdG9ycyxcbiAgICBoaW50OiBgKCR7eH0sICR7eX0pIGhhcyBzaWducyAke2Nob3Nlbi5kZXNjfWAsXG4gICAgZGlmZmljdWx0eTogMixcbiAgfTtcbn1cblxuZnVuY3Rpb24gZ2VuQ29vcmRpbmF0ZVZhbHVlUXVlc3Rpb24oKTogTWF0aFByb2JsZW0ge1xuICBjb25zdCBhc2tYID0gTWF0aC5yYW5kb20oKSA8IDAuNTtcbiAgY29uc3QgeCA9IHJhbmRJbnQoLTgsIDgpIHx8IC0zO1xuICBsZXQgeSA9IHJhbmRJbnQoLTYsIDYpIHx8IDQ7XG4gIGlmICh4ID09PSB5KSB5ID0gLXkgfHwgMjtcbiAgY29uc3QgYW5zID0gYXNrWCA/IHggOiB5O1xuICBjb25zdCBvdGhlciA9IGFza1ggPyB5IDogeDtcbiAgY29uc3QgcHJvbXB0ID0gYXNrWFxuICAgID8gYHgtY29vcmRpbmF0ZSBvZiAoJHt4fSwgJHt5fSk/YFxuICAgIDogYHktY29vcmRpbmF0ZSBvZiAoJHt4fSwgJHt5fSk/YDtcbiAgY29uc3QgZGlzdHJhY3RvcnMgPSBidWlsZE51bWVyaWNEaXN0cmFjdG9ycyhhbnMsIFtvdGhlciwgLWFucywgLW90aGVyXSk7XG4gIHJldHVybiB7XG4gICAgc29sOiAnNi5NRy4zJyxcbiAgICBwcm9tcHQsXG4gICAgYW5zd2VyOiBTdHJpbmcoYW5zKSxcbiAgICBudW1lcmljVmFsdWU6IGFucyxcbiAgICBkaXN0cmFjdG9ycyxcbiAgICBoaW50OiBgSW4gKHgsIHkpLCAke2Fza1ggPyBgeCA9ICR7eH1gIDogYHkgPSAke3l9YH1gLFxuICAgIGRpZmZpY3VsdHk6IDIsXG4gIH07XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuLy8gUHVibGljIGdlbmVyYXRvciB3aXRoIHByb2dyZXNzaXZlIGRpZmZpY3VsdHkgJiBiYWxhbmNlZCBWQSBTT0wgY292ZXJhZ2Vcbi8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RGlmZmljdWx0eUxldmVsKGVxdWF0aW9uc1NvbHZlZDogbnVtYmVyKTogMSB8IDIgfCAzIHtcbiAgaWYgKGVxdWF0aW9uc1NvbHZlZCA8IDMpIHJldHVybiAxO1xuICBpZiAoZXF1YXRpb25zU29sdmVkIDwgNykgcmV0dXJuIDI7XG4gIHJldHVybiAzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVQcm9ibGVtKFxuICBlcXVhdGlvbnNTb2x2ZWQ6IG51bWJlcixcbiAgbGFzdFNvbD86IFNvbFN0YW5kYXJkXG4pOiBNYXRoUHJvYmxlbSB7XG4gIGNvbnN0IGxldmVsID0gZ2V0RGlmZmljdWx0eUxldmVsKGVxdWF0aW9uc1NvbHZlZCk7XG5cbiAgaWYgKGxldmVsID09PSAxKSB7XG4gICAgLy8gRnJpZW5kbHkgcmFtcDogaW50ZWdlciBhZGRpdGlvbi9zdWJ0cmFjdGlvbiArIHNpbXBsZSBhYnNvbHV0ZSB2YWx1ZSBkaXN0YW5jZVxuICAgIGNvbnN0IHBvb2wgPSBbXG4gICAgICBnZW5BZGRTaW1wbGUsXG4gICAgICBnZW5BZGRTaW1wbGUsXG4gICAgICBnZW5TdWJ0cmFjdEJhc2ljLFxuICAgICAgZ2VuU3VidHJhY3RCYXNpYyxcbiAgICAgIGdlbkFic29sdXRlRGlzdGFuY2UsXG4gICAgXTtcbiAgICByZXR1cm4gcGljayhwb29sKSgpO1xuICB9XG5cbiAgaWYgKGxldmVsID09PSAyKSB7XG4gICAgLy8gSW50cm9kdWNlIHN1YnRyYWN0aW5nIG5lZ2F0aXZlcywgbXVsdGlwbHkvZGl2aWRlLCBjb21wYXJlLCBhbmQgY29vcmRpbmF0ZSBwbGFuZVxuICAgIGNvbnN0IHBvb2wgPSBbXG4gICAgICBnZW5TdWJ0cmFjdE5lZ2F0aXZlLFxuICAgICAgZ2VuU3VidHJhY3ROZWdhdGl2ZSxcbiAgICAgIGdlbk11bHRpcGx5SW50ZWdlcnMsXG4gICAgICBnZW5EaXZpZGVJbnRlZ2VycyxcbiAgICAgIGdlbkNvbXBhcmVJbnRlZ2VycyxcbiAgICAgIGdlblF1YWRyYW50UXVlc3Rpb24sXG4gICAgICBnZW5Db29yZGluYXRlVmFsdWVRdWVzdGlvbixcbiAgICBdO1xuICAgIGxldCBwcm9iID0gcGljayhwb29sKSgpO1xuICAgIC8vIFNsaWdodCBudWRnZSB0byB2YXJ5IFNPTCBzdGFuZGFyZHMgYmFjay10by1iYWNrXG4gICAgaWYgKGxhc3RTb2wgJiYgcHJvYi5zb2wgPT09IGxhc3RTb2wgJiYgTWF0aC5yYW5kb20oKSA8IDAuNCkge1xuICAgICAgcHJvYiA9IHBpY2socG9vbCkoKTtcbiAgICB9XG4gICAgcmV0dXJuIHByb2I7XG4gIH1cblxuICAvLyBMZXZlbCAzKzogRnVsbCBWQSBTT0wgNi5DRS4yICsgNi5OUy4yICsgNi5NRy4zIHNob3djYXNlXG4gIGNvbnN0IHBvb2wgPSBbXG4gICAgZ2VuU3VidHJhY3ROZWdhdGl2ZSxcbiAgICBnZW5NdWx0aXBseUludGVnZXJzLFxuICAgIGdlbkRpdmlkZUludGVnZXJzLFxuICAgIGdlbkFic29sdXRlVmFsdWVFeHByLFxuICAgIGdlbkFic29sdXRlVmFsdWVFeHByLFxuICAgIGdlbldvcmRQcm9ibGVtLFxuICAgIGdlbkFic29sdXRlRGlzdGFuY2UsXG4gICAgZ2VuQ29tcGFyZUludGVnZXJzLFxuICAgIGdlblF1YWRyYW50UXVlc3Rpb24sXG4gICAgZ2VuQ29vcmRpbmF0ZVZhbHVlUXVlc3Rpb24sXG4gIF07XG4gIGxldCBwcm9iID0gcGljayhwb29sKSgpO1xuICBpZiAobGFzdFNvbCAmJiBwcm9iLnNvbCA9PT0gbGFzdFNvbCAmJiBNYXRoLnJhbmRvbSgpIDwgMC40NSkge1xuICAgIHByb2IgPSBwaWNrKHBvb2wpKCk7XG4gIH1cbiAgcmV0dXJuIHByb2I7XG59XG4iLCAiY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZnVuY3Rpb24gZ2V0TG9jYWxTdG9yYWdlU2FmZSgpOiBTdG9yYWdlIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5sb2NhbFN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IGsgPSAnX19wZl9wcm9iZV9fJztcbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrLCAnMScpO1xuICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5yZW1vdmVJdGVtKGspO1xuICAgICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2U7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIHRocm93cyBTZWN1cml0eUVycm9yXG4gIH1cbiAgcmV0dXJuIG51bGw7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzdG9yYWdlR2V0PFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHBmKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICAgIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUoZGVmYXVsdFZhbHVlKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiByZXMgPT09IG51bGwgfHwgcmVzID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiByZXM7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIH1cbiAgfVxuICBjb25zdCBscyA9IGdldExvY2FsU3RvcmFnZVNhZmUoKTtcbiAgaWYgKGxzKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGxzLmdldEl0ZW0oYGludGVnZXJfc2xpdGhlcl8ke2tleX1gKTtcbiAgICAgIGlmIChyYXcgIT09IG51bGwpIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBwYXJzZSBlcnJvcnNcbiAgICB9XG4gIH1cbiAgcmV0dXJuIG1lbW9yeUZhbGxiYWNrLmhhcyhrZXkpID8gKG1lbW9yeUZhbGxiYWNrLmdldChrZXkpIGFzIFQpIDogZGVmYXVsdFZhbHVlO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc3RvcmFnZVNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgdmFsdWUpO1xuICBjb25zdCBwZiA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGYpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgcGYuc2V0KGtleSwgdmFsdWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gZmFsbGJhY2sgc2lsZW50bHlcbiAgICB9XG4gIH1cbiAgY29uc3QgbHMgPSBnZXRMb2NhbFN0b3JhZ2VTYWZlKCk7XG4gIGlmIChscykge1xuICAgIHRyeSB7XG4gICAgICBscy5zZXRJdGVtKGBpbnRlZ2VyX3NsaXRoZXJfJHtrZXl9YCwgSlNPTi5zdHJpbmdpZnkodmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBxdW90YSBlcnJvcnNcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGdldHRlcjogKCkgPT4gUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBwZiA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGY/Lm9uQXV0b1NhdmUpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIHBmLm9uQXV0b1NhdmUoKCkgPT4gZ2V0dGVyKCksIHsgaW50ZXJ2YWxNczogMTAwMDAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gKCkgPT4ge307XG4gICAgfVxuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoR2FtZXBhZChhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoeyBkcGFkOiAnYXJyb3dzJyB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKG51bGwpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gaWdub3JlIGlmIGdhbWVwYWQgc2NyaXB0IHVuYXZhaWxhYmxlXG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDR25CLE1BQU0sbUJBQW1CLENBQUMsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFO0FBRXBFLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLElBQ0EsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBQ1gsY0FBbUM7QUFBQSxJQUUzQyxZQUFZLE9BQXFCO0FBQy9CLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFNBQVMsTUFBcUI7QUFDbkMsV0FBSyxRQUFRO0FBQ2IsV0FBSyxNQUFNLE1BQU0sT0FBTztBQUN4QixVQUFJLEtBQUssS0FBSztBQUNaLFlBQUksUUFBUSxLQUFLLElBQUksV0FBVztBQUM5QixlQUFLLElBQUksTUFBTTtBQUFBLFFBQ2pCLFdBQVcsQ0FBQyxRQUFRLEtBQUssVUFBVTtBQUNqQyxjQUFJLEtBQUssSUFBSSxVQUFVO0FBQ3JCLGlCQUFLLElBQUksT0FBTztBQUFBLFVBQ2xCLFdBQVcsQ0FBQyxLQUFLLElBQUksV0FBVztBQUM5QixpQkFBSyxJQUFJLEtBQUs7QUFBQSxVQUNoQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxTQUFTLENBQUMsS0FBSyxLQUFLO0FBQ3pCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixVQUFJLEtBQUssVUFBVTtBQUNqQixZQUFJLENBQUMsS0FBSyxTQUFTLEtBQUssT0FBTyxDQUFDLEtBQUssSUFBSSxXQUFXO0FBQ2xELGNBQUksS0FBSyxJQUFJLFNBQVUsTUFBSyxJQUFJLE9BQU87QUFBQSxjQUNsQyxNQUFLLElBQUksS0FBSztBQUFBLFFBQ3JCO0FBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxXQUFXO0FBRWhCLFVBQUk7QUFDRixjQUFNLFdBQ0osT0FBTyxnQkFDTixPQUNFO0FBQ0wsWUFBSSxZQUFZLENBQUMsS0FBSyxhQUFhO0FBQ2pDLGVBQUssY0FBYyxJQUFJLFNBQVM7QUFBQSxRQUNsQztBQUNBLFlBQUksS0FBSyxlQUFlLEtBQUssWUFBWSxVQUFVLGFBQWE7QUFDOUQsZUFBSyxLQUFLLFlBQVksT0FBTztBQUFBLFFBQy9CO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUVBLFVBQUk7QUFDRixZQUFJLENBQUMsS0FBSyxPQUFPLEtBQUssTUFBTSxNQUFNLE1BQU0sT0FBTyxlQUFlLEdBQUc7QUFDL0QsZUFBSyxNQUFNLEtBQUssTUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQUEsWUFDL0MsTUFBTTtBQUFBLFlBQ04sUUFBUTtBQUFBLFVBQ1YsQ0FBQztBQUFBLFFBQ0g7QUFDQSxhQUFLLE1BQU0sTUFBTSxPQUFPLEtBQUs7QUFDN0IsWUFBSSxDQUFDLEtBQUssU0FBUyxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksV0FBVztBQUNsRCxlQUFLLElBQUksS0FBSztBQUFBLFFBQ2hCO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGlCQUFpQixRQUFzQjtBQUM1QyxVQUFJLEtBQUssU0FBUyxDQUFDLEtBQUssU0FBVTtBQUNsQyxVQUFJO0FBQ0YsY0FBTSxNQUFNLEtBQUs7QUFDakIsWUFBSSxDQUFDLElBQUs7QUFDVixZQUFJLElBQUksVUFBVSxZQUFhLE1BQUssSUFBSSxPQUFPO0FBRS9DLGNBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsU0FBUyxDQUFDLEdBQUcsaUJBQWlCLFNBQVMsQ0FBQztBQUN6RSxjQUFNLFFBQVEsaUJBQWlCLEdBQUc7QUFDbEMsY0FBTSxXQUFXLFNBQVMsS0FBSyxJQUFJLEdBQUcsUUFBUSxFQUFFO0FBQ2hELGNBQU0sTUFBTSxJQUFJO0FBR2hCLGNBQU0sUUFBUTtBQUFBLFVBQ1osRUFBRSxNQUFNLFVBQVUsT0FBTyxLQUFLLEtBQUssT0FBTyxNQUFNLEtBQUs7QUFBQSxVQUNyRCxFQUFFLE1BQU0sV0FBVyxPQUFPLE9BQU8sTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNLEtBQUs7QUFBQSxRQUN0RTtBQUVBLG1CQUFXLEtBQUssT0FBTztBQUNyQixnQkFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQUksT0FBTztBQUNYLGNBQUksVUFBVSxlQUFlLEVBQUUsTUFBTSxFQUFFLEtBQUs7QUFHNUMsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxpQkFBTyxPQUFPO0FBQ2QsaUJBQU8sVUFBVSxlQUFlLE1BQU0sRUFBRSxLQUFLO0FBRTdDLGVBQUssS0FBSyxlQUFlLE1BQU8sRUFBRSxLQUFLO0FBQ3ZDLGVBQUssS0FBSyx3QkFBd0IsRUFBRSxNQUFNLEVBQUUsUUFBUSxJQUFJO0FBQ3hELGVBQUssS0FBSyw2QkFBNkIsTUFBTyxFQUFFLFFBQVEsRUFBRSxHQUFHO0FBRTdELGNBQUksUUFBUSxNQUFNO0FBQ2xCLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsSUFBSSxXQUFXO0FBQzVCLGNBQUksTUFBTSxFQUFFLEtBQUs7QUFDakIsY0FBSSxLQUFLLEVBQUUsUUFBUSxFQUFFLE1BQU0sSUFBSTtBQUFBLFFBQ2pDO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFFBQ0wsS0FDQSxTQUFTLE1BQ0g7QUFDTixVQUFJLEtBQUssU0FBUyxDQUFDLEtBQUssU0FBVTtBQUNsQyxVQUFJO0FBQ0YsWUFBSSxLQUFLLE1BQU0sTUFBTSxNQUFNLE9BQU8sR0FBRyxHQUFHO0FBQ3RDLGVBQUssTUFBTSxNQUFNLEtBQUssS0FBSyxFQUFFLE9BQU8sQ0FBQztBQUFBLFFBQ3ZDO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFVBQUk7QUFDRixZQUFJLEtBQUssS0FBSztBQUNaLGVBQUssSUFBSSxLQUFLO0FBQ2QsZUFBSyxJQUFJLFFBQVE7QUFDakIsZUFBSyxNQUFNO0FBQUEsUUFDYjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDckpBLFdBQVMsUUFBUSxLQUFhLEtBQXFCO0FBQ2pELFdBQU8sS0FBSyxNQUFNLEtBQUssT0FBTyxLQUFLLE1BQU0sTUFBTSxFQUFFLElBQUk7QUFBQSxFQUN2RDtBQUVBLFdBQVMsS0FBUSxLQUFzQjtBQUNyQyxXQUFPLElBQUksS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLElBQUksTUFBTSxDQUFDO0FBQUEsRUFDbkQ7QUFFQSxXQUFTLFVBQVUsR0FBbUI7QUFDcEMsV0FBTyxJQUFJLElBQUksSUFBSSxDQUFDLE1BQU0sR0FBRyxDQUFDO0FBQUEsRUFDaEM7QUFFQSxXQUFTLHdCQUF3QixRQUFnQixZQUFnQztBQUMvRSxVQUFNLE1BQU0sb0JBQUksSUFBWTtBQUM1QixlQUFXLEtBQUssWUFBWTtBQUMxQixVQUFJLE1BQU0sVUFBVSxLQUFLLE9BQU8sS0FBSyxJQUFJO0FBQ3ZDLFlBQUksSUFBSSxDQUFDO0FBQUEsTUFDWDtBQUNBLFVBQUksSUFBSSxRQUFRLEVBQUc7QUFBQSxJQUNyQjtBQUNBLFVBQU0sVUFBVSxDQUFDLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUU7QUFDbEQsUUFBSSxRQUFRO0FBQ1osV0FBTyxJQUFJLE9BQU8sS0FBSyxRQUFRLElBQUk7QUFDakM7QUFDQSxZQUFNLFFBQVEsS0FBSyxPQUFPO0FBQzFCLFlBQU0sTUFBTSxTQUFTO0FBQ3JCLFVBQUksUUFBUSxVQUFVLE9BQU8sT0FBTyxPQUFPLElBQUk7QUFDN0MsWUFBSSxJQUFJLEdBQUc7QUFBQSxNQUNiO0FBQUEsSUFDRjtBQUNBLFdBQU8sTUFBTSxLQUFLLEdBQUcsRUFBRSxNQUFNLEdBQUcsQ0FBQyxFQUFFLElBQUksTUFBTTtBQUFBLEVBQy9DO0FBT0EsV0FBUyxlQUE0QjtBQUNuQyxVQUFNLElBQUksUUFBUSxLQUFLLEVBQUU7QUFDekIsUUFBSSxJQUFJLFFBQVEsS0FBSyxFQUFFO0FBQ3ZCLFFBQUksS0FBSyxLQUFLLEtBQUssR0FBRztBQUVwQixVQUFJLENBQUMsUUFBUSxHQUFHLEVBQUU7QUFBQSxJQUNwQjtBQUNBLFVBQU0sTUFBTSxJQUFJO0FBQ2hCLFVBQU0sU0FBUyxJQUFJLElBQUksR0FBRyxDQUFDLE9BQU8sQ0FBQyxVQUFVLEdBQUcsQ0FBQyxNQUFNLENBQUM7QUFDeEQsVUFBTSxjQUFjLHdCQUF3QixLQUFLO0FBQUEsTUFDL0MsQ0FBQztBQUFBLE1BQ0QsSUFBSTtBQUFBLE1BQ0osS0FBSyxJQUFJLENBQUMsSUFBSSxLQUFLLElBQUksQ0FBQztBQUFBLE1BQ3hCLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSLENBQUM7QUFDRCxXQUFPO0FBQUEsTUFDTCxLQUFLO0FBQUEsTUFDTDtBQUFBLE1BQ0EsUUFBUSxPQUFPLEdBQUc7QUFBQSxNQUNsQixjQUFjO0FBQUEsTUFDZDtBQUFBLE1BQ0EsTUFBTSxHQUFHLENBQUMsTUFBTSxVQUFVLENBQUMsQ0FBQyxNQUFNLEdBQUc7QUFBQSxNQUNyQyxZQUFZO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLG1CQUFnQztBQUN2QyxRQUFJLElBQUksUUFBUSxJQUFJLENBQUM7QUFDckIsUUFBSSxJQUFJLFFBQVEsR0FBRyxFQUFFO0FBQ3JCLFFBQUksS0FBSyxLQUFLLEtBQUssR0FBRztBQUVwQixVQUFJLElBQUksUUFBUSxHQUFHLENBQUM7QUFBQSxJQUN0QjtBQUNBLFVBQU0sTUFBTSxJQUFJO0FBQ2hCLFVBQU0sU0FBUyxHQUFHLENBQUMsTUFBTSxDQUFDO0FBQzFCLFVBQU0sY0FBYyx3QkFBd0IsS0FBSztBQUFBLE1BQy9DLENBQUM7QUFBQSxNQUNELElBQUk7QUFBQSxNQUNKLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSLENBQUM7QUFDRCxXQUFPO0FBQUEsTUFDTCxLQUFLO0FBQUEsTUFDTDtBQUFBLE1BQ0EsUUFBUSxPQUFPLEdBQUc7QUFBQSxNQUNsQixjQUFjO0FBQUEsTUFDZDtBQUFBLE1BQ0EsTUFBTSxHQUFHLENBQUMsTUFBTSxDQUFDLE1BQU0sR0FBRztBQUFBLE1BQzFCLFlBQVk7QUFBQSxJQUNkO0FBQUEsRUFDRjtBQUVBLFdBQVMsc0JBQW1DO0FBQzFDLFVBQU0sSUFBSSxRQUFRLEtBQUssRUFBRTtBQUN6QixVQUFNLElBQUksQ0FBQyxRQUFRLEdBQUcsRUFBRTtBQUN4QixVQUFNLE1BQU0sSUFBSTtBQUNoQixVQUFNLFNBQVMsR0FBRyxDQUFDLE9BQU8sQ0FBQztBQUMzQixVQUFNLGNBQWMsd0JBQXdCLEtBQUs7QUFBQSxNQUMvQyxJQUFJO0FBQUE7QUFBQSxNQUNKLENBQUM7QUFBQSxNQUNELEVBQUUsS0FBSyxJQUFJLENBQUMsSUFBSSxLQUFLLElBQUksQ0FBQztBQUFBLE1BQzFCLE1BQU07QUFBQSxJQUNSLENBQUM7QUFDRCxXQUFPO0FBQUEsTUFDTCxLQUFLO0FBQUEsTUFDTDtBQUFBLE1BQ0EsUUFBUSxPQUFPLEdBQUc7QUFBQSxNQUNsQixjQUFjO0FBQUEsTUFDZDtBQUFBLE1BQ0EsTUFBTSxHQUFHLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxNQUFNLEtBQUssSUFBSSxDQUFDLENBQUMsTUFBTSxHQUFHO0FBQUEsTUFDcEQsWUFBWTtBQUFBLElBQ2Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxzQkFBbUM7QUFDMUMsVUFBTSxJQUFJLFFBQVEsSUFBSSxDQUFDLEtBQUs7QUFDNUIsUUFBSSxJQUFJLFFBQVEsSUFBSSxDQUFDLEtBQUs7QUFDMUIsUUFBSSxJQUFJLEtBQUssSUFBSSxFQUFHLEtBQUksQ0FBQztBQUN6QixVQUFNLE1BQU0sSUFBSTtBQUNoQixVQUFNLFNBQVMsR0FBRyxVQUFVLENBQUMsQ0FBQyxTQUFNLFVBQVUsQ0FBQyxDQUFDO0FBQ2hELFVBQU0sY0FBYyx3QkFBd0IsS0FBSztBQUFBLE1BQy9DLENBQUM7QUFBQSxNQUNELElBQUk7QUFBQSxNQUNKLE1BQU0sS0FBSyxJQUFJLENBQUM7QUFBQSxNQUNoQixNQUFNLEtBQUssSUFBSSxDQUFDO0FBQUEsSUFDbEIsQ0FBQztBQUNELFVBQU0sT0FDSixJQUFJLEtBQUssSUFBSSxJQUNULHNDQUNBO0FBQ04sV0FBTztBQUFBLE1BQ0wsS0FBSztBQUFBLE1BQ0w7QUFBQSxNQUNBLFFBQVEsT0FBTyxHQUFHO0FBQUEsTUFDbEIsY0FBYztBQUFBLE1BQ2Q7QUFBQSxNQUNBLE1BQU0sR0FBRyxJQUFJLFdBQU0sR0FBRztBQUFBLE1BQ3RCLFlBQVk7QUFBQSxJQUNkO0FBQUEsRUFDRjtBQUVBLFdBQVMsb0JBQWlDO0FBQ3hDLFVBQU0sVUFBVSxLQUFLLENBQUMsSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQyxDQUFDO0FBQ3hELFFBQUksV0FBVyxRQUFRLElBQUksQ0FBQztBQUM1QixRQUFJLGFBQWEsRUFBRyxZQUFXO0FBQy9CLFFBQUksVUFBVSxLQUFLLFdBQVcsRUFBRyxZQUFXLENBQUM7QUFDN0MsVUFBTSxXQUFXLFVBQVU7QUFDM0IsVUFBTSxTQUFTLEdBQUcsUUFBUSxTQUFNLFVBQVUsT0FBTyxDQUFDO0FBQ2xELFVBQU0sY0FBYyx3QkFBd0IsVUFBVTtBQUFBLE1BQ3BELENBQUM7QUFBQSxNQUNELFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxJQUNiLENBQUM7QUFDRCxXQUFPO0FBQUEsTUFDTCxLQUFLO0FBQUEsTUFDTDtBQUFBLE1BQ0EsUUFBUSxPQUFPLFFBQVE7QUFBQSxNQUN2QixjQUFjO0FBQUEsTUFDZDtBQUFBLE1BQ0EsTUFBTSxHQUFHLFFBQVEsU0FBTSxVQUFVLE9BQU8sQ0FBQyxNQUFNLFFBQVE7QUFBQSxNQUN2RCxZQUFZO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLHVCQUFvQztBQUMzQyxVQUFNLFVBQVUsUUFBUSxHQUFHLENBQUM7QUFDNUIsUUFBSSxZQUFZLEdBQUc7QUFFakIsWUFBTUMsS0FBSSxRQUFRLEdBQUcsQ0FBQztBQUN0QixZQUFNQyxLQUFJRCxLQUFJLFFBQVEsR0FBRyxDQUFDO0FBQzFCLFlBQU0sU0FBU0EsS0FBSUM7QUFDbkIsWUFBTUMsT0FBTSxDQUFDLEtBQUssSUFBSSxNQUFNO0FBQzVCLFlBQU1DLFVBQVMsS0FBS0gsRUFBQyxNQUFNQyxFQUFDO0FBQzVCLFlBQU1HLGVBQWMsd0JBQXdCRixNQUFLO0FBQUEsUUFDL0MsS0FBSyxJQUFJLE1BQU07QUFBQTtBQUFBLFFBQ2ZGLEtBQUlDO0FBQUEsUUFDSixFQUFFRCxLQUFJQztBQUFBLFFBQ05DLE9BQU07QUFBQSxNQUNSLENBQUM7QUFDRCxhQUFPO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxRQUFBQztBQUFBLFFBQ0EsUUFBUSxPQUFPRCxJQUFHO0FBQUEsUUFDbEIsY0FBY0E7QUFBQSxRQUNkLGFBQUFFO0FBQUEsUUFDQSxNQUFNLElBQUksTUFBTSxPQUFPLEtBQUssSUFBSSxNQUFNLENBQUMsd0JBQW1CRixJQUFHO0FBQUEsUUFDN0QsWUFBWTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQ0EsUUFBSSxZQUFZLEdBQUc7QUFFakIsWUFBTUYsS0FBSSxDQUFDLFFBQVEsR0FBRyxFQUFFO0FBQ3hCLFlBQU1DLEtBQUksUUFBUSxHQUFHLEVBQUU7QUFDdkIsWUFBTSxTQUFTRCxLQUFJQztBQUNuQixZQUFNQyxPQUFNLEtBQUssSUFBSSxNQUFNO0FBQzNCLFlBQU1DLFVBQVMsSUFBSUgsRUFBQyxNQUFNQyxFQUFDO0FBQzNCLFlBQU1HLGVBQWMsd0JBQXdCRixNQUFLO0FBQUEsUUFDL0MsQ0FBQ0E7QUFBQSxRQUNELEtBQUssSUFBSUYsRUFBQyxJQUFJLEtBQUssSUFBSUMsRUFBQztBQUFBLFFBQ3hCLEtBQUssSUFBSUQsRUFBQyxJQUFJQztBQUFBLFFBQ2RDLE9BQU07QUFBQSxNQUNSLENBQUM7QUFDRCxhQUFPO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxRQUFBQztBQUFBLFFBQ0EsUUFBUSxPQUFPRCxJQUFHO0FBQUEsUUFDbEIsY0FBY0E7QUFBQSxRQUNkLGFBQUFFO0FBQUEsUUFDQSxNQUFNLElBQUlKLEVBQUMsTUFBTUMsRUFBQyxRQUFRLE1BQU0sT0FBT0MsSUFBRztBQUFBLFFBQzFDLFlBQVk7QUFBQSxNQUNkO0FBQUEsSUFDRjtBQUVBLFVBQU0sSUFBSSxDQUFDLFFBQVEsR0FBRyxFQUFFO0FBQ3hCLFVBQU0sSUFBSSxRQUFRLEdBQUcsRUFBRTtBQUN2QixVQUFNLE1BQU0sS0FBSyxJQUFJLENBQUMsSUFBSTtBQUMxQixVQUFNLFNBQVMsSUFBSSxDQUFDLE9BQU8sQ0FBQztBQUM1QixVQUFNLGNBQWMsd0JBQXdCLEtBQUs7QUFBQSxNQUMvQyxJQUFJO0FBQUEsTUFDSixLQUFLLElBQUksQ0FBQyxJQUFJO0FBQUEsTUFDZCxDQUFDO0FBQUEsTUFDRCxNQUFNO0FBQUEsSUFDUixDQUFDO0FBQ0QsV0FBTztBQUFBLE1BQ0wsS0FBSztBQUFBLE1BQ0w7QUFBQSxNQUNBLFFBQVEsT0FBTyxHQUFHO0FBQUEsTUFDbEIsY0FBYztBQUFBLE1BQ2Q7QUFBQSxNQUNBLE1BQU0sSUFBSSxDQUFDLE9BQU8sS0FBSyxJQUFJLENBQUMsQ0FBQyxVQUFVLEtBQUssSUFBSSxDQUFDLENBQUMsTUFBTSxDQUFDLE1BQU0sR0FBRztBQUFBLE1BQ2xFLFlBQVk7QUFBQSxJQUNkO0FBQUEsRUFDRjtBQUVBLFdBQVMsaUJBQThCO0FBQ3JDLFVBQU0sWUFBc0M7QUFBQSxNQUMxQyxNQUFNO0FBQ0osY0FBTSxRQUFRLENBQUMsUUFBUSxHQUFHLEVBQUU7QUFDNUIsY0FBTSxPQUFPLFFBQVEsR0FBRyxFQUFFO0FBQzFCLGNBQU0sTUFBTSxRQUFRO0FBQ3BCLGVBQU87QUFBQSxVQUNMLEtBQUs7QUFBQSxVQUNMLFFBQVEsUUFBUSxLQUFLLGVBQVksSUFBSTtBQUFBLFVBQ3JDLFFBQVEsT0FBTyxHQUFHO0FBQUEsVUFDbEIsY0FBYztBQUFBLFVBQ2QsYUFBYSx3QkFBd0IsS0FBSztBQUFBLFlBQ3hDLFFBQVE7QUFBQSxZQUNSLENBQUM7QUFBQSxZQUNELE9BQU8sS0FBSyxJQUFJLEtBQUssSUFBSTtBQUFBLFVBQzNCLENBQUM7QUFBQSxVQUNELE1BQU0sR0FBRyxLQUFLLE1BQU0sSUFBSSxNQUFNLEdBQUc7QUFBQSxVQUNqQyxZQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE1BQU07QUFDSixjQUFNLFFBQVEsQ0FBQyxRQUFRLEdBQUcsRUFBRTtBQUM1QixjQUFNLE9BQU8sUUFBUSxHQUFHLENBQUM7QUFDekIsY0FBTSxNQUFNLFFBQVE7QUFDcEIsZUFBTztBQUFBLFVBQ0wsS0FBSztBQUFBLFVBQ0wsUUFBUSxZQUFZLEtBQUssV0FBVyxJQUFJO0FBQUEsVUFDeEMsUUFBUSxPQUFPLEdBQUc7QUFBQSxVQUNsQixjQUFjO0FBQUEsVUFDZCxhQUFhLHdCQUF3QixLQUFLO0FBQUEsWUFDeEMsUUFBUTtBQUFBLFlBQ1IsQ0FBQztBQUFBLFlBQ0QsT0FBTyxLQUFLLElBQUksS0FBSztBQUFBLFVBQ3ZCLENBQUM7QUFBQSxVQUNELE1BQU0sR0FBRyxLQUFLLE1BQU0sSUFBSSxNQUFNLEdBQUc7QUFBQSxVQUNqQyxZQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE1BQU07QUFDSixjQUFNLFFBQVEsUUFBUSxHQUFHLEVBQUU7QUFDM0IsY0FBTSxPQUFPLFFBQVEsR0FBRyxFQUFFO0FBQzFCLGNBQU0sTUFBTSxRQUFRO0FBQ3BCLGVBQU87QUFBQSxVQUNMLEtBQUs7QUFBQSxVQUNMLFFBQVEsYUFBYSxLQUFLLFdBQVcsSUFBSTtBQUFBLFVBQ3pDLFFBQVEsT0FBTyxHQUFHO0FBQUEsVUFDbEIsY0FBYztBQUFBLFVBQ2QsYUFBYSx3QkFBd0IsS0FBSztBQUFBLFlBQ3hDLENBQUM7QUFBQSxZQUNELFFBQVE7QUFBQSxZQUNSLE1BQU07QUFBQSxVQUNSLENBQUM7QUFBQSxVQUNELE1BQU0sR0FBRyxLQUFLLE1BQU0sSUFBSSxNQUFNLEdBQUc7QUFBQSxVQUNqQyxZQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE1BQU07QUFDSixjQUFNLE1BQU0sQ0FBQyxRQUFRLEdBQUcsRUFBRTtBQUMxQixjQUFNLE9BQU8sUUFBUSxJQUFJLEVBQUU7QUFDM0IsY0FBTSxRQUFRLFFBQVEsR0FBRyxDQUFDO0FBQzFCLGNBQU0sTUFBTSxNQUFNLE9BQU87QUFDekIsZUFBTztBQUFBLFVBQ0wsS0FBSztBQUFBLFVBQ0wsUUFBUSxVQUFVLEdBQUcsV0FBVyxJQUFJLFlBQVksS0FBSztBQUFBLFVBQ3JELFFBQVEsT0FBTyxHQUFHO0FBQUEsVUFDbEIsY0FBYztBQUFBLFVBQ2QsYUFBYSx3QkFBd0IsS0FBSztBQUFBLFlBQ3hDLE1BQU0sT0FBTztBQUFBLFlBQ2IsQ0FBQztBQUFBLFlBQ0QsT0FBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFVBQ0QsTUFBTSxHQUFHLEdBQUcsTUFBTSxJQUFJLE1BQU0sS0FBSyxNQUFNLEdBQUc7QUFBQSxVQUMxQyxZQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQ0EsV0FBTyxLQUFLLFNBQVMsRUFBRTtBQUFBLEVBQ3pCO0FBTUEsV0FBUyxzQkFBbUM7QUFDMUMsVUFBTSxJQUFJLENBQUMsUUFBUSxHQUFHLEVBQUU7QUFDeEIsVUFBTSxNQUFNLEtBQUssSUFBSSxDQUFDO0FBQ3RCLFVBQU0sVUFBVSxLQUFLLE9BQU8sSUFBSTtBQUNoQyxVQUFNLFNBQVMsVUFBVSxlQUFlLENBQUMsYUFBYSxJQUFJLENBQUM7QUFDM0QsVUFBTSxjQUFjLHdCQUF3QixLQUFLLENBQUMsR0FBRyxNQUFNLEdBQUcsTUFBTSxHQUFHLENBQUMsQ0FBQztBQUN6RSxXQUFPO0FBQUEsTUFDTCxLQUFLO0FBQUEsTUFDTDtBQUFBLE1BQ0EsUUFBUSxPQUFPLEdBQUc7QUFBQSxNQUNsQixjQUFjO0FBQUEsTUFDZDtBQUFBLE1BQ0EsTUFBTSx1Q0FBdUMsQ0FBQyxPQUFPLEdBQUc7QUFBQSxNQUN4RCxZQUFZO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLHFCQUFrQztBQUN6QyxVQUFNLGVBQWUsS0FBSyxPQUFPLElBQUk7QUFDckMsVUFBTSxPQUFPLG9CQUFJLElBQVk7QUFFN0IsV0FBTyxLQUFLLE9BQU8sR0FBRztBQUNwQixXQUFLLElBQUksUUFBUSxLQUFLLENBQUMsQ0FBQztBQUFBLElBQzFCO0FBQ0EsVUFBTSxPQUFPLE1BQU0sS0FBSyxJQUFJO0FBQzVCLFVBQU0sTUFBTSxlQUFlLEtBQUssSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQy9ELFVBQU0sY0FBYyxLQUFLLE9BQU8sQ0FBQyxNQUFNLE1BQU0sR0FBRyxFQUFFLElBQUksTUFBTTtBQUM1RCxVQUFNLFNBQVMsZUFDWCw4QkFDQTtBQUNKLFdBQU87QUFBQSxNQUNMLEtBQUs7QUFBQSxNQUNMO0FBQUEsTUFDQSxRQUFRLE9BQU8sR0FBRztBQUFBLE1BQ2xCLGNBQWM7QUFBQSxNQUNkO0FBQUEsTUFDQSxNQUFNLGVBQ0YsR0FBRyxHQUFHLDBDQUNOLEdBQUcsR0FBRztBQUFBLE1BQ1YsWUFBWTtBQUFBLElBQ2Q7QUFBQSxFQUNGO0FBTUEsV0FBUyxzQkFBbUM7QUFDMUMsVUFBTSxZQUF3RTtBQUFBLE1BQzVFLEVBQUUsR0FBRyxLQUFLLElBQUksR0FBRyxJQUFJLEdBQUcsTUFBTSwyQkFBc0I7QUFBQSxNQUNwRCxFQUFFLEdBQUcsTUFBTSxJQUFJLElBQUksSUFBSSxHQUFHLE1BQU0sNEJBQXVCO0FBQUEsTUFDdkQsRUFBRSxHQUFHLE9BQU8sSUFBSSxJQUFJLElBQUksSUFBSSxNQUFNLDZCQUF3QjtBQUFBLE1BQzFELEVBQUUsR0FBRyxNQUFNLElBQUksR0FBRyxJQUFJLElBQUksTUFBTSw0QkFBdUI7QUFBQSxJQUN6RDtBQUNBLFVBQU0sU0FBUyxLQUFLLFNBQVM7QUFDN0IsVUFBTSxJQUFJLE9BQU8sS0FBSyxRQUFRLEdBQUcsQ0FBQztBQUNsQyxVQUFNLElBQUksT0FBTyxLQUFLLFFBQVEsR0FBRyxDQUFDO0FBQ2xDLFVBQU0sY0FBYyxVQUNqQixPQUFPLENBQUMsU0FBUyxLQUFLLE1BQU0sT0FBTyxDQUFDLEVBQ3BDLElBQUksQ0FBQyxTQUFTLEtBQUssQ0FBQztBQUN2QixXQUFPO0FBQUEsTUFDTCxLQUFLO0FBQUEsTUFDTCxRQUFRLHNCQUFzQixDQUFDLEtBQUssQ0FBQztBQUFBLE1BQ3JDLFFBQVEsT0FBTztBQUFBLE1BQ2YsY0FBYztBQUFBLE1BQ2Q7QUFBQSxNQUNBLE1BQU0sSUFBSSxDQUFDLEtBQUssQ0FBQyxlQUFlLE9BQU8sSUFBSTtBQUFBLE1BQzNDLFlBQVk7QUFBQSxJQUNkO0FBQUEsRUFDRjtBQUVBLFdBQVMsNkJBQTBDO0FBQ2pELFVBQU0sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUM3QixVQUFNLElBQUksUUFBUSxJQUFJLENBQUMsS0FBSztBQUM1QixRQUFJLElBQUksUUFBUSxJQUFJLENBQUMsS0FBSztBQUMxQixRQUFJLE1BQU0sRUFBRyxLQUFJLENBQUMsS0FBSztBQUN2QixVQUFNLE1BQU0sT0FBTyxJQUFJO0FBQ3ZCLFVBQU0sUUFBUSxPQUFPLElBQUk7QUFDekIsVUFBTSxTQUFTLE9BQ1gsb0JBQW9CLENBQUMsS0FBSyxDQUFDLE9BQzNCLG9CQUFvQixDQUFDLEtBQUssQ0FBQztBQUMvQixVQUFNLGNBQWMsd0JBQXdCLEtBQUssQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztBQUN0RSxXQUFPO0FBQUEsTUFDTCxLQUFLO0FBQUEsTUFDTDtBQUFBLE1BQ0EsUUFBUSxPQUFPLEdBQUc7QUFBQSxNQUNsQixjQUFjO0FBQUEsTUFDZDtBQUFBLE1BQ0EsTUFBTSxjQUFjLE9BQU8sT0FBTyxDQUFDLEtBQUssT0FBTyxDQUFDLEVBQUU7QUFBQSxNQUNsRCxZQUFZO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7QUFNTyxXQUFTLG1CQUFtQixpQkFBb0M7QUFDckUsUUFBSSxrQkFBa0IsRUFBRyxRQUFPO0FBQ2hDLFFBQUksa0JBQWtCLEVBQUcsUUFBTztBQUNoQyxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsZ0JBQ2QsaUJBQ0EsU0FDYTtBQUNiLFVBQU0sUUFBUSxtQkFBbUIsZUFBZTtBQUVoRCxRQUFJLFVBQVUsR0FBRztBQUVmLFlBQU1HLFFBQU87QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxhQUFPLEtBQUtBLEtBQUksRUFBRTtBQUFBLElBQ3BCO0FBRUEsUUFBSSxVQUFVLEdBQUc7QUFFZixZQUFNQSxRQUFPO0FBQUEsUUFDWDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxVQUFJQyxRQUFPLEtBQUtELEtBQUksRUFBRTtBQUV0QixVQUFJLFdBQVdDLE1BQUssUUFBUSxXQUFXLEtBQUssT0FBTyxJQUFJLEtBQUs7QUFDMUQsUUFBQUEsUUFBTyxLQUFLRCxLQUFJLEVBQUU7QUFBQSxNQUNwQjtBQUNBLGFBQU9DO0FBQUEsSUFDVDtBQUdBLFVBQU0sT0FBTztBQUFBLE1BQ1g7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsUUFBSSxPQUFPLEtBQUssSUFBSSxFQUFFO0FBQ3RCLFFBQUksV0FBVyxLQUFLLFFBQVEsV0FBVyxLQUFLLE9BQU8sSUFBSSxNQUFNO0FBQzNELGFBQU8sS0FBSyxJQUFJLEVBQUU7QUFBQSxJQUNwQjtBQUNBLFdBQU87QUFBQSxFQUNUOzs7QUM5ZEEsTUFBTSxpQkFBaUIsb0JBQUksSUFBcUI7QUFFaEQsV0FBUyxzQkFBc0M7QUFDN0MsUUFBSTtBQUNGLFVBQUksT0FBTyxXQUFXLGVBQWUsT0FBTyxjQUFjO0FBQ3hELGNBQU0sSUFBSTtBQUNWLGVBQU8sYUFBYSxRQUFRLEdBQUcsR0FBRztBQUNsQyxlQUFPLGFBQWEsV0FBVyxDQUFDO0FBQ2hDLGVBQU8sT0FBTztBQUFBLE1BQ2hCO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUNBLFdBQU87QUFBQSxFQUNUO0FBRUEsaUJBQXNCLFdBQWMsS0FBYSxjQUE2QjtBQUM1RSxVQUFNLEtBQUssT0FBTyxZQUFZO0FBQzlCLFFBQUksSUFBSTtBQUNOLFVBQUk7QUFDRixjQUFNLE1BQU0sTUFBTSxRQUFRLEtBQUs7QUFBQSxVQUM3QixHQUFHLElBQU8sS0FBSyxZQUFZO0FBQUEsVUFDM0IsSUFBSSxRQUFXLENBQUMsWUFBWSxXQUFXLE1BQU0sUUFBUSxZQUFZLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDMUUsQ0FBQztBQUNELGVBQU8sUUFBUSxRQUFRLFFBQVEsU0FBWSxlQUFlO0FBQUEsTUFDNUQsUUFBUTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUNBLFVBQU0sS0FBSyxvQkFBb0I7QUFDL0IsUUFBSSxJQUFJO0FBQ04sVUFBSTtBQUNGLGNBQU0sTUFBTSxHQUFHLFFBQVEsbUJBQW1CLEdBQUcsRUFBRTtBQUMvQyxZQUFJLFFBQVEsS0FBTSxRQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsTUFDekMsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxlQUFlLElBQUksR0FBRyxJQUFLLGVBQWUsSUFBSSxHQUFHLElBQVU7QUFBQSxFQUNwRTtBQUVBLGlCQUFzQixXQUFjLEtBQWEsT0FBeUI7QUFDeEUsbUJBQWUsSUFBSSxLQUFLLEtBQUs7QUFDN0IsVUFBTSxLQUFLLE9BQU8sWUFBWTtBQUM5QixRQUFJLElBQUk7QUFDTixVQUFJO0FBQ0YsY0FBTSxHQUFHLElBQUksS0FBSyxLQUFLO0FBQ3ZCO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxVQUFNLEtBQUssb0JBQW9CO0FBQy9CLFFBQUksSUFBSTtBQUNOLFVBQUk7QUFDRixXQUFHLFFBQVEsbUJBQW1CLEdBQUcsSUFBSSxLQUFLLFVBQVUsS0FBSyxDQUFDO0FBQUEsTUFDNUQsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVPLFdBQVMsaUJBQ2QsUUFDWTtBQUNaLFVBQU0sS0FBSyxPQUFPLFlBQVk7QUFDOUIsUUFBSSxJQUFJLFlBQVk7QUFDbEIsVUFBSTtBQUNGLGVBQU8sR0FBRyxXQUFXLE1BQU0sT0FBTyxHQUFHLEVBQUUsWUFBWSxJQUFNLENBQUM7QUFBQSxNQUM1RCxRQUFRO0FBQ04sZUFBTyxNQUFNO0FBQUEsUUFBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUNBLFdBQU8sTUFBTTtBQUFBLElBQUM7QUFBQSxFQUNoQjtBQUVPLFdBQVMsZ0JBQWdCLFFBQXVCO0FBQ3JELFFBQUk7QUFDRixVQUFJLFFBQVE7QUFDVixlQUFPLFlBQVksU0FBUyxZQUFZLEVBQUUsTUFBTSxTQUFTLENBQUM7QUFBQSxNQUM1RCxPQUFPO0FBQ0wsZUFBTyxZQUFZLFNBQVMsWUFBWSxJQUFJO0FBQUEsTUFDOUM7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjs7O0FIbkVBLE1BQU0sWUFBWTtBQUNsQixNQUFNLFlBQVk7QUFDbEIsTUFBTSxhQUFhO0FBQ25CLE1BQU0sYUFBYTtBQUNuQixNQUFNLFlBQVk7QUFDbEIsTUFBTSxnQkFBZ0I7QUFFdEIsTUFBTSxhQUEyRTtBQUFBLElBQy9FLE9BQU8sRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLE9BQU8sRUFBRTtBQUFBLElBQ2hDLE1BQU0sRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLE9BQU8sS0FBSyxLQUFLLEVBQUU7QUFBQSxJQUN6QyxNQUFNLEVBQUUsSUFBSSxJQUFJLElBQUksR0FBRyxPQUFPLEtBQUssR0FBRztBQUFBLElBQ3RDLElBQUksRUFBRSxJQUFJLEdBQUcsSUFBSSxJQUFJLE9BQU8sQ0FBQyxLQUFLLEtBQUssRUFBRTtBQUFBLEVBQzNDO0FBRUEsTUFBTSxlQUE2QztBQUFBLElBQ2pELElBQUk7QUFBQSxJQUNKLE1BQU07QUFBQSxJQUNOLE1BQU07QUFBQSxJQUNOLE9BQU87QUFBQSxFQUNUO0FBYU8sTUFBTSxZQUFOLGNBQXdCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ2xDO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQSxTQUFzQjtBQUFBLElBQ3RCLFNBQVM7QUFBQSxJQUNULFFBQVE7QUFBQSxJQUNSLFlBQVk7QUFBQSxJQUNaLFFBQVE7QUFBQSxJQUNSLFNBQVM7QUFBQSxJQUNULGFBQWE7QUFBQSxJQUNiLGtCQUFrQjtBQUFBLElBQ2xCLFFBQW1CO0FBQUEsSUFDbkIsaUJBQWlCO0FBQUEsSUFDakI7QUFBQTtBQUFBLElBR0EsUUFBbUIsQ0FBQztBQUFBLElBQ3BCLFlBQXVCLENBQUM7QUFBQSxJQUN4QixZQUF1QjtBQUFBLElBQ3ZCLFdBQXdCLENBQUM7QUFBQSxJQUN6QixnQkFBZ0I7QUFBQSxJQUNoQixZQUFZO0FBQUEsSUFDWixpQkFBaUI7QUFBQSxJQUNqQixjQUFjO0FBQUE7QUFBQSxJQUdkLFdBQXNCLENBQUM7QUFBQSxJQUN2QixnQkFBZ0I7QUFBQTtBQUFBLElBR2hCO0FBQUEsSUFDQSxtQkFBK0MsQ0FBQztBQUFBLElBQ2hELFNBQXdCLENBQUM7QUFBQSxJQUN6QixVQUEwQixDQUFDO0FBQUEsSUFDM0IsZUFBZTtBQUFBO0FBQUEsSUFHZjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsYUFBd0MsQ0FBQztBQUFBO0FBQUEsSUFHekM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGFBQXlDLENBQUM7QUFBQSxJQUMxQztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGFBQWE7QUFBQTtBQUFBLElBR2I7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBLGFBQThDO0FBQUEsSUFDOUMsaUJBQW1DO0FBQUEsSUFDbkM7QUFBQTtBQUFBLElBR0EsZUFjSCxDQUFDO0FBQUEsSUFFTixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDNUI7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLGdCQUFnQixxQ0FBcUM7QUFDckUsV0FBSyxLQUFLLE1BQU0sbUJBQW1CLHdDQUF3QztBQUMzRSxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUM3RCxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUM3RCxXQUFLLEtBQUssTUFBTSxrQkFBa0IsbUNBQW1DO0FBQ3JFLFdBQUssS0FBSyxNQUFNLGtCQUFrQixtQ0FBbUM7QUFDckUsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLGlDQUFpQztBQUNqRSxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUM3RCxXQUFLLEtBQUssTUFBTSxpQkFBaUIsa0NBQWtDO0FBRW5FLFdBQUssS0FBSyxNQUFNLGlCQUFpQixnQ0FBZ0M7QUFDakUsV0FBSyxLQUFLLE1BQU0sYUFBYSw0QkFBNEI7QUFDekQsV0FBSyxLQUFLLE1BQU0sYUFBYSw0QkFBNEI7QUFDekQsV0FBSyxLQUFLLE1BQU0sY0FBYyw2QkFBNkI7QUFDM0QsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLCtCQUErQjtBQUMvRCxXQUFLLEtBQUssTUFBTSxZQUFZLDJCQUEyQjtBQUFBLElBQ3pEO0FBQUEsSUFFTyxTQUFlO0FBRXBCLFdBQUssU0FBUztBQUNkLFdBQUssU0FBUztBQUNkLFdBQUssUUFBUTtBQUNiLFdBQUssUUFBUTtBQUNiLFdBQUssU0FBUztBQUNkLFdBQUssYUFBYTtBQUNsQixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLFFBQVE7QUFDYixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFdBQVcsQ0FBQztBQUNqQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFlBQVk7QUFDakIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssYUFBYTtBQUNsQixXQUFLLFNBQVMsQ0FBQztBQUNmLFdBQUssVUFBVSxDQUFDO0FBQ2hCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssbUJBQW1CLENBQUM7QUFDekIsV0FBSyxlQUFlLENBQUM7QUFDckIsV0FBSyxhQUFhLENBQUM7QUFDbkIsV0FBSyxhQUFhLENBQUM7QUFDbkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssa0JBQWtCO0FBRXZCLFdBQUssV0FBVyxJQUFJLGFBQWEsSUFBSTtBQUNyQyxXQUFLLGlCQUFpQixnQkFBZ0IsQ0FBQztBQUd2QyxXQUFLLFNBQVMsS0FBSyxjQUFjLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBR3BFLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssVUFBVTtBQUNmLFdBQUssWUFBWTtBQUNqQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxtQkFBbUI7QUFHeEIsV0FBSyxXQUFXO0FBR2hCLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFHM0MsV0FBSyxLQUFLLGVBQWU7QUFFekIsV0FBSyxzQkFBc0IsaUJBQWlCLE9BQU87QUFBQSxRQUNqRCxZQUFZLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxLQUFLO0FBQUEsUUFDL0MsT0FBTyxLQUFLLFNBQVMsUUFBUTtBQUFBLE1BQy9CLEVBQUU7QUFHRixXQUFLLHFCQUFxQjtBQUcxQixXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsYUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUM1QyxhQUFLLHNCQUFzQjtBQUMzQix3QkFBZ0IsS0FBSztBQUNyQixhQUFLLFNBQVMsUUFBUTtBQUFBLE1BQ3hCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxNQUFjLGlCQUFnQztBQUM1QyxZQUFNLFlBQVksTUFBTSxXQUFtQixjQUFjLENBQUM7QUFDMUQsVUFBSSxPQUFPLFNBQVMsU0FBUyxLQUFLLFlBQVksS0FBSyxXQUFXO0FBQzVELGFBQUssWUFBWTtBQUNqQixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUNBLFlBQU0sYUFBYSxNQUFNLFdBQW9CLFNBQVMsS0FBSztBQUMzRCxVQUFJLE9BQU8sZUFBZSxXQUFXO0FBQ25DLGFBQUssU0FBUyxTQUFTLFVBQVU7QUFDakMsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQWMsT0FBZSxRQUE2QjtBQUNoRSxZQUFNLFlBQVksS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLFNBQVMsS0FBSyxDQUFDLENBQUM7QUFDdkUsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxRQUFRLElBQUksQ0FBQztBQUNsRCxZQUFNLFNBQVM7QUFDZixZQUFNLFlBQVksS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLFNBQVMsSUFBSSxDQUFDO0FBRXhELFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxRQUFRLE9BQU8sQ0FBQztBQUM3QyxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssU0FBUyxZQUFZLFNBQVMsU0FBUztBQUNwRSxZQUFNLFdBQVcsS0FBSztBQUFBLFFBQ3BCO0FBQUEsUUFDQSxLQUFLLE1BQU0sS0FBSyxJQUFJLFNBQVMsV0FBVyxTQUFTLFNBQVMsQ0FBQztBQUFBLE1BQzdEO0FBQ0EsWUFBTSxTQUFTLFdBQVc7QUFDMUIsWUFBTSxTQUFTLFdBQVc7QUFDMUIsWUFBTSxTQUFTLEtBQUssT0FBTyxRQUFRLFVBQVUsQ0FBQztBQUM5QyxZQUFNLFNBQVMsS0FBSyxNQUFNLFlBQVksVUFBVSxTQUFTLFVBQVUsQ0FBQztBQUVwRSxhQUFPLEVBQUUsT0FBTyxRQUFRLFdBQVcsVUFBVSxRQUFRLFFBQVEsUUFBUSxPQUFPO0FBQUEsSUFDOUU7QUFBQSxJQUVRLFlBQVksS0FBYSxLQUF1QztBQUN0RSxhQUFPO0FBQUEsUUFDTCxHQUFHLEtBQUssT0FBTyxVQUFVLE1BQU0sT0FBTyxLQUFLLE9BQU87QUFBQSxRQUNsRCxHQUFHLEtBQUssT0FBTyxVQUFVLE1BQU0sT0FBTyxLQUFLLE9BQU87QUFBQSxNQUNwRDtBQUFBLElBQ0Y7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1RLG9CQUEwQjtBQUNoQyxZQUFNLEVBQUUsT0FBTyxRQUFRLFFBQVEsUUFBUSxRQUFRLE9BQU8sSUFBSSxLQUFLO0FBRS9ELFdBQUssU0FBUyxLQUFLLElBQ2hCLE1BQU0sUUFBUSxHQUFHLFNBQVMsR0FBRyxjQUFjLEVBQzNDLFNBQVMsQ0FBQyxFQUNWLFNBQVMsSUFBSTtBQUNoQixXQUFLLGNBQWMsS0FBSyxRQUFRLE9BQU8sTUFBTTtBQUU3QyxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDOUMsV0FBSyxpQkFBaUIsS0FBSyxJQUN4QixXQUFXLFFBQVEsUUFBUSxRQUFRLFFBQVEsaUJBQWlCLEVBQzVELFVBQVUsR0FBRyxDQUFDLEVBQ2QsU0FBUyxDQUFDO0FBRWIsV0FBSyxVQUFVLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBQzdDLFdBQUssd0JBQXdCO0FBQUEsSUFDL0I7QUFBQSxJQUVRLGNBQ04sS0FDQSxTQUNBLFNBQ007QUFDTixZQUFNLFFBQVEsS0FBSyxJQUFJLFVBQVUsSUFBSSxPQUFPLFVBQVUsSUFBSSxNQUFNO0FBQ2hFLFVBQUksWUFBWSxVQUFVLEdBQUcsVUFBVSxDQUFDLEVBQUUsU0FBUyxLQUFLO0FBQUEsSUFDMUQ7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxZQUFNLEVBQUUsUUFBUSxRQUFRLFFBQVEsUUFBUSxTQUFTLElBQUksS0FBSztBQUcxRCxpQkFBVyxPQUFPLEtBQUssV0FBWSxLQUFJLFFBQVE7QUFDL0MsV0FBSyxhQUFhLENBQUM7QUFFbkIsVUFBSSxLQUFLLGdCQUFnQjtBQUN2QixhQUFLLGVBQ0YsWUFBWSxRQUFRLE1BQU0sRUFDMUIsUUFBUSxRQUFRLE1BQU0sRUFDdEIsYUFBYSxXQUFXLEtBQUssV0FBVyxHQUFHO0FBQUEsTUFDaEQ7QUFHQSxVQUFJLEtBQUssVUFBVTtBQUNqQixhQUFLLFNBQVMsTUFBTTtBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFdBQVcsSUFBSSxDQUFDO0FBRXRELGFBQUssU0FBUyxVQUFVLFFBQVUsSUFBSTtBQUN0QyxhQUFLLFNBQVM7QUFBQSxVQUNaLFNBQVMsU0FBUztBQUFBLFVBQ2xCLFNBQVMsU0FBUztBQUFBLFVBQ2xCLFNBQVMsU0FBUztBQUFBLFVBQ2xCLFNBQVMsU0FBUztBQUFBLFVBQ2xCO0FBQUEsUUFDRjtBQUVBLGFBQUssU0FBUyxVQUFVLFNBQVUsQ0FBQztBQUNuQyxhQUFLLFNBQVM7QUFBQSxVQUNaLFNBQVM7QUFBQSxVQUNULFNBQVM7QUFBQSxVQUNULFNBQVMsU0FBUztBQUFBLFVBQ2xCLFNBQVMsU0FBUztBQUFBLFVBQ2xCO0FBQUEsUUFDRjtBQUVBLGFBQUssU0FBUyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ3pDLGFBQUssU0FBUztBQUFBLFVBQ1osU0FBUyxTQUFTO0FBQUEsVUFDbEIsU0FBUyxTQUFTO0FBQUEsVUFDbEIsU0FBUyxTQUFTLElBQUk7QUFBQSxVQUN0QixTQUFTLFNBQVMsSUFBSTtBQUFBLFVBQ3RCO0FBQUEsUUFDRjtBQUVBLGFBQUssU0FBUyxVQUFVLEdBQUcsU0FBVSxHQUFHO0FBQ3hDLGFBQUssU0FBUyxXQUFXLFNBQVMsR0FBRyxTQUFTLEdBQUcsU0FBUyxHQUFHLFNBQVMsQ0FBQztBQUFBLE1BQ3pFO0FBR0EsVUFBSSxLQUFLLFNBQVM7QUFDaEIsYUFBSyxRQUFRLE1BQU07QUFHbkIsYUFBSyxRQUFRLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDeEMsaUJBQVMsSUFBSSxHQUFHLElBQUksV0FBVyxLQUFLO0FBQ2xDLGdCQUFNLElBQUksU0FBUyxJQUFJO0FBQ3ZCLGVBQUssUUFBUSxVQUFVO0FBQ3ZCLGVBQUssUUFBUSxPQUFPLEdBQUcsTUFBTTtBQUM3QixlQUFLLFFBQVEsT0FBTyxHQUFHLFNBQVMsTUFBTTtBQUN0QyxlQUFLLFFBQVEsV0FBVztBQUFBLFFBQzFCO0FBQ0EsaUJBQVMsSUFBSSxHQUFHLElBQUksV0FBVyxLQUFLO0FBQ2xDLGdCQUFNLElBQUksU0FBUyxJQUFJO0FBQ3ZCLGVBQUssUUFBUSxVQUFVO0FBQ3ZCLGVBQUssUUFBUSxPQUFPLFFBQVEsQ0FBQztBQUM3QixlQUFLLFFBQVEsT0FBTyxTQUFTLFFBQVEsQ0FBQztBQUN0QyxlQUFLLFFBQVEsV0FBVztBQUFBLFFBQzFCO0FBR0EsY0FBTSxZQUFZLEtBQUssWUFBWSxZQUFZLFVBQVU7QUFDekQsYUFBSyxRQUFRLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFFeEMsYUFBSyxRQUFRLFVBQVU7QUFDdkIsYUFBSyxRQUFRLE9BQU8sU0FBUyxHQUFHLFVBQVUsQ0FBQztBQUMzQyxhQUFLLFFBQVEsT0FBTyxTQUFTLFNBQVMsR0FBRyxVQUFVLENBQUM7QUFDcEQsYUFBSyxRQUFRLFdBQVc7QUFFeEIsYUFBSyxRQUFRLFVBQVU7QUFDdkIsYUFBSyxRQUFRLE9BQU8sVUFBVSxHQUFHLFNBQVMsQ0FBQztBQUMzQyxhQUFLLFFBQVEsT0FBTyxVQUFVLEdBQUcsU0FBUyxTQUFTLENBQUM7QUFDcEQsYUFBSyxRQUFRLFdBQVc7QUFHeEIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxXQUFXLElBQUksQ0FBQztBQUNyRCxhQUFLLFFBQVEsVUFBVSxVQUFVLElBQUk7QUFFckMsYUFBSyxRQUFRO0FBQUEsVUFDWCxTQUFTLFNBQVM7QUFBQSxVQUNsQixVQUFVO0FBQUEsVUFDVixTQUFTLFNBQVMsSUFBSTtBQUFBLFVBQ3RCLFVBQVUsSUFBSSxRQUFRO0FBQUEsVUFDdEIsU0FBUyxTQUFTLElBQUk7QUFBQSxVQUN0QixVQUFVLElBQUksUUFBUTtBQUFBLFFBQ3hCO0FBRUEsYUFBSyxRQUFRO0FBQUEsVUFDWCxTQUFTO0FBQUEsVUFDVCxVQUFVO0FBQUEsVUFDVixTQUFTLElBQUk7QUFBQSxVQUNiLFVBQVUsSUFBSSxRQUFRO0FBQUEsVUFDdEIsU0FBUyxJQUFJO0FBQUEsVUFDYixVQUFVLElBQUksUUFBUTtBQUFBLFFBQ3hCO0FBRUEsYUFBSyxRQUFRO0FBQUEsVUFDWCxVQUFVO0FBQUEsVUFDVixTQUFTO0FBQUEsVUFDVCxVQUFVLElBQUksUUFBUTtBQUFBLFVBQ3RCLFNBQVMsSUFBSTtBQUFBLFVBQ2IsVUFBVSxJQUFJLFFBQVE7QUFBQSxVQUN0QixTQUFTLElBQUk7QUFBQSxRQUNmO0FBRUEsYUFBSyxRQUFRO0FBQUEsVUFDWCxVQUFVO0FBQUEsVUFDVixTQUFTLFNBQVM7QUFBQSxVQUNsQixVQUFVLElBQUksUUFBUTtBQUFBLFVBQ3RCLFNBQVMsU0FBUyxJQUFJO0FBQUEsVUFDdEIsVUFBVSxJQUFJLFFBQVE7QUFBQSxVQUN0QixTQUFTLFNBQVMsSUFBSTtBQUFBLFFBQ3hCO0FBR0EsYUFBSyxRQUFRLFVBQVUsVUFBVSxJQUFJO0FBQ3JDLGFBQUssUUFBUSxXQUFXLFVBQVUsR0FBRyxVQUFVLEdBQUcsS0FBSyxJQUFJLEdBQUcsV0FBVyxHQUFHLENBQUM7QUFHN0UsY0FBTSxlQUFlLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxXQUFXLElBQUksQ0FBQztBQUM3RCxjQUFNLFlBQXFEO0FBQUEsVUFDekQsWUFBWTtBQUFBLFVBQ1osVUFBVSxHQUFHLFlBQVk7QUFBQSxVQUN6QixPQUFPO0FBQUEsUUFDVDtBQUNBLGNBQU0sV0FBK0Q7QUFBQSxVQUNuRSxFQUFFLE9BQU8sS0FBSyxLQUFLLGFBQWEsR0FBRyxLQUFLLGFBQWEsSUFBSTtBQUFBLFVBQ3pELEVBQUUsT0FBTyxNQUFNLEtBQUssYUFBYSxHQUFHLEtBQUssYUFBYSxJQUFJO0FBQUEsVUFDMUQsRUFBRSxPQUFPLE9BQU8sS0FBSyxhQUFhLEdBQUcsS0FBSyxhQUFhLElBQUk7QUFBQSxVQUMzRCxFQUFFLE9BQU8sTUFBTSxLQUFLLGFBQWEsR0FBRyxLQUFLLGFBQWEsSUFBSTtBQUFBLFFBQzVEO0FBQ0EsbUJBQVcsS0FBSyxVQUFVO0FBQ3hCLGdCQUFNLE1BQU0sS0FBSyxZQUFZLEVBQUUsS0FBSyxFQUFFLEdBQUc7QUFDekMsZ0JBQU0sSUFBSSxLQUFLLElBQ1osS0FBSyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUUsT0FBTyxTQUFTLEVBQ3JDLFVBQVUsR0FBRyxFQUNiLFNBQVMsSUFBSSxFQUNiLFNBQVMsQ0FBQztBQUNiLGVBQUssV0FBVyxLQUFLLENBQUM7QUFBQSxRQUN4QjtBQUdBLGNBQU0sV0FBVyxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sV0FBVyxJQUFJLENBQUM7QUFDekQsY0FBTSxZQUFxRDtBQUFBLFVBQ3pELFlBQVk7QUFBQSxVQUNaLFVBQVUsR0FBRyxRQUFRO0FBQUEsVUFDckIsT0FBTztBQUFBLFFBQ1Q7QUFFQSxjQUFNLE9BQU8sS0FBSyxJQUNmLEtBQUssU0FBUyxTQUFTLElBQUksVUFBVSxJQUFJLFdBQVcsS0FBSyxLQUFLO0FBQUEsVUFDN0QsR0FBRztBQUFBLFVBQ0gsV0FBVztBQUFBLFFBQ2IsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHLEVBQ2hCLFNBQVMsSUFBSSxFQUNiLFNBQVMsQ0FBQztBQUNiLGNBQU0sT0FBTyxLQUFLLElBQ2YsS0FBSyxVQUFVLElBQUksV0FBVyxLQUFLLFNBQVMsSUFBSSxLQUFLO0FBQUEsVUFDcEQsR0FBRztBQUFBLFVBQ0gsV0FBVztBQUFBLFFBQ2IsQ0FBQyxFQUNBLFVBQVUsR0FBRyxDQUFDLEVBQ2QsU0FBUyxJQUFJLEVBQ2IsU0FBUyxDQUFDO0FBQ2IsYUFBSyxXQUFXLEtBQUssTUFBTSxJQUFJO0FBRS9CLFlBQUksWUFBWSxJQUFJO0FBQ2xCLG1CQUFTLEtBQUssSUFBSSxNQUFNLEdBQUcsTUFBTSxHQUFHO0FBQ2xDLGdCQUFJLE9BQU8sRUFBRztBQUNkLGtCQUFNLElBQUksS0FBSyxZQUFZLGFBQWEsSUFBSSxVQUFVO0FBQ3RELGtCQUFNLElBQUksS0FBSyxJQUNaLEtBQUssRUFBRSxHQUFHLEVBQUUsSUFBSSxXQUFXLE1BQU0sT0FBTyxFQUFFLEdBQUcsU0FBUyxFQUN0RCxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLElBQUksRUFDYixTQUFTLENBQUM7QUFDYixpQkFBSyxXQUFXLEtBQUssQ0FBQztBQUFBLFVBQ3hCO0FBQ0EsbUJBQVMsS0FBSyxJQUFJLE1BQU0sR0FBRyxNQUFNLEdBQUc7QUFDbEMsZ0JBQUksT0FBTyxFQUFHO0FBQ2Qsa0JBQU0sSUFBSSxLQUFLLFlBQVksWUFBWSxhQUFhLEVBQUU7QUFDdEQsa0JBQU0sSUFBSSxLQUFLLElBQ1osS0FBSyxFQUFFLElBQUksV0FBVyxNQUFNLEVBQUUsR0FBRyxPQUFPLEVBQUUsR0FBRyxTQUFTLEVBQ3RELFVBQVUsR0FBRyxHQUFHLEVBQ2hCLFNBQVMsSUFBSSxFQUNiLFNBQVMsQ0FBQztBQUNiLGlCQUFLLFdBQVcsS0FBSyxDQUFDO0FBQUEsVUFDeEI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1RLFlBQWtCO0FBQ3hCLFdBQUssZUFBZSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFDeEQsV0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTO0FBQ2xDLFdBQUssYUFBYSxJQUFJLEtBQUssUUFBUTtBQUVuQyxXQUFLLFlBQVksS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLFdBQVc7QUFBQSxRQUM5QyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDO0FBRUQsV0FBSyxXQUFXLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxVQUFVO0FBQUEsUUFDNUMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUVELFdBQUssY0FBYyxLQUFLLElBQ3JCLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxXQUFXLEtBQUs7QUFFbkIsV0FBSyxlQUFlLEtBQUssSUFDdEIsS0FBSyxHQUFHLEdBQUcsaUJBQWlCO0FBQUEsUUFDM0IsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxLQUFLLEdBQUc7QUFFckIsV0FBSyxlQUFlLEtBQUssSUFDdEIsS0FBSyxHQUFHLEdBQUcsY0FBYztBQUFBLFFBQ3hCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEtBQUssR0FBRztBQUVyQixXQUFLLGFBQWEsSUFBSTtBQUFBLFFBQ3BCLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxNQUNQLENBQUM7QUFFRCxXQUFLLGFBQWEsQ0FBQztBQUNuQixlQUFTLElBQUksR0FBRyxJQUFJLFdBQVcsS0FBSztBQUNsQyxjQUFNLElBQUksS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFlBQVksRUFBRSxVQUFVLEdBQUc7QUFDMUQsYUFBSyxXQUFXLEtBQUssQ0FBQztBQUN0QixhQUFLLGFBQWEsSUFBSSxDQUFDO0FBQUEsTUFDekI7QUFHQSxXQUFLLG1CQUFtQixLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDL0MsV0FBSyxZQUFZLEtBQUssSUFBSSxTQUFTO0FBQ25DLFdBQUssY0FBYyxLQUFLLElBQ3JCLEtBQUssR0FBRyxHQUFHLFVBQVU7QUFBQSxRQUNwQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssaUJBQWlCLElBQUksQ0FBQyxLQUFLLFdBQVcsS0FBSyxXQUFXLENBQUM7QUFDNUQsV0FBSyxpQkFBaUI7QUFBQSxRQUNwQixJQUFJLGNBQUFBLFFBQU8sS0FBSyxVQUFVLEtBQUssS0FBSyxJQUFJLEVBQUU7QUFBQSxRQUMxQyxjQUFBQSxRQUFPLEtBQUssVUFBVTtBQUFBLE1BQ3hCO0FBQ0EsV0FBSyxpQkFBaUIsTUFBTyxTQUFTO0FBQ3RDLFdBQUssaUJBQWlCLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQ3pFLGdCQUFRLE9BQU8sa0JBQWtCO0FBQ2pDLGFBQUssU0FBUyxrQkFBa0I7QUFDaEMsY0FBTSxXQUFXLEtBQUssU0FBUyxXQUFXO0FBQzFDLGFBQUssV0FBVyxTQUFTLFFBQVE7QUFDakMsWUFBSSxDQUFDLFNBQVUsTUFBSyxTQUFTLFFBQVEsYUFBYSxJQUFJO0FBQ3RELGFBQUssa0JBQWtCO0FBQUEsTUFDekIsQ0FBQztBQUNELFdBQUssYUFBYSxJQUFJLEtBQUssZ0JBQWdCO0FBRTNDLFdBQUssYUFBYSxnQkFBZ0IsR0FBRyxHQUFHLElBQUk7QUFDNUMsV0FBSyxVQUFVO0FBQ2YsV0FBSyxXQUFXO0FBQ2hCLFdBQUssa0JBQWtCO0FBQUEsSUFDekI7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFlBQU0sRUFBRSxPQUFPLFVBQVUsSUFBSSxLQUFLO0FBQ2xDLFlBQU0sVUFBVSxRQUFRO0FBQ3hCLFlBQU0sUUFBUSxVQUFVLEtBQUs7QUFFN0IsVUFBSSxLQUFLLFVBQVU7QUFDakIsYUFBSyxTQUFTLE1BQU07QUFFcEIsYUFBSyxTQUFTLFVBQVUsU0FBVSxJQUFJO0FBQ3RDLGFBQUssU0FBUyxTQUFTLEdBQUcsR0FBRyxPQUFPLFNBQVM7QUFFN0MsYUFBSyxTQUFTLFVBQVUsU0FBVSxDQUFDO0FBQ25DLGFBQUssU0FBUyxTQUFTLEdBQUcsWUFBWSxHQUFHLE9BQU8sQ0FBQztBQUNqRCxhQUFLLFNBQVMsVUFBVSxVQUFVLEdBQUc7QUFDckMsYUFBSyxTQUFTLFNBQVMsR0FBRyxZQUFZLEdBQUcsT0FBTyxDQUFDO0FBR2pELGNBQU0sU0FBUyxLQUFLLElBQUksVUFBVSxRQUFRLE9BQU8sS0FBSyxRQUFRLElBQUk7QUFDbEUsY0FBTSxTQUFTLFlBQVk7QUFDM0IsY0FBTSxVQUFVLFFBQVEsVUFBVTtBQUNsQyxjQUFNLFNBQVM7QUFDZixhQUFLLFNBQVMsVUFBVSxTQUFVLENBQUM7QUFDbkMsYUFBSyxTQUFTLGdCQUFnQixRQUFRLFFBQVEsUUFBUSxRQUFRLEVBQUU7QUFDaEUsYUFBSyxTQUFTLFVBQVUsR0FBRyxTQUFVLEdBQUc7QUFDeEMsYUFBSyxTQUFTLGtCQUFrQixRQUFRLFFBQVEsUUFBUSxRQUFRLEVBQUU7QUFBQSxNQUNwRTtBQUdBLFlBQU0sWUFBWSxVQUFVLEtBQUs7QUFDakMsWUFBTSxVQUFVLFVBQVUsS0FBSztBQUMvQixXQUFLLFdBQ0QsWUFBWSxHQUFHLFNBQVMsSUFBSSxFQUM3QixZQUFZLE9BQU8sS0FBSyxNQUFNLFlBQVksSUFBSSxDQUFDO0FBQ2xELFdBQUssVUFDRCxZQUFZLEdBQUcsT0FBTyxJQUFJLEVBQzNCLFlBQVksT0FBTyxLQUFLLE1BQU0sWUFBWSxJQUFJLENBQUM7QUFDbEQsV0FBSyxhQUNELFlBQVksR0FBRyxVQUFVLEtBQUssRUFBRSxJQUFJLEVBQ3JDO0FBQUEsUUFDQyxTQUFTLFVBQVUsS0FBSztBQUFBLFFBQ3hCLEtBQUssTUFBTSxZQUFZLElBQUk7QUFBQSxNQUM3QjtBQUdGLFlBQU0sV0FBVyxZQUFZO0FBQzdCLFdBQUssY0FDRCxZQUFZLEdBQUcsWUFBWSxVQUFVLEtBQUssRUFBRSxJQUFJLEVBQ2pELFlBQVksUUFBUSxHQUFHLFdBQVcsS0FBSyxFQUFFO0FBQzVDLFdBQUssY0FBYztBQUFBLFFBQ2pCLFFBQVE7QUFBQSxRQUNSLEtBQUssTUFBTSxhQUFhLFdBQVcsT0FBTyxLQUFLO0FBQUEsTUFDakQ7QUFDQSxXQUFLLGdCQUFnQjtBQUdyQixZQUFNLFFBQVEsVUFBVSxLQUFLO0FBQzdCLFlBQU0sUUFBUSxVQUFVLEtBQUs7QUFDN0IsWUFBTSxRQUFRLFFBQVEsUUFBUSxRQUFRO0FBQ3RDLFlBQU0sUUFBUSxLQUFLLE9BQU8sWUFBWSxLQUFLLENBQUM7QUFDNUMsVUFBSSxLQUFLLG9CQUFvQixLQUFLLGFBQWEsS0FBSyxhQUFhO0FBQy9ELGFBQUssaUJBQWlCLFlBQVksT0FBTyxLQUFLO0FBQzlDLGFBQUssWUFBWSxZQUFZLEdBQUcsVUFBVSxLQUFLLEVBQUUsSUFBSTtBQUNyRCxhQUFLLGlCQUFpQixPQUFPLFNBQVM7QUFBQSxVQUNwQyxDQUFDLFFBQVE7QUFBQSxVQUNULENBQUMsUUFBUTtBQUFBLFVBQ1Q7QUFBQSxVQUNBO0FBQUEsUUFDRjtBQUNBLGFBQUssa0JBQWtCO0FBQUEsTUFDekI7QUFFQSxZQUFNLFlBQVksVUFBVSxLQUFLO0FBQ2pDLFlBQU0sV0FBVyxVQUFVLEtBQUs7QUFDaEMsWUFBTSxrQkFBa0IsUUFBUSxRQUFRLEtBQUssVUFBVSxLQUFLO0FBQzVELGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxXQUFXLFFBQVEsS0FBSztBQUMvQyxjQUFNLEtBQUssbUJBQW1CLFlBQVksSUFBSSxLQUFLLFdBQVcsWUFBWTtBQUMxRSxhQUFLLFdBQVcsQ0FBQyxFQUNkLFlBQVksSUFBSSxLQUFLLEVBQ3JCLGVBQWUsV0FBVyxTQUFTO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsVUFBSSxDQUFDLEtBQUssYUFBYztBQUN4QixZQUFNLEVBQUUsT0FBTyxVQUFVLElBQUksS0FBSztBQUNsQyxZQUFNLFVBQVUsUUFBUTtBQUN4QixZQUFNLFdBQVcsWUFBWTtBQUM3QixZQUFNLFVBQVUsS0FBSyxJQUFJLFVBQVUsUUFBUSxPQUFPLEtBQUssUUFBUSxJQUFJO0FBQ25FLFlBQU0sU0FBUyxXQUFXLEtBQUs7QUFDL0IsVUFBSSxPQUFPLFdBQVcsS0FBSyxVQUFVLEtBQUs7QUFDMUMsV0FBSyxhQUFhLFlBQVksR0FBRyxJQUFJLElBQUk7QUFDekMsY0FDRyxLQUFLLGFBQWEsUUFBUSxXQUFXLEtBQUssYUFBYSxTQUFTLFdBQ2pFLE9BQU8sSUFDUDtBQUNBLGdCQUFRO0FBQ1IsYUFBSyxhQUFhLFlBQVksR0FBRyxJQUFJLElBQUk7QUFBQSxNQUMzQztBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxVQUFJLENBQUMsS0FBSyxhQUFhLENBQUMsS0FBSyxZQUFhO0FBQzFDLFlBQU0sVUFBVSxLQUFLLE9BQU8sUUFBUTtBQUNwQyxZQUFNLElBQUksVUFBVSxLQUFLO0FBQ3pCLFlBQU0sSUFBSSxVQUFVLEtBQUs7QUFDekIsWUFBTSxRQUFRLEtBQUssU0FBUyxRQUFRO0FBQ3BDLFdBQUssVUFBVSxNQUFNO0FBQ3JCLFdBQUssVUFBVSxVQUFVLFFBQVEsVUFBVyxTQUFVLENBQUM7QUFDdkQsV0FBSyxVQUFVLGdCQUFnQixDQUFDLElBQUksR0FBRyxDQUFDLElBQUksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUN0RCxXQUFLLFVBQVUsVUFBVSxHQUFHLFFBQVEsV0FBVyxVQUFVLEdBQUc7QUFDNUQsV0FBSyxVQUFVLGtCQUFrQixDQUFDLElBQUksR0FBRyxDQUFDLElBQUksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUN4RCxXQUFLLFlBQVksUUFBUSxRQUFRLFVBQVUsT0FBTztBQUFBLElBQ3BEO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLFdBQVcsUUFBUSxTQUFTLEtBQUssS0FBSyxFQUFFO0FBQzdDLFdBQUssVUFBVSxRQUFRLFFBQVEsS0FBSyxJQUFJLEtBQUssV0FBVyxLQUFLLEtBQUssQ0FBQyxFQUFFO0FBQ3JFLFVBQUksS0FBSyxVQUFVLEdBQUc7QUFDcEIsYUFBSyxhQUFhLFFBQVEsY0FBVyxLQUFLLE1BQU0sRUFBRSxFQUFFLFdBQVcsSUFBSTtBQUFBLE1BQ3JFLE9BQU87QUFDTCxhQUFLLGFBQWEsV0FBVyxLQUFLO0FBQUEsTUFDcEM7QUFDQSxVQUFJLEtBQUssZ0JBQWdCO0FBQ3ZCLGFBQUssY0FBYztBQUFBLFVBQ2pCLEtBQUssV0FBVyxVQUNaLCtCQUNBLFVBQVUsS0FBSyxlQUFlLEdBQUcsaUJBQVksS0FBSyxLQUFLO0FBQUEsUUFDN0Q7QUFDQSxhQUFLLGNBQWM7QUFBQSxVQUNqQixLQUFLLFdBQVcsVUFBVSxvQkFBb0IsS0FBSyxlQUFlO0FBQUEsUUFDcEU7QUFDQSxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQ0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFdBQVcsUUFBUSxLQUFLO0FBQy9DLGNBQU0sUUFBUSxJQUFJLEtBQUs7QUFDdkIsYUFBSyxXQUFXLENBQUMsRUFBRSxTQUFTLFFBQVEsSUFBSSxJQUFJO0FBQUEsTUFDOUM7QUFBQSxJQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNUSxjQUFvQjtBQUMxQixXQUFLLGlCQUFpQixLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLEVBQUUsRUFBRSxXQUFXLEtBQUs7QUFDNUUsV0FBSyxVQUFVLEtBQUssSUFBSSxTQUFTO0FBQ2pDLFdBQUssWUFBWSxLQUFLLElBQ25CLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsV0FBSyxlQUFlLElBQUksQ0FBQyxLQUFLLFNBQVMsS0FBSyxTQUFTLENBQUM7QUFDdEQsV0FBSyxlQUFlLGdCQUFnQixHQUFHLEdBQUcsSUFBSTtBQUFBLElBQ2hEO0FBQUEsSUFFUSxVQUFVLFNBQWlCLFdBQVcsVUFBVSxXQUFXLEtBQVc7QUFDNUUsVUFBSSxDQUFDLEtBQUssa0JBQWtCLENBQUMsS0FBSyxXQUFXLENBQUMsS0FBSyxVQUFXO0FBQzlELFlBQU0sVUFBVSxLQUFLLE9BQU8sUUFBUTtBQUNwQyxXQUFLLFVBQVUsWUFBWSxVQUFVLFNBQVMsTUFBTSxFQUFFLFFBQVEsT0FBTztBQUNyRSxZQUFNLE9BQU87QUFDYixZQUFNLE9BQU87QUFDYixZQUFNLElBQUksS0FBSyxJQUFJLEtBQUssT0FBTyxRQUFRLElBQUksS0FBSyxVQUFVLFFBQVEsT0FBTyxDQUFDO0FBQzFFLFlBQU0sSUFBSSxLQUFLLFVBQVUsU0FBUyxPQUFPO0FBRXpDLFdBQUssUUFBUSxNQUFNO0FBQ25CLFdBQUssUUFBUSxVQUFVLFVBQVUsSUFBSTtBQUNyQyxXQUFLLFFBQVEsZ0JBQWdCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQ3JELFdBQUssUUFBUSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ3hDLFdBQUssUUFBUSxrQkFBa0IsQ0FBQyxJQUFJLEdBQUcsQ0FBQyxJQUFJLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFFdkQsV0FBSyxlQUNGLFlBQVksS0FBSyxPQUFPLFFBQVEsR0FBRyxLQUFLLE9BQU8sU0FBUyxJQUFJLElBQUksQ0FBQyxFQUNqRSxTQUFTLENBQUMsRUFDVixXQUFXLElBQUk7QUFDbEIsV0FBSyxhQUFhO0FBQUEsSUFDcEI7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1RLHFCQUEyQjtBQUNqQyxXQUFLLG9CQUFvQjtBQUN6QixZQUFNLEVBQUUsT0FBTyxRQUFRLFVBQVUsSUFBSSxLQUFLO0FBQzFDLFlBQU0sS0FBSyxRQUFRO0FBQ25CLFlBQU0sS0FBSyxhQUFhLFNBQVMsYUFBYTtBQUM5QyxZQUFNLFVBQVUsUUFBUSxPQUFPLFNBQVM7QUFFeEMsWUFBTSxRQUFRLEtBQUssSUFBSSxRQUFRLElBQUksVUFBVSxNQUFNLEdBQUc7QUFDdEQsWUFBTSxRQUFRLEtBQUssSUFBSSxTQUFTLFlBQVksSUFBSSxVQUFVLE1BQU0sR0FBRztBQUVuRSxZQUFNLFlBQVksS0FBSyxJQUFJLFVBQVUsSUFBSSxFQUFFLEVBQUUsU0FBUyxFQUFFO0FBQ3hELFlBQU0sS0FBSyxLQUFLLElBQUksU0FBUztBQUU3QixTQUFHLFVBQVUsUUFBVSxJQUFJO0FBQzNCLFNBQUcsU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLE9BQU8sTUFBTTtBQUVuQyxTQUFHLFVBQVUsU0FBVSxDQUFDO0FBQ3hCLFNBQUcsZ0JBQWdCLENBQUMsUUFBUSxJQUFJLEdBQUcsQ0FBQyxRQUFRLElBQUksR0FBRyxRQUFRLElBQUksUUFBUSxJQUFJLEVBQUU7QUFDN0UsU0FBRyxVQUFVLFNBQVUsSUFBSTtBQUMzQixTQUFHLGdCQUFnQixDQUFDLFFBQVEsR0FBRyxDQUFDLFFBQVEsR0FBRyxPQUFPLE9BQU8sRUFBRTtBQUMzRCxTQUFHLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDOUIsU0FBRyxrQkFBa0IsQ0FBQyxRQUFRLElBQUksR0FBRyxDQUFDLFFBQVEsSUFBSSxHQUFHLFFBQVEsR0FBRyxRQUFRLEdBQUcsRUFBRTtBQUU3RSxZQUFNLFdBQVcsS0FBSyxJQUNuQixLQUFLLEdBQUcsQ0FBQyxRQUFRLE1BQU0sbUJBQW1CO0FBQUEsUUFDekMsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sU0FBUyxLQUFLLElBQ2pCLEtBQUssR0FBRyxDQUFDLFFBQVEsTUFBTSxvRUFBcUQ7QUFBQSxRQUMzRSxZQUFZO0FBQUEsUUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFFBQzdCLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsWUFBTSxXQUFXLEtBQUssSUFDbkI7QUFBQSxRQUNDO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxVQUNFLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVSxFQUFFLE9BQU8sUUFBUSxHQUFHO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEVBQ0MsVUFBVSxHQUFHO0FBRWhCLFlBQU0sT0FBTyxVQUFVLE1BQU07QUFDN0IsWUFBTSxPQUFPLFVBQVUsS0FBSztBQUM1QixZQUFNLE9BQU8sUUFBUTtBQUNyQixZQUFNLFVBQVUsS0FBSyxrQkFBa0IsR0FBRyxNQUFNLE1BQU0sTUFBTSxRQUFRLFNBQVUsTUFBTTtBQUNsRixhQUFLLFVBQVU7QUFBQSxNQUNqQixDQUFDO0FBRUQsZ0JBQVUsSUFBSSxDQUFDLElBQUksVUFBVSxRQUFRLFVBQVUsT0FBTyxDQUFDO0FBQ3ZELGdCQUFVLGdCQUFnQixHQUFHLEdBQUcsSUFBSTtBQUNwQyxXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFVBQUksS0FBSyxjQUFjO0FBQ3JCLGFBQUssYUFBYSxRQUFRLElBQUk7QUFDOUIsYUFBSyxlQUFlO0FBQUEsTUFDdEI7QUFBQSxJQUNGO0FBQUEsSUFFUSx3QkFBOEI7QUFDcEMsV0FBSyx1QkFBdUI7QUFDNUIsWUFBTSxFQUFFLE9BQU8sUUFBUSxVQUFVLElBQUksS0FBSztBQUMxQyxZQUFNLEtBQUssUUFBUTtBQUNuQixZQUFNLEtBQUssYUFBYSxTQUFTLGFBQWE7QUFDOUMsWUFBTSxVQUFVLFFBQVEsT0FBTyxTQUFTO0FBRXhDLFlBQU0sUUFBUSxLQUFLLElBQUksUUFBUSxJQUFJLFVBQVUsTUFBTSxHQUFHO0FBQ3RELFlBQU0sUUFBUSxLQUFLLElBQUksU0FBUyxZQUFZLElBQUksVUFBVSxNQUFNLEdBQUc7QUFFbkUsWUFBTSxZQUFZLEtBQUssSUFBSSxVQUFVLElBQUksRUFBRSxFQUFFLFNBQVMsRUFBRTtBQUN4RCxZQUFNLEtBQUssS0FBSyxJQUFJLFNBQVM7QUFDN0IsU0FBRyxVQUFVLFFBQVUsSUFBSTtBQUMzQixTQUFHLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSxPQUFPLE1BQU07QUFDbkMsU0FBRyxVQUFVLFNBQVUsQ0FBQztBQUN4QixTQUFHLGdCQUFnQixDQUFDLFFBQVEsSUFBSSxHQUFHLENBQUMsUUFBUSxJQUFJLEdBQUcsUUFBUSxJQUFJLFFBQVEsSUFBSSxFQUFFO0FBQzdFLFNBQUcsVUFBVSxTQUFVLElBQUk7QUFDM0IsU0FBRyxnQkFBZ0IsQ0FBQyxRQUFRLEdBQUcsQ0FBQyxRQUFRLEdBQUcsT0FBTyxPQUFPLEVBQUU7QUFDM0QsU0FBRyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzlCLFNBQUcsa0JBQWtCLENBQUMsUUFBUSxJQUFJLEdBQUcsQ0FBQyxRQUFRLElBQUksR0FBRyxRQUFRLEdBQUcsUUFBUSxHQUFHLEVBQUU7QUFFN0UsWUFBTSxVQUFVLEtBQUssSUFDbEIsS0FBSyxHQUFHLENBQUMsUUFBUSxNQUFNLGFBQWE7QUFBQSxRQUNuQyxZQUFZO0FBQUEsUUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFFBQzdCLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsWUFBTSxZQUFZLEtBQUssSUFDcEIsS0FBSyxHQUFHLENBQUMsUUFBUSxNQUFNLEtBQUssZ0JBQWdCO0FBQUEsUUFDM0MsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sV0FBVyxLQUFLLElBQ25CO0FBQUEsUUFDQztBQUFBLFFBQ0EsUUFBUTtBQUFBLFFBQ1IsZ0JBQWdCLEtBQUssS0FBSyxxQkFBZ0IsS0FBSyxTQUFTO0FBQUEsb0JBQXVCLEtBQUssZUFBZSw0QkFBdUIsS0FBSyxVQUFVO0FBQUEsUUFDekk7QUFBQSxVQUNFLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsYUFBYTtBQUFBLFFBQ2Y7QUFBQSxNQUNGLEVBQ0MsVUFBVSxHQUFHO0FBRWhCLFlBQU0sT0FBTyxVQUFVLE1BQU07QUFDN0IsWUFBTSxPQUFPLFVBQVUsS0FBSztBQUM1QixZQUFNLFdBQVcsS0FBSztBQUFBLFFBQ3BCO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsTUFBTTtBQUNKLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsTUFDRjtBQUVBLGdCQUFVLElBQUksQ0FBQyxJQUFJLFNBQVMsV0FBVyxVQUFVLFFBQVEsQ0FBQztBQUMxRCxnQkFBVSxnQkFBZ0IsR0FBRyxHQUFHLElBQUk7QUFDcEMsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRVEseUJBQStCO0FBQ3JDLFVBQUksS0FBSyxpQkFBaUI7QUFDeEIsYUFBSyxnQkFBZ0IsUUFBUSxJQUFJO0FBQ2pDLGFBQUssa0JBQWtCO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFDTixHQUNBLEdBQ0EsR0FDQSxHQUNBLE9BQ0EsV0FDQSxTQUM4QjtBQUM5QixZQUFNLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ25DLFlBQU0sSUFBSSxLQUFLLElBQUksU0FBUztBQUM1QixZQUFNLFVBQVUsQ0FBQyxPQUFlLFVBQVUsVUFBVTtBQUNsRCxVQUFFLE1BQU07QUFFUixVQUFFLFVBQVUsUUFBVSxHQUFHO0FBQ3pCLFVBQUUsZ0JBQWdCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxLQUFLLFVBQVUsSUFBSSxJQUFJLEdBQUcsR0FBRyxFQUFFO0FBRTlELFVBQUUsVUFBVSxPQUFPLENBQUM7QUFDcEIsVUFBRSxnQkFBZ0IsQ0FBQyxJQUFJLEdBQUcsQ0FBQyxJQUFJLEtBQUssVUFBVSxJQUFJLElBQUksR0FBRyxHQUFHLEVBQUU7QUFDOUQsVUFBRSxVQUFVLEdBQUcsVUFBVSxHQUFHO0FBQzVCLFVBQUUsa0JBQWtCLENBQUMsSUFBSSxJQUFJLEdBQUcsQ0FBQyxJQUFJLEtBQUssVUFBVSxJQUFJLElBQUksSUFBSSxHQUFHLElBQUksR0FBRyxFQUFFO0FBQUEsTUFDOUU7QUFDQSxjQUFRLFNBQVM7QUFFakIsWUFBTSxNQUFNLEtBQUssSUFDZCxLQUFLLEdBQUcsR0FBRyxPQUFPO0FBQUEsUUFDakIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixVQUFJLElBQUksQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUNoQixVQUFJO0FBQUEsUUFDRixJQUFJLGNBQUFBLFFBQU8sS0FBSyxVQUFVLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQzlDLGNBQUFBLFFBQU8sS0FBSyxVQUFVO0FBQUEsTUFDeEI7QUFDQSxVQUFJLE1BQU8sU0FBUztBQUNwQixVQUFJLEdBQUcsZUFBZSxNQUFNO0FBQzFCLGdCQUFRLE9BQVE7QUFDaEIsWUFBSSxTQUFTLElBQUk7QUFBQSxNQUNuQixDQUFDO0FBQ0QsVUFBSSxHQUFHLGNBQWMsTUFBTTtBQUN6QixnQkFBUSxTQUFTO0FBQ2pCLFlBQUksU0FBUyxDQUFHO0FBQUEsTUFDbEIsQ0FBQztBQUNELFVBQUksR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDdkQsZ0JBQVEsT0FBTyxrQkFBa0I7QUFDakMsZ0JBQVEsU0FBVSxJQUFJO0FBQ3RCLGFBQUssU0FBUyxrQkFBa0I7QUFDaEMsYUFBSyxTQUFTLFFBQVEsYUFBYSxJQUFJO0FBQ3ZDLGdCQUFRO0FBQUEsTUFDVixDQUFDO0FBQ0QsYUFBTztBQUFBLElBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1RLGdCQUFzQjtBQUM1QixXQUFLLFdBQVc7QUFBQSxRQUNkLEVBQUUsS0FBSyxZQUFZLEtBQUssV0FBVztBQUFBLFFBQ25DLEVBQUUsS0FBSyxhQUFhLEdBQUcsS0FBSyxXQUFXO0FBQUEsUUFDdkMsRUFBRSxLQUFLLGFBQWEsR0FBRyxLQUFLLFdBQVc7QUFBQSxRQUN2QyxFQUFFLEtBQUssYUFBYSxHQUFHLEtBQUssV0FBVztBQUFBLE1BQ3pDO0FBQ0EsV0FBSyxRQUFRLEtBQUssU0FBUyxJQUFJLENBQUMsT0FBTyxFQUFFLEdBQUcsRUFBRSxFQUFFO0FBQ2hELFdBQUssWUFBWSxLQUFLLFNBQVMsSUFBSSxDQUFDLE9BQU8sRUFBRSxHQUFHLEVBQUUsRUFBRTtBQUNwRCxXQUFLLFlBQVk7QUFDakIsV0FBSyxpQkFBaUIsQ0FBQztBQUFBLElBQ3pCO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsV0FBSyxZQUFZLEtBQUssTUFBTSxJQUFJLENBQUMsT0FBTyxFQUFFLEdBQUcsRUFBRSxFQUFFO0FBQ2pELFlBQU0sT0FBTyxLQUFLLE1BQU0sQ0FBQztBQUV6QixZQUFNLE9BQU8sYUFBYTtBQUMxQixZQUFNLE9BQU8sYUFBYTtBQUMxQixZQUFNLE9BQU8sYUFBYTtBQUMxQixZQUFNLE9BQU8sYUFBYTtBQUMxQixVQUFJLEtBQUssY0FBYyxXQUFXLEtBQUssT0FBTyxLQUFNLE1BQUssWUFBWTtBQUFBLGVBQzVELEtBQUssY0FBYyxVQUFVLEtBQUssT0FBTyxLQUFNLE1BQUssWUFBWTtBQUFBLGVBQ2hFLEtBQUssY0FBYyxVQUFVLEtBQUssT0FBTyxLQUFNLE1BQUssWUFBWTtBQUFBLGVBQ2hFLEtBQUssY0FBYyxRQUFRLEtBQUssT0FBTyxLQUFNLE1BQUssWUFBWTtBQUV2RSxZQUFNLElBQUksV0FBVyxLQUFLLFNBQVM7QUFDbkMsWUFBTSxXQUFXLEVBQUUsS0FBSyxLQUFLLE1BQU0sRUFBRSxJQUFJLEtBQUssS0FBSyxNQUFNLEVBQUUsR0FBRztBQUM5RCxXQUFLLE1BQU0sUUFBUSxRQUFRO0FBQzNCLFdBQUssTUFBTSxJQUFJO0FBQUEsSUFDakI7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1PLFlBQWtCO0FBQ3ZCLFdBQUssU0FBUyxrQkFBa0I7QUFDaEMsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyx1QkFBdUI7QUFDNUIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssYUFBYTtBQUVsQixXQUFLLFNBQVM7QUFDZCxXQUFLLFNBQVM7QUFDZCxXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVE7QUFDYixXQUFLLFNBQVM7QUFDZCxXQUFLLGFBQWE7QUFDbEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxXQUFXLENBQUM7QUFDakIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssY0FBYztBQUNuQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxnQkFBZ0IsV0FBVyxLQUFLO0FBR3JDLFdBQUssWUFBWTtBQUNqQixXQUFLLFFBQVE7QUFBQSxRQUNYLEVBQUUsS0FBSyxhQUFhLEdBQUcsS0FBSyxXQUFXO0FBQUEsUUFDdkMsRUFBRSxLQUFLLGFBQWEsR0FBRyxLQUFLLFdBQVc7QUFBQSxRQUN2QyxFQUFFLEtBQUssYUFBYSxHQUFHLEtBQUssV0FBVztBQUFBLE1BQ3pDO0FBQ0EsV0FBSyxZQUFZLEtBQUssTUFBTSxJQUFJLENBQUMsT0FBTyxFQUFFLEdBQUcsRUFBRSxFQUFFO0FBQ2pELFdBQUssaUJBQWlCLENBQUM7QUFHdkIsV0FBSyxpQkFBaUIsZ0JBQWdCLENBQUM7QUFDdkMsV0FBSyxzQkFBc0IsS0FBSyxjQUFjO0FBQzlDLFdBQUssa0JBQWtCLENBQUM7QUFFeEIsV0FBSyxXQUFXO0FBQ2hCLHNCQUFnQixJQUFJO0FBQUEsSUFDdEI7QUFBQSxJQUVRLGtCQUEwQjtBQUVoQyxZQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssTUFBTSxLQUFLLGtCQUFrQixJQUFJO0FBQzdELGFBQU8sSUFBSTtBQUFBLElBQ2I7QUFBQSxJQUVRLGVBQ04sS0FDQSxLQUNBLGtCQUFrQixPQUNUO0FBQ1QsVUFBSSxNQUFNLEtBQUssT0FBTyxhQUFhLE1BQU0sS0FBSyxPQUFPLFVBQVcsUUFBTztBQUN2RSxpQkFBVyxPQUFPLEtBQUssT0FBTztBQUM1QixZQUFJLElBQUksUUFBUSxPQUFPLElBQUksUUFBUSxJQUFLLFFBQU87QUFBQSxNQUNqRDtBQUNBLFVBQUksbUJBQW1CLEtBQUssTUFBTSxTQUFTLEdBQUc7QUFDNUMsY0FBTSxPQUFPLEtBQUssTUFBTSxDQUFDO0FBQ3pCLGNBQU0sSUFBSSxXQUFXLEtBQUssU0FBUztBQUVuQyxpQkFBUyxPQUFPLEdBQUcsUUFBUSxHQUFHLFFBQVE7QUFDcEMsY0FBSSxLQUFLLE1BQU0sRUFBRSxLQUFLLFNBQVMsT0FBTyxLQUFLLE1BQU0sRUFBRSxLQUFLLFNBQVMsS0FBSztBQUNwRSxtQkFBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLFlBQUksRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLElBQUssUUFBTztBQUFBLE1BQzdDO0FBQ0EsaUJBQVcsS0FBSyxLQUFLLFNBQVM7QUFDNUIsWUFBSSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsSUFBSyxRQUFPO0FBQUEsTUFDN0M7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsYUFBYSxrQkFBa0IsTUFBTSxhQUFhLE9BQWdCO0FBQ3hFLGVBQVMsVUFBVSxHQUFHLFVBQVUsS0FBSyxXQUFXO0FBQzlDLFlBQUk7QUFDSixZQUFJO0FBQ0osWUFBSSxjQUFjLFVBQVUsSUFBSTtBQUM5QixnQkFBTSxPQUFPLFVBQVU7QUFDdkIsY0FBSSxTQUFTLEdBQUc7QUFDZCxrQkFBTSxjQUFBQSxRQUFPLEtBQUssUUFBUSxHQUFHLFlBQVksQ0FBQztBQUMxQyxrQkFBTTtBQUFBLFVBQ1IsV0FBVyxTQUFTLEdBQUc7QUFDckIsa0JBQU0sY0FBQUEsUUFBTyxLQUFLLFFBQVEsR0FBRyxZQUFZLENBQUM7QUFDMUMsa0JBQU0sWUFBWTtBQUFBLFVBQ3BCLFdBQVcsU0FBUyxHQUFHO0FBQ3JCLGtCQUFNO0FBQ04sa0JBQU0sY0FBQUEsUUFBTyxLQUFLLFFBQVEsR0FBRyxZQUFZLENBQUM7QUFBQSxVQUM1QyxPQUFPO0FBQ0wsa0JBQU0sWUFBWTtBQUNsQixrQkFBTSxjQUFBQSxRQUFPLEtBQUssUUFBUSxHQUFHLFlBQVksQ0FBQztBQUFBLFVBQzVDO0FBQUEsUUFDRixPQUFPO0FBQ0wsZ0JBQU0sY0FBQUEsUUFBTyxLQUFLLFFBQVEsR0FBRyxZQUFZLENBQUM7QUFDMUMsZ0JBQU0sY0FBQUEsUUFBTyxLQUFLLFFBQVEsR0FBRyxZQUFZLENBQUM7QUFBQSxRQUM1QztBQUNBLFlBQUksQ0FBQyxLQUFLLGVBQWUsS0FBSyxLQUFLLGVBQWUsR0FBRztBQUNuRCxpQkFBTyxFQUFFLEtBQUssSUFBSTtBQUFBLFFBQ3BCO0FBQUEsTUFDRjtBQUVBLGVBQVMsSUFBSSxHQUFHLElBQUksV0FBVyxLQUFLO0FBQ2xDLGlCQUFTLElBQUksR0FBRyxJQUFJLFdBQVcsS0FBSztBQUNsQyxjQUFJLENBQUMsS0FBSyxlQUFlLEdBQUcsR0FBRyxLQUFLLEVBQUcsUUFBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqRTtBQUFBLE1BQ0Y7QUFDQSxhQUFPLEVBQUUsS0FBSyxZQUFZLEtBQUssV0FBVztBQUFBLElBQzVDO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixpQkFBVyxLQUFLLEtBQUssUUFBUTtBQUMzQixVQUFFLFVBQVUsUUFBUSxJQUFJO0FBQUEsTUFDMUI7QUFDQSxXQUFLLFNBQVMsQ0FBQztBQUFBLElBQ2pCO0FBQUEsSUFFUSxzQkFBc0IsU0FBNEI7QUFDeEQsV0FBSyxZQUFZO0FBQ2pCLFlBQU0sVUFBd0Q7QUFBQSxRQUM1RCxFQUFFLE9BQU8sUUFBUSxRQUFRLFdBQVcsS0FBSztBQUFBLFFBQ3pDLEdBQUcsUUFBUSxZQUFZLElBQUksQ0FBQyxPQUFPLEVBQUUsT0FBTyxHQUFHLFdBQVcsTUFBTSxFQUFFO0FBQUEsTUFDcEU7QUFDQSxvQkFBQUEsUUFBTyxNQUFNLE1BQU0sUUFBUSxPQUFPO0FBRWxDLGlCQUFXLFVBQVUsU0FBUztBQUM1QixjQUFNLE9BQU8sS0FBSyxhQUFhLE1BQU0sS0FBSztBQUMxQyxjQUFNLFNBQVMsT0FBTyxPQUFPLEtBQUs7QUFDbEMsY0FBTSxlQUFlLE9BQU8sU0FBUyxNQUFNLElBQUksU0FBUztBQUV4RCxZQUFJLGFBQWE7QUFDakIsWUFBSSxpQkFBaUIsTUFBTTtBQUN6QixjQUFJLGVBQWUsRUFBRyxjQUFhO0FBQUEsbUJBQzFCLGVBQWUsRUFBRyxjQUFhO0FBQUEsUUFDMUM7QUFFQSxjQUFNLE1BQU0sS0FBSyxZQUFZLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFDL0MsY0FBTSxZQUFZLEtBQUssSUFBSSxVQUFVLElBQUksR0FBRyxJQUFJLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFDOUQsY0FBTSxRQUFRLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxVQUFVLEVBQUUsVUFBVSxHQUFHO0FBQzVELGNBQU0sV0FBVyxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sS0FBSyxPQUFPLFdBQVcsSUFBSSxDQUFDO0FBQ3JFLGNBQU0sT0FBTyxLQUFLLElBQ2YsS0FBSyxHQUFHLEdBQUcsT0FBTyxPQUFPO0FBQUEsVUFDeEIsWUFBWTtBQUFBLFVBQ1osVUFBVSxHQUFHLFFBQVE7QUFBQSxVQUNyQixPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixpQkFBaUI7QUFBQSxRQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLGtCQUFVLElBQUksQ0FBQyxPQUFPLElBQUksQ0FBQztBQUMzQixjQUFNLFlBQVksS0FBSyxPQUFPLFdBQVc7QUFDekMsY0FBTSxlQUFlLFdBQVcsU0FBUztBQUd6QyxrQkFBVSxTQUFTLEdBQUc7QUFDdEIsYUFBSyxPQUFPLElBQUk7QUFBQSxVQUNkLFNBQVM7QUFBQSxVQUNULE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxRQUNSLENBQUM7QUFFRCxhQUFLLE9BQU8sS0FBSztBQUFBLFVBQ2YsSUFBSSxLQUFLO0FBQUEsVUFDVCxLQUFLLEtBQUs7QUFBQSxVQUNWLEtBQUssS0FBSztBQUFBLFVBQ1YsT0FBTyxPQUFPO0FBQUEsVUFDZDtBQUFBLFVBQ0EsV0FBVyxPQUFPO0FBQUEsVUFDbEI7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0EsVUFBVSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxRQUN0QyxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLGlCQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLFVBQUUsT0FBTyxRQUFRO0FBQUEsTUFDbkI7QUFDQSxXQUFLLFVBQVUsQ0FBQztBQUFBLElBQ2xCO0FBQUEsSUFFUSxrQkFBa0IsYUFBMkI7QUFDbkQsYUFBTyxLQUFLLFFBQVEsU0FBUyxhQUFhO0FBQ3hDLGNBQU0sT0FBTyxLQUFLLGFBQWEsTUFBTSxJQUFJO0FBQ3pDLGNBQU0sT0FBTztBQUFBLFVBQ1gsRUFBRSxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsVUFDZixFQUFFLElBQUksSUFBSSxJQUFJLEVBQUU7QUFBQSxVQUNoQixFQUFFLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxVQUNmLEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRztBQUFBLFFBQ2xCO0FBQ0EsY0FBTSxTQUFTLGNBQUFBLFFBQU8sTUFBTSxNQUFNLFVBQVUsSUFBSTtBQUNoRCxjQUFNLE1BQU0sS0FBSyxZQUFZLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFDL0MsY0FBTSxTQUFTLEtBQUssSUFDakIsTUFBTSxJQUFJLEdBQUcsSUFBSSxHQUFHLGNBQWMsRUFDbEMsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBQ2QsY0FBTSxPQUFPLEtBQUssT0FBTyxXQUFXO0FBQ3BDLGVBQU8sZUFBZSxNQUFNLElBQUk7QUFFaEMsYUFBSyxRQUFRLEtBQUs7QUFBQSxVQUNoQixJQUFJLEtBQUs7QUFBQSxVQUNULEtBQUssS0FBSztBQUFBLFVBQ1YsS0FBSyxLQUFLO0FBQUEsVUFDVixTQUFTLEtBQUs7QUFBQSxVQUNkLFNBQVMsS0FBSztBQUFBLFVBQ2QsTUFBTSxPQUFPO0FBQUEsVUFDYixNQUFNLE9BQU87QUFBQSxVQUNiO0FBQUEsVUFDQSxXQUFXO0FBQUEsVUFDWCxZQUFZLEtBQUssT0FBTyxJQUFJLE1BQU0sSUFBSSxNQUFNO0FBQUEsUUFDOUMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFlLEdBQXVCO0FBQzVDLFlBQU0sT0FBTyxLQUFLLGFBQWEsTUFBTSxJQUFJO0FBQ3pDLFFBQUUsTUFBTSxLQUFLO0FBQ2IsUUFBRSxNQUFNLEtBQUs7QUFDYixRQUFFLFVBQVUsS0FBSztBQUNqQixRQUFFLFVBQVUsS0FBSztBQUNqQixRQUFFLFlBQVk7QUFDZCxZQUFNLE1BQU0sS0FBSyxZQUFZLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFDL0MsUUFBRSxPQUFPLFlBQVksSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLElBQ25DO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNTyxPQUFPLE9BQWUsT0FBcUI7QUFDaEQsVUFBSSxLQUFLLE9BQVE7QUFDakIsWUFBTSxLQUFLLEtBQUssSUFBSSxRQUFRLEtBQU0sSUFBSTtBQUN0QyxXQUFLLG9CQUFvQjtBQUN6QixXQUFLLGVBQWUsRUFBRTtBQUFBLElBQ3hCO0FBQUEsSUFFTyxlQUFlLElBQWtCO0FBRXRDLFdBQUssZ0JBQWdCLEVBQUU7QUFHdkIsVUFBSSxLQUFLLGFBQWEsR0FBRztBQUN2QixhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixlQUFLLGdCQUFnQixXQUFXLEtBQUs7QUFBQSxRQUN2QyxXQUFXLEtBQUssYUFBYSxPQUFPLEtBQUssZ0JBQWdCO0FBQ3ZELGVBQUssZUFBZSxTQUFTLEtBQUssYUFBYSxHQUFHO0FBQUEsUUFDcEQ7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFdBQVcsU0FBUztBQUMzQixhQUFLLGlCQUFpQjtBQUN0QixjQUFNLGVBQWU7QUFDckIsZUFBTyxLQUFLLGlCQUFpQixjQUFjO0FBQ3pDLGVBQUssaUJBQWlCO0FBQ3RCLGVBQUssY0FBYztBQUFBLFFBQ3JCO0FBQ0EsYUFBSyxpQkFBaUIsS0FBSyxnQkFBZ0IsWUFBWTtBQUN2RDtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssV0FBVyxVQUFXO0FBRy9CLFVBQUksS0FBSyxjQUFjLEdBQUc7QUFDeEIsYUFBSyxjQUFjLEtBQUssSUFBSSxHQUFHLEtBQUssY0FBYyxFQUFFO0FBQUEsTUFDdEQ7QUFDQSxVQUFJLEtBQUssaUJBQWlCLEdBQUc7QUFDM0IsYUFBSyxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsS0FBSyxpQkFBaUIsRUFBRTtBQUMxRCxZQUFJLEtBQUssbUJBQW1CLEtBQUssS0FBSyxpQkFBaUI7QUFDckQsZUFBSyxnQkFDRixVQUFVLEVBQ1YsWUFBWSxjQUFBQSxRQUFPLFVBQVUsUUFBUTtBQUFBLFFBQzFDO0FBQUEsTUFDRjtBQUdBLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLFVBQUUsWUFBWSxLQUFLO0FBQ25CLGNBQU0sT0FBTyxLQUFLLFlBQVksRUFBRSxLQUFLLEVBQUUsR0FBRztBQUMxQyxVQUFFLFVBQVUsWUFBWSxLQUFLLEdBQUcsS0FBSyxJQUFJLEtBQUssSUFBSSxFQUFFLFFBQVEsSUFBSSxHQUFHO0FBQUEsTUFDckU7QUFHQSxZQUFNLHFCQUFxQixLQUFLLGdCQUFnQixJQUFJO0FBQ3BELGlCQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLFVBQUUsYUFBYTtBQUNmLFlBQUksRUFBRSxhQUFhLG9CQUFvQjtBQUNyQyxZQUFFLGFBQWE7QUFDZixlQUFLLFdBQVcsQ0FBQztBQUFBLFFBQ25CO0FBQ0EsY0FBTSxRQUFRLGNBQUFBLFFBQU8sS0FBSyxNQUFNLEVBQUUsWUFBWSxvQkFBb0IsR0FBRyxDQUFDO0FBQ3RFLGNBQU0sS0FBSyxLQUFLLFlBQVksRUFBRSxTQUFTLEVBQUUsT0FBTztBQUNoRCxjQUFNLEtBQUssS0FBSyxZQUFZLEVBQUUsS0FBSyxFQUFFLEdBQUc7QUFDeEMsVUFBRSxPQUFPO0FBQUEsVUFDUCxjQUFBQSxRQUFPLEtBQUssT0FBTyxHQUFHLEdBQUcsR0FBRyxHQUFHLEtBQUs7QUFBQSxVQUNwQyxjQUFBQSxRQUFPLEtBQUssT0FBTyxHQUFHLEdBQUcsR0FBRyxHQUFHLEtBQUs7QUFBQSxRQUN0QztBQUNBLFVBQUUsT0FBTyxXQUFXLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxPQUFRLEVBQUUsU0FBUyxJQUFJO0FBQUEsTUFDdEU7QUFHQSxZQUFNLGVBQWUsS0FBSyxnQkFBZ0I7QUFDMUMsV0FBSyxhQUFhO0FBQ2xCLGFBQU8sS0FBSyxhQUFhLGdCQUFnQixLQUFLLFdBQVcsV0FBVztBQUNsRSxhQUFLLGFBQWE7QUFDbEIsYUFBSyxVQUFVO0FBQUEsTUFDakI7QUFFQSxVQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGNBQU0sU0FBUyxjQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLFlBQVksY0FBYyxHQUFHLENBQUM7QUFDcEUsYUFBSyxpQkFBaUIsTUFBTTtBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLElBRVEsV0FBVyxHQUF1QjtBQUN4QyxRQUFFLFVBQVUsRUFBRTtBQUNkLFFBQUUsVUFBVSxFQUFFO0FBQ2QsVUFBSSxRQUFRLEVBQUUsTUFBTSxFQUFFO0FBQ3RCLFVBQUksUUFBUSxFQUFFLE1BQU0sRUFBRTtBQUV0QixZQUFNLGdCQUNKLFFBQVEsS0FBSyxTQUFTLGFBQWEsUUFBUSxLQUFLLFNBQVM7QUFDM0QsWUFBTSxpQkFBaUIsS0FBSyxPQUFPO0FBQUEsUUFDakMsQ0FBQyxNQUFNLEVBQUUsUUFBUSxTQUFTLEVBQUUsUUFBUTtBQUFBLE1BQ3RDO0FBRUEsVUFBSSxpQkFBaUIsZ0JBQWdCO0FBQ25DLFVBQUUsT0FBTyxDQUFDLEVBQUU7QUFDWixVQUFFLE9BQU8sQ0FBQyxFQUFFO0FBQ1osZ0JBQVEsRUFBRSxNQUFNLEVBQUU7QUFDbEIsZ0JBQVEsRUFBRSxNQUFNLEVBQUU7QUFBQSxNQUNwQjtBQUVBLFVBQ0UsU0FBUyxLQUNULFFBQVEsYUFDUixTQUFTLEtBQ1QsUUFBUSxhQUNSLENBQUMsS0FBSyxPQUFPLEtBQUssQ0FBQyxNQUFNLEVBQUUsUUFBUSxTQUFTLEVBQUUsUUFBUSxLQUFLLEdBQzNEO0FBQ0EsVUFBRSxNQUFNO0FBQ1IsVUFBRSxNQUFNO0FBQUEsTUFDVjtBQUdBLFVBQUksS0FBSyxlQUFlLEdBQUc7QUFDekIsY0FBTSxXQUFXLEtBQUssTUFBTTtBQUFBLFVBQzFCLENBQUMsUUFBUSxJQUFJLFFBQVEsRUFBRSxPQUFPLElBQUksUUFBUSxFQUFFO0FBQUEsUUFDOUM7QUFDQSxZQUFJLFVBQVU7QUFDWixlQUFLLGdCQUFnQixDQUFDO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBa0I7QUFDeEIsVUFBSSxLQUFLLFNBQVMsU0FBUyxHQUFHO0FBQzVCLGNBQU0sT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUNqQyxZQUFJLFNBQVMsYUFBYSxLQUFLLFNBQVMsR0FBRztBQUN6QyxjQUFJLFNBQVMsS0FBSyxXQUFXO0FBQzNCLGlCQUFLLFNBQVMsUUFBUSxZQUFZLEdBQUc7QUFBQSxVQUN2QztBQUNBLGVBQUssWUFBWTtBQUFBLFFBQ25CO0FBQUEsTUFDRjtBQUVBLFdBQUssWUFBWSxLQUFLLE1BQU0sSUFBSSxDQUFDLE9BQU8sRUFBRSxHQUFHLEVBQUUsRUFBRTtBQUNqRCxZQUFNLE9BQU8sS0FBSyxNQUFNLENBQUM7QUFDekIsWUFBTSxJQUFJLFdBQVcsS0FBSyxTQUFTO0FBQ25DLFlBQU0sVUFBVSxLQUFLLE1BQU0sRUFBRTtBQUM3QixZQUFNLFVBQVUsS0FBSyxNQUFNLEVBQUU7QUFHN0IsVUFDRSxVQUFVLEtBQ1YsV0FBVyxhQUNYLFVBQVUsS0FDVixXQUFXLFdBQ1g7QUFDQSxhQUFLLGdCQUFnQiwwQkFBMEI7QUFDL0M7QUFBQSxNQUNGO0FBR0EsWUFBTSxXQUNKLEtBQUssZ0JBQWdCLElBQUksS0FBSyxNQUFNLFNBQVMsS0FBSyxNQUFNLFNBQVM7QUFDbkUsZUFBUyxJQUFJLEdBQUcsSUFBSSxVQUFVLEtBQUs7QUFDakMsWUFBSSxLQUFLLE1BQU0sQ0FBQyxFQUFFLFFBQVEsV0FBVyxLQUFLLE1BQU0sQ0FBQyxFQUFFLFFBQVEsU0FBUztBQUNsRSxlQUFLLGdCQUFnQix5QkFBeUI7QUFDOUM7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFdBQUssTUFBTSxRQUFRLEVBQUUsS0FBSyxTQUFTLEtBQUssUUFBUSxDQUFDO0FBQ2pELFVBQUksS0FBSyxnQkFBZ0IsR0FBRztBQUMxQixhQUFLO0FBQ0wsYUFBSyxVQUFVLEtBQUssRUFBRSxHQUFHLEtBQUssVUFBVSxLQUFLLFVBQVUsU0FBUyxDQUFDLEVBQUUsQ0FBQztBQUFBLE1BQ3RFLE9BQU87QUFDTCxhQUFLLE1BQU0sSUFBSTtBQUFBLE1BQ2pCO0FBR0EsWUFBTSxXQUFXLEtBQUssT0FBTztBQUFBLFFBQzNCLENBQUMsTUFBTSxFQUFFLFFBQVEsV0FBVyxFQUFFLFFBQVE7QUFBQSxNQUN4QztBQUNBLFVBQUksYUFBYSxJQUFJO0FBQ25CLGNBQU0sUUFBUSxLQUFLLE9BQU8sUUFBUTtBQUNsQyxhQUFLLGlCQUFpQixPQUFPLFFBQVE7QUFDckMsWUFBSSxLQUFLLFdBQVcsVUFBVztBQUFBLE1BQ2pDO0FBR0EsVUFBSSxLQUFLLGVBQWUsR0FBRztBQUN6QixjQUFNLFlBQVksS0FBSyxRQUFRO0FBQUEsVUFDN0IsQ0FBQyxNQUFNLEVBQUUsUUFBUSxXQUFXLEVBQUUsUUFBUTtBQUFBLFFBQ3hDO0FBQ0EsWUFBSSxXQUFXO0FBQ2IsZUFBSyxnQkFBZ0IsU0FBUztBQUFBLFFBQ2hDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUFpQixPQUFvQixPQUFxQjtBQUNoRSxZQUFNLE1BQU0sS0FBSyxZQUFZLE1BQU0sS0FBSyxNQUFNLEdBQUc7QUFFakQsVUFBSSxNQUFNLFdBQVc7QUFDbkIsYUFBSztBQUNMLFlBQUksS0FBSyxTQUFTLEtBQUssV0FBWSxNQUFLLGFBQWEsS0FBSztBQUMxRCxhQUFLO0FBQ0wsY0FBTSxTQUFTLE9BQU8sS0FBSyxTQUFTLEtBQUs7QUFDekMsYUFBSyxTQUFTO0FBQ2QsWUFBSSxLQUFLLFFBQVEsS0FBSyxXQUFXO0FBQy9CLGVBQUssWUFBWSxLQUFLO0FBQ3RCLGVBQUssV0FBVyxjQUFjLEtBQUssU0FBUztBQUFBLFFBQzlDO0FBQ0EsYUFBSyxpQkFBaUI7QUFFdEIsYUFBSyxTQUFTLGlCQUFpQixLQUFLLE1BQU07QUFDMUMsYUFBSyxzQkFBc0IsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLE1BQU0sRUFBRTtBQUdyRCxhQUFLLFFBQVEsbUJBQW1CLEtBQUssZUFBZTtBQUNwRCxjQUFNLGlCQUFpQixLQUFLLFVBQVUsSUFBSSxJQUFJLEtBQUssVUFBVSxJQUFJLElBQUk7QUFDckUsYUFBSyxrQkFBa0IsY0FBYztBQUdyQyxhQUFLLGlCQUFpQjtBQUFBLFVBQ3BCLEtBQUs7QUFBQSxVQUNMLEtBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQ0EsYUFBSyxzQkFBc0IsS0FBSyxjQUFjO0FBQzlDLGFBQUssV0FBVztBQUFBLE1BQ2xCLE9BQU87QUFFTCxhQUFLLFNBQVM7QUFDZCxhQUFLLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxRQUFRLENBQUM7QUFDdkMsYUFBSyxTQUFTLFFBQVEsYUFBYSxHQUFHO0FBQ3RDLGFBQUssZUFBZTtBQUNwQixhQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUssSUFBSztBQUdsQyxjQUFNLFVBQVUsUUFBUSxJQUFJO0FBQzVCLGFBQUssT0FBTyxPQUFPLE9BQU8sQ0FBQztBQUUzQixhQUFLLGtCQUFrQixJQUFJLEdBQUcsSUFBSSxHQUFHLFNBQVMsU0FBUztBQUN2RCxhQUFLLFVBQVUsZUFBZSxLQUFLLGVBQWUsSUFBSSxJQUFJLFVBQVUsQ0FBRztBQUN2RSxhQUFLLFdBQVc7QUFFaEIsWUFBSSxLQUFLLFNBQVMsR0FBRztBQUNuQixlQUFLO0FBQUEsWUFDSCwwQkFBMEIsS0FBSyxlQUFlLE1BQU07QUFBQSxVQUN0RDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLFFBQTRCO0FBQ2xELFlBQU0sTUFBTSxLQUFLLFlBQVksT0FBTyxLQUFLLE9BQU8sR0FBRztBQUNuRCxXQUFLLFNBQVMsUUFBUSxjQUFjLElBQUk7QUFDeEMsV0FBSyxlQUFlO0FBQ3BCLFdBQUssY0FBYztBQUNuQixXQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUssSUFBSztBQUNsQyxXQUFLLGVBQWUsTUFBTTtBQUUxQixVQUFJLEtBQUssTUFBTSxTQUFTLGVBQWU7QUFDckMsYUFBSyxNQUFNLElBQUk7QUFDZixhQUFLLFVBQVUsSUFBSTtBQUNuQixhQUFLLGtCQUFrQixJQUFJLEdBQUcsSUFBSSxHQUFHLGNBQWMsU0FBUztBQUM1RCxhQUFLLFVBQVUsc0RBQXNELFVBQVUsR0FBRztBQUFBLE1BQ3BGLE9BQU87QUFDTCxhQUFLLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxRQUFRLENBQUM7QUFDdkMsYUFBSyxrQkFBa0IsSUFBSSxHQUFHLElBQUksR0FBRyxhQUFhLFNBQVM7QUFDM0QsYUFBSyxXQUFXO0FBQ2hCLFlBQUksS0FBSyxTQUFTLEdBQUc7QUFDbkIsZUFBSyxnQkFBZ0Isa0NBQWtDO0FBQUEsUUFDekQ7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFdBQUssaUJBQWlCO0FBQ3RCLFVBQUksS0FBSyxpQkFBaUI7QUFDeEIsYUFBSyxnQkFDRixRQUFRLFFBQVEsRUFDaEIsWUFBWSxjQUFBQSxRQUFPLFVBQVUsSUFBSTtBQUFBLE1BQ3RDO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLFFBQXNCO0FBQzVDLFdBQUssU0FBUztBQUNkLFdBQUssaUJBQWlCO0FBQ3RCLHNCQUFnQixLQUFLO0FBQ3JCLFdBQUssU0FBUyxRQUFRLGdCQUFnQixJQUFJO0FBQzFDLFVBQUksS0FBSyxRQUFRLEtBQUssV0FBVztBQUMvQixhQUFLLFlBQVksS0FBSztBQUFBLE1BQ3hCO0FBQ0EsV0FBSyxXQUFXLGNBQWMsS0FBSyxTQUFTO0FBQzVDLFdBQUssV0FBVztBQUNoQixXQUFLLHNCQUFzQjtBQUFBLElBQzdCO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNUSxpQkFBaUIsUUFBc0I7QUFDN0MsVUFBSSxLQUFLLE1BQU0sV0FBVyxFQUFHO0FBRTdCLFVBQUksQ0FBQyxLQUFLLGlCQUFpQjtBQUN6QixhQUFLLGtCQUFrQixLQUFLLElBQ3pCLE1BQU0sR0FBRyxHQUFHLFlBQVksRUFDeEIsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBQUEsTUFDaEI7QUFFQSxZQUFNLGFBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFNBQVMsQ0FBQztBQUNwRCxhQUFPLEtBQUssaUJBQWlCLFNBQVMsWUFBWTtBQUNoRCxjQUFNLE1BQU0sS0FBSyxJQUNkLE1BQU0sR0FBRyxHQUFHLFlBQVksRUFDeEIsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBQ2QsYUFBSyxpQkFBaUIsS0FBSyxHQUFHO0FBQUEsTUFDaEM7QUFDQSxhQUFPLEtBQUssaUJBQWlCLFNBQVMsWUFBWTtBQUNoRCxhQUFLLGlCQUFpQixJQUFJLEdBQUcsUUFBUTtBQUFBLE1BQ3ZDO0FBRUEsWUFBTSxFQUFFLFNBQVMsSUFBSSxLQUFLO0FBQzFCLFlBQU0sWUFBYSxXQUFXLE9BQVE7QUFDdEMsWUFBTSxlQUFlLFdBQVc7QUFFaEMsWUFBTSxhQUNKLEtBQUssY0FBYyxLQUFLLEtBQUssTUFBTSxLQUFLLGNBQWMsRUFBRSxJQUFJLE1BQU0sSUFDOUQsT0FDQTtBQUdOLFlBQU0sVUFBVSxLQUFLLFlBQVksS0FBSyxNQUFNLENBQUMsRUFBRSxLQUFLLEtBQUssTUFBTSxDQUFDLEVBQUUsR0FBRztBQUNyRSxZQUFNLGVBQWUsS0FBSyxVQUFVLENBQUMsS0FBSyxLQUFLLE1BQU0sQ0FBQztBQUN0RCxZQUFNLFdBQVcsS0FBSyxZQUFZLGFBQWEsS0FBSyxhQUFhLEdBQUc7QUFDcEUsV0FBSyxnQkFDRjtBQUFBLFFBQ0MsY0FBQUEsUUFBTyxLQUFLLE9BQU8sU0FBUyxHQUFHLFFBQVEsR0FBRyxNQUFNO0FBQUEsUUFDaEQsY0FBQUEsUUFBTyxLQUFLLE9BQU8sU0FBUyxHQUFHLFFBQVEsR0FBRyxNQUFNO0FBQUEsTUFDbEQsRUFDQyxTQUFTLFNBQVMsRUFDbEIsWUFBWSxXQUFXLEtBQUssU0FBUyxFQUFFLEtBQUssRUFDNUMsU0FBUyxVQUFVO0FBR3RCLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxNQUFNLFFBQVEsS0FBSztBQUMxQyxjQUFNLFNBQVMsS0FBSyxpQkFBaUIsSUFBSSxDQUFDO0FBQzFDLGNBQU0sTUFBTSxLQUFLLFlBQVksS0FBSyxNQUFNLENBQUMsRUFBRSxLQUFLLEtBQUssTUFBTSxDQUFDLEVBQUUsR0FBRztBQUNqRSxjQUFNLFdBQVcsS0FBSyxVQUFVLENBQUMsS0FBSyxLQUFLLE1BQU0sQ0FBQztBQUNsRCxjQUFNLE9BQU8sS0FBSyxZQUFZLFNBQVMsS0FBSyxTQUFTLEdBQUc7QUFDeEQsY0FBTSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxPQUFPLEtBQUssR0FBRyxJQUFJLEdBQUcsTUFBTTtBQUNsRCxjQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLE9BQU8sS0FBSyxHQUFHLElBQUksR0FBRyxNQUFNO0FBRWxELGNBQU0sUUFBUSxLQUFLLE1BQU0sSUFBSSxDQUFDO0FBQzlCLGNBQU0sUUFBUSxLQUFLO0FBQUEsVUFDakIsTUFBTSxNQUFNLEtBQUssTUFBTSxDQUFDLEVBQUU7QUFBQSxVQUMxQixNQUFNLE1BQU0sS0FBSyxNQUFNLENBQUMsRUFBRTtBQUFBLFFBQzVCO0FBQ0EsY0FBTSxRQUFRLElBQUksS0FBSyxJQUFJLE1BQU8sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sTUFBTSxJQUFLLElBQUk7QUFDNUUsY0FBTSxVQUFVLGVBQWU7QUFDL0IsZUFDRyxZQUFZLEdBQUcsQ0FBQyxFQUNoQixlQUFlLFNBQVMsT0FBTyxFQUMvQixZQUFZLEtBQUssRUFDakIsU0FBUyxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksSUFBSSxDQUFDLEVBQ25DLFNBQVMsVUFBVTtBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBTVEsc0JBQXNCLEdBQVcsR0FBVyxZQUEwQjtBQUU1RSxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLFFBQVMsS0FBSyxLQUFLLElBQUksSUFBSyxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ3ZELGNBQU0sUUFBUSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ25DLGNBQU0sT0FBTyxLQUFLLElBQ2YsTUFBTSxHQUFHLEdBQUcsZUFBZSxFQUMzQixTQUFTLEVBQUUsRUFDWCxTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUksSUFBSTtBQUN2QyxhQUFLLGFBQWEsS0FBSztBQUFBLFVBQ3JCLEtBQUs7QUFBQSxVQUNMLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSTtBQUFBLFVBQ3RCLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxRQUFRO0FBQUEsVUFDOUIsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDNUIsTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsU0FBUztBQUFBLFFBQ1gsQ0FBQztBQUFBLE1BQ0g7QUFHQSxZQUFNLFVBQVUsQ0FBQyxLQUFLLFVBQUssUUFBSyxRQUFLLEtBQUssUUFBRztBQUM3QyxZQUFNLFNBQVMsQ0FBQyxXQUFXLFdBQVcsV0FBVyxXQUFXLFNBQVM7QUFDckUsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxRQUFTLEtBQUssS0FBSyxJQUFJLElBQUssSUFBSTtBQUN0QyxjQUFNLFFBQVEsS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUNuQyxjQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssR0FBRyxHQUFHLFFBQVEsSUFBSSxRQUFRLE1BQU0sR0FBRztBQUFBLFVBQ3ZDLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU8sT0FBTyxJQUFJLE9BQU8sTUFBTTtBQUFBLFVBQy9CLFFBQVE7QUFBQSxVQUNSLGlCQUFpQjtBQUFBLFFBQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFDZCxhQUFLLGFBQWEsS0FBSztBQUFBLFVBQ3JCLEtBQUs7QUFBQSxVQUNMLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSTtBQUFBLFVBQ3RCLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxRQUFRO0FBQUEsVUFDOUIsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDNUIsTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsU0FBUztBQUFBLFFBQ1gsQ0FBQztBQUFBLE1BQ0g7QUFFQSxXQUFLLGtCQUFrQixHQUFHLElBQUksSUFBSSxZQUFZLFNBQVM7QUFBQSxJQUN6RDtBQUFBLElBRVEsa0JBQ04sR0FDQSxHQUNBLE9BQ0EsT0FDTTtBQUNOLFlBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsT0FBTztBQUFBLFFBQ2pCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBQ2QsV0FBSyxhQUFhLEtBQUs7QUFBQSxRQUNyQixLQUFLO0FBQUEsUUFDTCxJQUFJO0FBQUEsUUFDSixJQUFJO0FBQUEsUUFDSixJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsTUFDWCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQWdCLElBQWtCO0FBQ3hDLGVBQVMsSUFBSSxLQUFLLGFBQWEsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ3RELGNBQU0sSUFBSSxLQUFLLGFBQWEsQ0FBQztBQUM3QixVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsUUFBUSxHQUFHO0FBQ2YsWUFBRSxJQUFJLFFBQVE7QUFDZCxlQUFLLGFBQWEsT0FBTyxHQUFHLENBQUM7QUFDN0I7QUFBQSxRQUNGO0FBQ0EsVUFBRSxNQUFNLEVBQUUsVUFBVTtBQUNwQixVQUFFLElBQUksS0FBSyxFQUFFLEtBQUs7QUFDbEIsVUFBRSxJQUFJLEtBQUssRUFBRSxLQUFLO0FBQ2xCLFlBQUksT0FBTyxFQUFFLElBQUksYUFBYSxVQUFVO0FBQ3RDLFlBQUUsSUFBSSxZQUFZLEVBQUUsS0FBSztBQUFBLFFBQzNCO0FBQ0EsVUFBRSxJQUFJLFFBQVEsY0FBQUEsUUFBTyxLQUFLLE1BQU0sRUFBRSxPQUFPLEVBQUUsU0FBUyxHQUFHLENBQUM7QUFBQSxNQUMxRDtBQUFBLElBQ0Y7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1RLGFBQW1CO0FBQ3pCLFdBQUssTUFBTSxVQUFVLEdBQUcsV0FBVyxDQUFDLFVBQXlCO0FBQzNELGNBQU0sT0FBTyxNQUFNO0FBQ25CLFlBQ0UsU0FBUyxhQUNULFNBQVMsZUFDVCxTQUFTLGVBQ1QsU0FBUyxnQkFDVCxTQUFTLFNBQ1Q7QUFDQSxnQkFBTSxlQUFlO0FBQUEsUUFDdkI7QUFFQSxZQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGNBQUksU0FBUyxXQUFXLFNBQVMsU0FBUztBQUN4QyxpQkFBSyxVQUFVO0FBQUEsVUFDakI7QUFDQTtBQUFBLFFBQ0Y7QUFFQSxZQUFJLFNBQVMsYUFBYSxTQUFTLE9BQVEsTUFBSyxlQUFlLElBQUk7QUFBQSxpQkFDMUQsU0FBUyxlQUFlLFNBQVMsT0FBUSxNQUFLLGVBQWUsTUFBTTtBQUFBLGlCQUNuRSxTQUFTLGVBQWUsU0FBUyxPQUFRLE1BQUssZUFBZSxNQUFNO0FBQUEsaUJBQ25FLFNBQVMsZ0JBQWdCLFNBQVMsT0FBUSxNQUFLLGVBQWUsT0FBTztBQUFBLGlCQUNyRSxTQUFTLFFBQVE7QUFDeEIsZ0JBQU0sV0FBVyxLQUFLLFNBQVMsV0FBVztBQUMxQyxlQUFLLFdBQVcsU0FBUyxRQUFRO0FBQ2pDLGVBQUssa0JBQWtCO0FBQUEsUUFDekI7QUFBQSxNQUNGLENBQUM7QUFHRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsTUFBNEI7QUFDeEQsYUFBSyxTQUFTLGtCQUFrQjtBQUNoQyxZQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGVBQUssYUFBYSxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsRUFBRSxFQUFFO0FBQUEsUUFDckM7QUFBQSxNQUNGLENBQUM7QUFDRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsTUFBNEI7QUFDeEQsWUFBSSxDQUFDLEtBQUssY0FBYyxDQUFDLEVBQUUsVUFBVSxLQUFLLFdBQVcsVUFBVztBQUNoRSxjQUFNLEtBQUssRUFBRSxJQUFJLEtBQUssV0FBVztBQUNqQyxjQUFNLEtBQUssRUFBRSxJQUFJLEtBQUssV0FBVztBQUNqQyxZQUFJLEtBQUssTUFBTSxJQUFJLEVBQUUsS0FBSyxJQUFJO0FBQzVCLGNBQUksS0FBSyxJQUFJLEVBQUUsSUFBSSxLQUFLLElBQUksRUFBRSxHQUFHO0FBQy9CLGlCQUFLLGVBQWUsS0FBSyxJQUFJLFVBQVUsTUFBTTtBQUFBLFVBQy9DLE9BQU87QUFDTCxpQkFBSyxlQUFlLEtBQUssSUFBSSxTQUFTLElBQUk7QUFBQSxVQUM1QztBQUNBLGVBQUssYUFBYSxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsRUFBRSxFQUFFO0FBQUEsUUFDckM7QUFBQSxNQUNGLENBQUM7QUFDRCxXQUFLLE1BQU0sR0FBRyxhQUFhLE1BQU07QUFDL0IsYUFBSyxhQUFhO0FBQUEsTUFDcEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLGVBQWUsS0FBc0I7QUFDMUMsWUFBTSxjQUNKLEtBQUssU0FBUyxTQUFTLElBQ25CLEtBQUssU0FBUyxLQUFLLFNBQVMsU0FBUyxDQUFDLElBQ3RDLEtBQUs7QUFDWCxVQUFJLFFBQVEsZUFBZSxRQUFRLGFBQWEsV0FBVyxFQUFHO0FBQzlELFVBQUksS0FBSyxTQUFTLFNBQVMsR0FBRztBQUM1QixhQUFLLFNBQVMsS0FBSyxHQUFHO0FBQUEsTUFDeEI7QUFBQSxJQUNGO0FBQUEsSUFFUSxzQkFBNEI7QUFDbEMsVUFBSSxPQUFPLGNBQWMsZUFBZSxDQUFDLFVBQVUsWUFBYTtBQUNoRSxZQUFNLE9BQU8sVUFBVSxZQUFZO0FBQ25DLGlCQUFXLE9BQU8sTUFBTTtBQUN0QixZQUFJLENBQUMsSUFBSztBQUNWLFlBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsY0FBSSxJQUFJLFFBQVEsQ0FBQyxHQUFHLFdBQVcsSUFBSSxRQUFRLENBQUMsR0FBRyxTQUFTO0FBQ3RELGlCQUFLLFVBQVU7QUFBQSxVQUNqQjtBQUNBO0FBQUEsUUFDRjtBQUNBLFlBQUksTUFBd0I7QUFDNUIsWUFBSSxJQUFJLFFBQVEsRUFBRSxHQUFHLFlBQVksSUFBSSxLQUFLLENBQUMsS0FBSyxLQUFLLEtBQU0sT0FBTTtBQUFBLGlCQUN4RCxJQUFJLFFBQVEsRUFBRSxHQUFHLFlBQVksSUFBSSxLQUFLLENBQUMsS0FBSyxLQUFLLElBQUssT0FBTTtBQUFBLGlCQUM1RCxJQUFJLFFBQVEsRUFBRSxHQUFHLFlBQVksSUFBSSxLQUFLLENBQUMsS0FBSyxLQUFLLEtBQU0sT0FBTTtBQUFBLGlCQUM3RCxJQUFJLFFBQVEsRUFBRSxHQUFHLFlBQVksSUFBSSxLQUFLLENBQUMsS0FBSyxLQUFLLElBQUssT0FBTTtBQUVyRSxZQUFJLE9BQU8sUUFBUSxLQUFLLGdCQUFnQjtBQUN0QyxlQUFLLGVBQWUsR0FBRztBQUFBLFFBQ3pCO0FBQ0EsYUFBSyxpQkFBaUI7QUFDdEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBTVEsU0FBUyxVQUFxQztBQUNwRCxVQUFJLENBQUMsS0FBSyxTQUFTLENBQUMsS0FBSyxNQUFNLFNBQVMsRUFBRztBQUMzQyxXQUFLLFNBQVMsS0FBSyxjQUFjLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFFaEUsVUFBSSxLQUFLLFFBQVE7QUFDZixhQUFLLGNBQWMsS0FBSyxRQUFRLEtBQUssT0FBTyxPQUFPLEtBQUssT0FBTyxNQUFNO0FBQUEsTUFDdkU7QUFDQSxXQUFLLHdCQUF3QjtBQUM3QixXQUFLLFVBQVU7QUFHZixZQUFNLFlBQVksS0FBSyxPQUFPLFdBQVc7QUFDekMsWUFBTSxZQUFZLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxLQUFLLE9BQU8sV0FBVyxJQUFJLENBQUM7QUFDdEUsaUJBQVcsS0FBSyxLQUFLLFFBQVE7QUFDM0IsY0FBTSxNQUFNLEtBQUssWUFBWSxFQUFFLEtBQUssRUFBRSxHQUFHO0FBQ3pDLFVBQUUsVUFBVSxZQUFZLElBQUksR0FBRyxJQUFJLENBQUM7QUFDcEMsVUFBRSxNQUFNLGVBQWUsV0FBVyxTQUFTO0FBQzNDLFVBQUUsS0FBSyxZQUFZLEdBQUcsU0FBUyxJQUFJO0FBQUEsTUFDckM7QUFHQSxZQUFNLFVBQVUsS0FBSyxPQUFPLFdBQVc7QUFDdkMsaUJBQVcsS0FBSyxLQUFLLFNBQVM7QUFDNUIsY0FBTSxNQUFNLEtBQUssWUFBWSxFQUFFLEtBQUssRUFBRSxHQUFHO0FBQ3pDLFVBQUUsT0FBTyxZQUFZLElBQUksR0FBRyxJQUFJLENBQUMsRUFBRSxlQUFlLFNBQVMsT0FBTztBQUFBLE1BQ3BFO0FBRUEsV0FBSyxpQkFBaUIsQ0FBQztBQUV2QixVQUFJLEtBQUssV0FBVyxTQUFTO0FBQzNCLGFBQUssbUJBQW1CO0FBQUEsTUFDMUIsV0FBVyxLQUFLLFdBQVcsWUFBWTtBQUNyQyxhQUFLLHNCQUFzQjtBQUFBLE1BQzdCO0FBQUEsSUFDRjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBTVEsbUJBQXNDO0FBQzVDLFlBQU0sT0FBTyxLQUFLLE1BQU0sQ0FBQyxLQUFLLEVBQUUsS0FBSyxZQUFZLEtBQUssV0FBVztBQUNqRSxhQUFPO0FBQUEsUUFDTCxRQUFRLEtBQUs7QUFBQSxRQUNiLE9BQU8sS0FBSztBQUFBLFFBQ1osV0FBVyxLQUFLO0FBQUEsUUFDaEIsT0FBTyxLQUFLO0FBQUEsUUFDWixRQUFRLEtBQUs7QUFBQSxRQUNiLFlBQVksS0FBSztBQUFBLFFBQ2pCLGlCQUFpQixLQUFLO0FBQUEsUUFDdEIsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUssU0FBUyxRQUFRO0FBQUEsUUFDN0IsaUJBQWlCLEtBQUssZ0JBQWdCLFVBQVU7QUFBQSxRQUNoRCxlQUFlLEtBQUssZ0JBQWdCLFVBQVU7QUFBQSxRQUM5QyxZQUFZLEtBQUssZ0JBQWdCLE9BQU87QUFBQSxRQUN4QyxRQUFRO0FBQUEsVUFDTixLQUFLLEtBQUs7QUFBQSxVQUNWLEtBQUssS0FBSztBQUFBLFVBQ1YsR0FBRyxLQUFLLE1BQU07QUFBQSxVQUNkLEdBQUcsYUFBYSxLQUFLO0FBQUEsVUFDckIsUUFBUSxLQUFLLE1BQU07QUFBQSxVQUNuQixXQUFXLEtBQUs7QUFBQSxRQUNsQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxRQUFRO0FBQ2QsYUFBTyxPQUFPO0FBQUEsUUFDWixJQUFJLFFBQTJCO0FBQzdCLGlCQUFPLE1BQU0saUJBQWlCO0FBQUEsUUFDaEM7QUFBQSxRQUNBLElBQUksU0FBdUI7QUFDekIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxLQUFLLENBQUM7QUFDckQsZ0JBQU0sU0FBUyxVQUFVO0FBQ3pCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixrQkFBTSxlQUFlLE1BQU07QUFBQSxVQUM3QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQWM7QUFDWixnQkFBTSxTQUFTO0FBQUEsUUFDakI7QUFBQSxRQUNBLFNBQWU7QUFDYixnQkFBTSxTQUFTO0FBQUEsUUFDakI7QUFBQSxRQUNBLFlBQWtCO0FBQ2hCLGdCQUFNLFVBQVU7QUFBQSxRQUNsQjtBQUFBLFFBQ0EsYUFBYSxLQUFzQjtBQUNqQyxnQkFBTSxlQUFlLEdBQUc7QUFBQSxRQUMxQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FELzREQSxXQUFTLCtCQUErQixNQUF5QjtBQUMvRCxVQUFNLFdBQVcsS0FBSztBQUt0QixVQUFNLFFBQVEsVUFBVTtBQUN4QixVQUFNLFlBQVksT0FBTyxVQUFVLHFCQUFxQjtBQUN4RCxVQUFNLFdBQVcsT0FBTyxVQUFVLG9CQUFvQjtBQUN0RCxRQUFJLENBQUMsYUFBYSxDQUFDLFlBQVksU0FBUyxpQkFBa0I7QUFDMUQsYUFBUyxtQkFBbUI7QUFDNUIsVUFBTSxVQUFVLFNBQVM7QUFDekIsYUFBUyxNQUFNLFNBQVUsS0FBYyxJQUFTLElBQWE7QUFDM0QsY0FBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLEVBQUU7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsR0FBRyxRQUFRO0FBQ3pCLFlBQU0sV0FDSixDQUFDLEdBQUcsYUFDSixPQUFPLFVBQVUsZUFBQUMsUUFBTyxTQUFTLFNBQVMsVUFDMUMsT0FBTyxVQUFVLGVBQUFBLFFBQU8sU0FBUyxTQUFTLFVBQzFDLEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTztBQUNYLGdCQUFVLGVBQWUsWUFBWSxDQUFDO0FBQ3RDLFVBQUksVUFBVTtBQUNaLGNBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsT0FBc0I7QUFDbkMsUUFBSSxTQUFTLE9BQU8sTUFBTTtBQUN4QixVQUFJO0FBQ0YsY0FBTSxRQUFRLEtBQUs7QUFBQSxVQUNqQixRQUFRLElBQUk7QUFBQSxZQUNWLFNBQVMsTUFBTSxLQUFLLGdCQUFnQjtBQUFBLFlBQ3BDLFNBQVMsTUFBTSxLQUFLLGtCQUFrQjtBQUFBLFlBQ3RDLFNBQVMsTUFBTTtBQUFBLFVBQ2pCLENBQUM7QUFBQSxVQUNELElBQUksUUFBUSxDQUFDLFlBQVksV0FBVyxTQUFTLElBQUksQ0FBQztBQUFBLFFBQ3BELENBQUM7QUFBQSxNQUNILFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVLENBQUMsU0FBc0I7QUFDL0IseUNBQStCLElBQUk7QUFDbkMsZ0JBQU0sU0FBUyxLQUFLO0FBQ3BCLGNBQUksUUFBUTtBQUNWLG1CQUFPLE1BQU0sY0FBYztBQUMzQixtQkFBTztBQUFBLGNBQ0w7QUFBQSxjQUNBLENBQUMsT0FBTztBQUNOLG1CQUFHLGVBQWU7QUFBQSxjQUNwQjtBQUFBLGNBQ0E7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPLENBQUMsU0FBUztBQUFBLElBQ25CO0FBRUEsUUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUFBLEVBQ3hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgImEiLCAiYiIsICJhbnMiLCAicHJvbXB0IiwgImRpc3RyYWN0b3JzIiwgInBvb2wiLCAicHJvYiIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
