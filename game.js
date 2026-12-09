/**
 * Magma Archimedes — Core Engine, Player, Archimedes Screw Pumps & UI Controller
 * Pure vanilla JavaScript (ES6+) designed to run locally without external frameworks.
 * Structured to scale cleanly across 8 volcanic physics chambers.
 */

(function (global) {
  'use strict';

  /**
   * Central configuration for the engine, responsive canvas, and volcanic environment.
   */
  const GAME_CONFIG = Object.freeze({
    title: 'Magma Archimedes',
    logicalWidth: 1280,
    logicalHeight: 720,
    totalLevels: 8,
    maxDeltaTime: 0.05, // Clamp dt (seconds) to avoid physics spikes on tab switch
    maxDevicePixelRatio: 2,
    emberCount: 54,
    ashCount: 28,
    storageKey: 'magma_archimedes_save_v1',
    palette: {
      skyTop: '#0b0708',
      skyBottom: '#22100d',
      basaltDark: '#130d0e',
      basaltMid: '#1f1515',
      basaltEdge: '#352220',
      magmaGlow: '#ff5e1a',
      magmaSurface: '#ff9e2c',
      magmaCore: '#ffe082',
      magmaDeep: '#9e1c14',
      gridLine: 'rgba(255, 168, 92, 0.14)',
      textPrimary: '#f7efe8',
      textSecondary: '#c7b2a6',
      accentGold: '#ffd166'
    }
  });

  /**
   * Reusable 8-level chamber manifest.
   * Each level defines volcanic parameters plus reusable platform, ladder, collision, and pump layouts.
   */
  const LEVEL_MANIFEST = Object.freeze([
    {
      id: 1,
      name: 'Basalt Threshold',
      subtitle: 'Introduction to Magma Displacement',
      magmaDensity: 2.6,
      magmaBaseHeight: 0.78,
      ambientTempC: 940,
      tint: '#ff6d24',
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 540 },
        spawn: { x: 250, y: 540 },
        platforms: [
          { x: 136, y: 540, w: 1008, h: 40, oneWay: false },
          { x: 420, y: 472, w: 110, h: 68, oneWay: false },
          { x: 560, y: 396, w: 260, h: 20, oneWay: true }
        ],
        ladders: [
          { x: 580, y: 396, w: 42, h: 144 }
        ],
        pumps: [
          { id: 'p1-main', label: 'Intake Screw A', x: 870, y: 540, angleDeg: -36, length: 185, initialActive: false, speedTier: 2 }
        ]
      }
    },
    {
      id: 2,
      name: 'Obsidian Locks',
      subtitle: 'Counterweight & Equilibrium',
      magmaDensity: 2.75,
      magmaBaseHeight: 0.77,
      ambientTempC: 985,
      tint: '#ff7a29',
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 534 },
        spawn: { x: 640, y: 534 },
        platforms: [
          { x: 136, y: 534, w: 1008, h: 42, oneWay: false },
          { x: 210, y: 410, w: 270, h: 20, oneWay: true },
          { x: 800, y: 410, w: 270, h: 20, oneWay: true },
          { x: 575, y: 472, w: 130, h: 62, oneWay: false }
        ],
        ladders: [
          { x: 420, y: 410, w: 42, h: 124 },
          { x: 820, y: 410, w: 42, h: 124 }
        ],
        pumps: [
          { id: 'p2-west', label: 'West Lock Screw', x: 285, y: 410, angleDeg: -34, length: 175, initialActive: false, speedTier: 2 },
          { id: 'p2-east', label: 'East Lock Screw', x: 985, y: 534, angleDeg: -144, length: 175, initialActive: false, speedTier: 2 }
        ]
      }
    },
    {
      id: 3,
      name: 'Pumice Caldera',
      subtitle: 'Low-Density Buoyancy Channels',
      magmaDensity: 2.5,
      magmaBaseHeight: 0.76,
      ambientTempC: 1020,
      tint: '#ff8a33',
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 530 },
        spawn: { x: 240, y: 530 },
        platforms: [
          { x: 136, y: 530, w: 1008, h: 42, oneWay: false },
          { x: 430, y: 390, w: 420, h: 22, oneWay: true },
          { x: 350, y: 465, w: 72, h: 65, oneWay: false },
          { x: 860, y: 465, w: 72, h: 65, oneWay: false }
        ],
        ladders: [
          { x: 618, y: 390, w: 44, h: 140 }
        ],
        pumps: [
          { id: 'p3-left', label: 'Caldera West', x: 240, y: 530, angleDeg: -38, length: 185, initialActive: true, speedTier: 1 },
          { id: 'p3-top', label: 'Crest Siphon', x: 750, y: 390, angleDeg: -32, length: 170, initialActive: false, speedTier: 2 }
        ]
      }
    },
    {
      id: 4,
      name: 'Sulfur Sluice',
      subtitle: 'Thermal Uplift & Pressure Gates',
      magmaDensity: 2.9,
      magmaBaseHeight: 0.77,
      ambientTempC: 1080,
      tint: '#ff9d2e',
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 534 },
        spawn: { x: 230, y: 416 },
        platforms: [
          { x: 136, y: 534, w: 1008, h: 42, oneWay: false },
          { x: 165, y: 416, w: 300, h: 20, oneWay: true },
          { x: 495, y: 332, w: 290, h: 20, oneWay: true },
          { x: 825, y: 432, w: 280, h: 20, oneWay: true },
          { x: 560, y: 472, w: 160, h: 62, oneWay: false }
        ],
        ladders: [
          { x: 405, y: 416, w: 42, h: 118 },
          { x: 525, y: 332, w: 42, h: 202 }
        ],
        pumps: [
          { id: 'p4-sluice-a', label: 'Sulfur Lift A', x: 690, y: 332, angleDeg: -35, length: 170, initialActive: false, speedTier: 2 },
          { id: 'p4-sluice-b', label: 'Sluice Drain B', x: 960, y: 534, angleDeg: -145, length: 185, initialActive: false, speedTier: 2 }
        ]
      }
    },
    {
      id: 5,
      name: 'Andesite Vault',
      subtitle: 'Submerged Lever Mechanics',
      magmaDensity: 3.05,
      magmaBaseHeight: 0.76,
      ambientTempC: 1125,
      tint: '#ff5722',
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 530 },
        spawn: { x: 640, y: 530 },
        platforms: [
          { x: 136, y: 530, w: 1008, h: 42, oneWay: false },
          { x: 170, y: 378, w: 245, h: 20, oneWay: true },
          { x: 865, y: 378, w: 245, h: 20, oneWay: true },
          { x: 455, y: 296, w: 370, h: 20, oneWay: true },
          { x: 350, y: 465, w: 80, h: 65, oneWay: false },
          { x: 850, y: 465, w: 80, h: 65, oneWay: false }
        ],
        ladders: [
          { x: 255, y: 378, w: 42, h: 152 },
          { x: 475, y: 296, w: 42, h: 234 },
          { x: 975, y: 378, w: 42, h: 152 }
        ],
        pumps: [
          { id: 'p5-vault-w', label: 'Vault Screw W', x: 215, y: 530, angleDeg: -35, length: 175, initialActive: false, speedTier: 2 },
          { id: 'p5-vault-c', label: 'Crown Screw', x: 675, y: 296, angleDeg: -33, length: 165, initialActive: false, speedTier: 3 },
          { id: 'p5-vault-e', label: 'Vault Screw E', x: 1030, y: 530, angleDeg: -145, length: 175, initialActive: false, speedTier: 2 }
        ]
      }
    },
    {
      id: 6,
      name: 'Pyroclast Conduit',
      subtitle: 'Multi-Chamber Fluid Transfer',
      magmaDensity: 3.15,
      magmaBaseHeight: 0.76,
      ambientTempC: 1170,
      tint: '#f4511e',
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 530 },
        spawn: { x: 220, y: 530 },
        platforms: [
          { x: 136, y: 530, w: 1008, h: 42, oneWay: false },
          { x: 185, y: 432, w: 230, h: 20, oneWay: true },
          { x: 485, y: 364, w: 250, h: 20, oneWay: true },
          { x: 805, y: 296, w: 270, h: 20, oneWay: true },
          { x: 640, y: 472, w: 96, h: 58, oneWay: false }
        ],
        ladders: [
          { x: 350, y: 432, w: 42, h: 98 },
          { x: 515, y: 364, w: 42, h: 166 },
          { x: 830, y: 296, w: 42, h: 234 }
        ],
        pumps: [
          { id: 'p6-stage1', label: 'Conduit Stage 1', x: 275, y: 432, angleDeg: -36, length: 170, initialActive: false, speedTier: 1 },
          { id: 'p6-stage2', label: 'Conduit Stage 2', x: 645, y: 364, angleDeg: -36, length: 170, initialActive: false, speedTier: 2 },
          { id: 'p6-stage3', label: 'Conduit Stage 3', x: 970, y: 296, angleDeg: -34, length: 165, initialActive: false, speedTier: 3 }
        ]
      }
    },
    {
      id: 7,
      name: 'Tectonic Crucible',
      subtitle: 'High-Viscosity Mantle Currents',
      magmaDensity: 3.3,
      magmaBaseHeight: 0.75,
      ambientTempC: 1210,
      tint: '#ff3d1f',
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 526 },
        spawn: { x: 640, y: 366 },
        platforms: [
          { x: 136, y: 526, w: 1008, h: 44, oneWay: false },
          { x: 175, y: 404, w: 240, h: 20, oneWay: true },
          { x: 475, y: 366, w: 330, h: 20, oneWay: true },
          { x: 865, y: 404, w: 240, h: 20, oneWay: true },
          { x: 390, y: 466, w: 80, h: 60, oneWay: false },
          { x: 810, y: 466, w: 80, h: 60, oneWay: false }
        ],
        ladders: [
          { x: 240, y: 404, w: 42, h: 122 },
          { x: 618, y: 366, w: 44, h: 160 },
          { x: 995, y: 404, w: 42, h: 122 }
        ],
        pumps: [
          { id: 'p7-left', label: 'Crucible Left', x: 280, y: 526, angleDeg: -35, length: 180, initialActive: false, speedTier: 2 },
          { id: 'p7-mid', label: 'Mantle Pump', x: 690, y: 366, angleDeg: -34, length: 170, initialActive: true, speedTier: 2 },
          { id: 'p7-right', label: 'Crucible Right', x: 985, y: 526, angleDeg: -145, length: 180, initialActive: false, speedTier: 2 }
        ]
      }
    },
    {
      id: 8,
      name: 'Archimedes Core',
      subtitle: 'Grand Mantle Equilibrium',
      magmaDensity: 3.5,
      magmaBaseHeight: 0.75,
      ambientTempC: 1265,
      tint: '#ffb300',
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 526 },
        spawn: { x: 640, y: 526 },
        platforms: [
          { x: 136, y: 526, w: 1008, h: 44, oneWay: false },
          { x: 185, y: 392, w: 265, h: 20, oneWay: true },
          { x: 830, y: 392, w: 265, h: 20, oneWay: true },
          { x: 485, y: 298, w: 310, h: 22, oneWay: true },
          { x: 430, y: 462, w: 74, h: 64, oneWay: false },
          { x: 776, y: 462, w: 74, h: 64, oneWay: false }
        ],
        ladders: [
          { x: 355, y: 392, w: 42, h: 134 },
          { x: 515, y: 298, w: 42, h: 228 },
          { x: 880, y: 392, w: 42, h: 134 }
        ],
        pumps: [
          { id: 'p8-west', label: 'Core West Screw', x: 255, y: 392, angleDeg: -36, length: 175, initialActive: false, speedTier: 2 },
          { id: 'p8-apex', label: 'Archimedes Apex', x: 685, y: 298, angleDeg: -33, length: 175, initialActive: false, speedTier: 3 },
          { id: 'p8-east', label: 'Core East Screw', x: 990, y: 392, angleDeg: -144, length: 175, initialActive: false, speedTier: 2 }
        ]
      }
    }
  ]);

  const DEFAULT_SETTINGS = Object.freeze({
    particles: true,
    sound: true,
    showFps: true,
    reducedMotion: false
  });

  /**
   * Safe localStorage wrapper with in-memory fallback for level progress & user settings.
   */
  class StorageManager {
    constructor(storageKey, totalLevels) {
      this.storageKey = storageKey;
      this.totalLevels = totalLevels;
      this.completedLevels = new Set();
      this.settings = Object.assign({}, DEFAULT_SETTINGS);
      this.load();
    }

    load() {
      try {
        const raw = global.localStorage ? global.localStorage.getItem(this.storageKey) : null;
        if (!raw) {
          return;
        }
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.completedLevels)) {
          parsed.completedLevels.forEach((id) => {
            const num = Number(id);
            if (Number.isInteger(num) && num >= 1 && num <= this.totalLevels) {
              this.completedLevels.add(num);
            }
          });
        }
        if (parsed && parsed.settings && typeof parsed.settings === 'object') {
          Object.keys(DEFAULT_SETTINGS).forEach((key) => {
            if (typeof parsed.settings[key] === 'boolean') {
              this.settings[key] = parsed.settings[key];
            }
          });
        }
      } catch (error) {
        console.warn('[StorageManager] Falling back to session state:', error);
      }
    }

    save() {
      try {
        if (!global.localStorage) {
          return;
        }
        const payload = {
          completedLevels: Array.from(this.completedLevels).sort((a, b) => a - b),
          settings: this.settings
        };
        global.localStorage.setItem(this.storageKey, JSON.stringify(payload));
      } catch (error) {
        console.warn('[StorageManager] Unable to persist save data:', error);
      }
    }

    isCompleted(levelId) {
      return this.completedLevels.has(levelId);
    }

    isUnlocked(levelId) {
      if (levelId === 1) {
        return true;
      }
      return this.completedLevels.has(levelId - 1);
    }

    markCompleted(levelId) {
      if (levelId >= 1 && levelId <= this.totalLevels) {
        this.completedLevels.add(levelId);
        this.save();
      }
    }

    getHighestUnlockedLevel() {
      let highest = 1;
      for (let id = 2; id <= this.totalLevels; id += 1) {
        if (this.isUnlocked(id)) {
          highest = id;
        } else {
          break;
        }
      }
      return highest;
    }

    resetProgress() {
      this.completedLevels.clear();
      this.save();
    }
  }

  /**
   * Zero-dependency Web Audio synthesizer for UI, pump interaction, and chime feedback.
   */
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
    }

    _ensureContext() {
      if (!this.enabled) {
        return null;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) {
        return null;
      }
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(frequency, duration = 0.08, type = 'triangle', volume = 0.06) {
      try {
        const ctx = this._ensureContext();
        if (!ctx) {
          return;
        }
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
      } catch (_) {
        // Ignore audio playback errors if blocked by autoplay policy
      }
    }

    playClick() {
      this.playTone(340, 0.06, 'triangle', 0.05);
    }

    playPumpEngage(active) {
      if (active) {
        this.playTone(220, 0.09, 'sawtooth', 0.045);
        setTimeout(() => this.playTone(330, 0.12, 'triangle', 0.055), 55);
      } else {
        this.playTone(260, 0.08, 'triangle', 0.045);
        setTimeout(() => this.playTone(170, 0.12, 'triangle', 0.04), 50);
      }
    }

    playLocked() {
      this.playTone(130, 0.11, 'sawtooth', 0.04);
    }

    playComplete() {
      this.playTone(440, 0.12, 'triangle', 0.06);
      setTimeout(() => this.playTone(587.33, 0.18, 'triangle', 0.06), 75);
    }
  }

  /**
   * Lightweight asset registry & loader for future level sprites and audio.
   */
  class AssetManager {
    constructor() {
      this.images = new Map();
      this.failedAssets = [];
    }

    loadImage(key, src) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          this.images.set(key, img);
          resolve(img);
        };
        img.onerror = () => {
          this.failedAssets.push({ key, src });
          console.warn(`[AssetManager] Optional asset failed to load: ${src}`);
          resolve(null);
        };
        img.src = src;
      });
    }

    getImage(key) {
      return this.images.get(key) || null;
    }
  }

  /**
   * Tracks keyboard (continuous + single-press) and normalized pointer input in logical canvas coordinates.
   */
  class InputManager {
    constructor(canvas, logicalWidth, logicalHeight) {
      this.canvas = canvas;
      this.logicalWidth = logicalWidth;
      this.logicalHeight = logicalHeight;
      this.keys = new Set();
      this.justPressedKeys = new Set();
      this.pointer = {
        x: logicalWidth * 0.5,
        y: logicalHeight * 0.5,
        inside: false,
        pressed: false,
        justPressed: false
      };

      this._onKeyDown = this._handleKeyDown.bind(this);
      this._onKeyUp = this._handleKeyUp.bind(this);
      this._onPointerMove = this._handlePointerMove.bind(this);
      this._onPointerDown = this._handlePointerDown.bind(this);
      this._onPointerUp = this._handlePointerUp.bind(this);
      this._onPointerLeave = this._handlePointerLeave.bind(this);
    }

    attach() {
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      this.canvas.addEventListener('pointermove', this._onPointerMove);
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      window.addEventListener('pointerup', this._onPointerUp);
      this.canvas.addEventListener('pointerleave', this._onPointerLeave);
    }

    detach() {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      window.removeEventListener('pointerup', this._onPointerUp);
      this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    }

    isKeyDown(code) {
      return this.keys.has(code);
    }

    wasKeyJustPressed(code) {
      return this.justPressedKeys.has(code);
    }

    endFrame() {
      this.justPressedKeys.clear();
      this.pointer.justPressed = false;
    }

    _handleKeyDown(event) {
      if (!this.keys.has(event.code)) {
        this.justPressedKeys.add(event.code);
      }
      this.keys.add(event.code);
    }

    _handleKeyUp(event) {
      this.keys.delete(event.code);
    }

    _updatePointerPosition(event) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const normX = (event.clientX - rect.left) / rect.width;
      const normY = (event.clientY - rect.top) / rect.height;
      this.pointer.x = Math.max(0, Math.min(this.logicalWidth, normX * this.logicalWidth));
      this.pointer.y = Math.max(0, Math.min(this.logicalHeight, normY * this.logicalHeight));
    }

    _handlePointerMove(event) {
      this.pointer.inside = true;
      this._updatePointerPosition(event);
    }

    _handlePointerDown(event) {
      this.pointer.inside = true;
      this.pointer.pressed = true;
      this.pointer.justPressed = true;
      this._updatePointerPosition(event);
    }

    _handlePointerUp() {
      this.pointer.pressed = false;
    }

    _handlePointerLeave() {
      this.pointer.inside = false;
      this.pointer.pressed = false;
    }
  }

  /**
   * Renders the ambient volcanic chamber, basalt walls, animated magma pool, and atmospheric particles.
   */
  class VolcanicEnvironment {
    constructor(width, height, emberCount, ashCount = GAME_CONFIG.ashCount) {
      this.width = width;
      this.height = height;
      this.particlesEnabled = true;
      this.reducedMotion = false;
      this.embers = [];
      this.ash = [];
      this._initParticles(emberCount, ashCount);
    }

    _initParticles(emberCount, ashCount) {
      this.embers = [];
      this.ash = [];
      for (let i = 0; i < emberCount; i += 1) {
        this.embers.push(this._createEmber(true));
      }
      for (let i = 0; i < ashCount; i += 1) {
        this.ash.push(this._createAsh(true));
      }
    }

    _createEmber(randomY) {
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : this.height * (0.72 + Math.random() * 0.24),
        radius: 1.3 + Math.random() * 2.8,
        speedY: 20 + Math.random() * 44,
        driftPhase: Math.random() * Math.PI * 2,
        driftAmplitude: 8 + Math.random() * 20,
        alpha: 0.28 + Math.random() * 0.65
      };
    }

    _createAsh(randomY) {
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : -10,
        radius: 0.9 + Math.random() * 1.8,
        speedY: 8 + Math.random() * 16,
        driftX: -12 + Math.random() * 24,
        alpha: 0.14 + Math.random() * 0.28
      };
    }

    update(dt, elapsedTime) {
      if (!this.particlesEnabled) {
        return;
      }

      const speedScale = this.reducedMotion ? 0.4 : 1;

      for (let i = 0; i < this.embers.length; i += 1) {
        const ember = this.embers[i];
        ember.y -= ember.speedY * speedScale * dt;
        ember.x += Math.sin(elapsedTime * 1.4 + ember.driftPhase) * ember.driftAmplitude * speedScale * dt;

        if (ember.y < -12) {
          this.embers[i] = this._createEmber(false);
        }
      }

      for (let i = 0; i < this.ash.length; i += 1) {
        const flake = this.ash[i];
        flake.y += flake.speedY * speedScale * dt;
        flake.x += flake.driftX * speedScale * dt;

        if (flake.y > this.height + 10 || flake.x < -12 || flake.x > this.width + 12) {
          this.ash[i] = this._createAsh(false);
        }
      }
    }

    render(ctx, elapsedTime, levelData, options = {}) {
      const { width, height } = this;
      const palette = GAME_CONFIG.palette;
      const showGrid = options.showGrid !== false;
      const waveTime = this.reducedMotion ? elapsedTime * 0.35 : elapsedTime;

      // 1. Deep volcanic cavern gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, palette.skyTop);
      bgGrad.addColorStop(0.55, '#190d0e');
      bgGrad.addColorStop(1, palette.skyBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Pulsing ambient magma underglow
      const magmaY = height * levelData.magmaBaseHeight;
      const pulse = 0.25 + Math.sin(waveTime * 1.6) * 0.04;
      const glowGrad = ctx.createRadialGradient(
        width * 0.5,
        magmaY + 40,
        40,
        width * 0.5,
        magmaY,
        width * 0.68
      );
      glowGrad.addColorStop(0, `rgba(255, 110, 32, ${pulse.toFixed(3)})`);
      glowGrad.addColorStop(0.55, 'rgba(201, 42, 42, 0.14)');
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // 3. Subtle Archimedes calibration grid
      if (showGrid) {
        this._renderCalibrationGrid(ctx, width, height, palette.gridLine);
      }

      // 4. Layered basalt cavern walls & ceiling silhouettes
      this._renderCavernSilhouettes(ctx, width, height, palette);

      // 5. Atmospheric ash & rising volcanic embers
      if (this.particlesEnabled) {
        for (let i = 0; i < this.ash.length; i += 1) {
          const f = this.ash[i];
          ctx.save();
          ctx.globalAlpha = f.alpha;
          ctx.fillStyle = '#bca59b';
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        for (let i = 0; i < this.embers.length; i += 1) {
          const e = this.embers[i];
          ctx.save();
          ctx.globalAlpha = e.alpha;
          ctx.fillStyle = i % 3 === 0 ? palette.magmaCore : palette.magmaSurface;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 6. Animated molten magma reservoir
      this._renderMagmaReservoir(ctx, width, height, magmaY, waveTime, levelData);
    }

    _renderCalibrationGrid(ctx, width, height, strokeColor) {
      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1;

      const step = 80;
      ctx.beginPath();
      for (let x = step; x < width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = step; y < height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 194, 120, 0.35)';
      ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = 'right';
      for (let y = 160; y <= 640; y += 80) {
        ctx.fillRect(width - 28, y, 12, 1.5);
        ctx.fillText(`${Math.round((y - 160) / 8)}m`, width - 34, y + 4);
      }
      ctx.restore();
    }

    _renderCavernSilhouettes(ctx, width, height, palette) {
      ctx.save();

      ctx.fillStyle = palette.basaltDark;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(148, 0);
      ctx.lineTo(132, 175);
      ctx.lineTo(136, 360);
      ctx.lineTo(126, 540);
      ctx.lineTo(136, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(width, 0);
      ctx.lineTo(width - 148, 0);
      ctx.lineTo(width - 132, 190);
      ctx.lineTo(width - 136, 370);
      ctx.lineTo(width - 126, 540);
      ctx.lineTo(width - 136, height);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Upper basalt ceiling arch
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width, 72);
      ctx.lineTo(width - 220, 62);
      ctx.lineTo(width * 0.5, 70);
      ctx.lineTo(220, 62);
      ctx.lineTo(0, 72);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = palette.basaltEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(148, 0);
      ctx.lineTo(132, 175);
      ctx.lineTo(136, 360);
      ctx.lineTo(126, 540);
      ctx.lineTo(136, height);
      ctx.moveTo(width - 148, 0);
      ctx.lineTo(width - 132, 190);
      ctx.lineTo(width - 136, 370);
      ctx.lineTo(width - 126, 540);
      ctx.lineTo(width - 136, height);
      ctx.stroke();

      ctx.restore();
    }

    _renderMagmaReservoir(ctx, width, height, baseLineY, elapsedTime, levelData) {
      ctx.save();

      const buildWavePath = (phaseOffset, amplitude, yOffset) => {
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, baseLineY + yOffset);

        for (let x = 0; x <= width; x += 24) {
          const waveA = Math.sin(x * 0.012 + elapsedTime * 1.8 + phaseOffset) * amplitude;
          const waveB = Math.cos(x * 0.025 - elapsedTime * 1.2 + phaseOffset) * (amplitude * 0.45);
          ctx.lineTo(x, baseLineY + yOffset + waveA + waveB);
        }

        ctx.lineTo(width, height);
        ctx.closePath();
      };

      buildWavePath(1.4, 7, -6);
      ctx.fillStyle = 'rgba(180, 42, 20, 0.65)';
      ctx.fill();

      buildWavePath(0, 9, 0);
      const magmaGrad = ctx.createLinearGradient(0, baseLineY - 12, 0, height);
      magmaGrad.addColorStop(0, levelData.tint || GAME_CONFIG.palette.magmaSurface);
      magmaGrad.addColorStop(0.22, GAME_CONFIG.palette.magmaGlow);
      magmaGrad.addColorStop(0.75, GAME_CONFIG.palette.magmaDeep);
      magmaGrad.addColorStop(1, '#3b0907');
      ctx.fillStyle = magmaGrad;
      ctx.fill();

      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const waveA = Math.sin(x * 0.012 + elapsedTime * 1.8) * 9;
        const waveB = Math.cos(x * 0.025 - elapsedTime * 1.2) * 4.05;
        const y = baseLineY + waveA + waveB;
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = GAME_CONFIG.palette.magmaCore;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = GAME_CONFIG.palette.magmaGlow;
      ctx.shadowBlur = 14;
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Reusable Archimedes Screw Pump with rotating helical spiral, mouse control bar,
   * keyboard E interaction support, magma flow particles, and smooth spin-up/down animation.
   */
  class ArchimedesPump {
    /**
     * @param {Object} config
     */
    constructor(config) {
      this.id = config.id;
      this.label = config.label || 'Screw Pump';
      this.x = config.x; // Console anchor X on deck
      this.y = config.y; // Deck surface Y
      this.angleDeg = config.angleDeg ?? -35;
      this.length = config.length || 180;
      this.barrelRadius = 18;

      this.isActive = Boolean(config.initialActive);
      this.speedTier = config.speedTier || 2; // 1 (Low), 2 (Med), 3 (High)
      this.rotationAngle = 0;
      this.currentOmega = this.isActive ? this._targetOmega() : 0;

      this.interactionRadius = 86;
      this.isPlayerNear = false;
      this.hoveredControl = null;
      this.toggleAnim = 0;
      this.dischargeDrops = [];
      this._dropSpawnTimer = 0;
    }

    _targetOmega() {
      if (!this.isActive) {
        return 0;
      }
      // Radians per second scaled by speed tier
      return 2.6 + this.speedTier * 2.2;
    }

    getBarrelGeometry() {
      const rad = (this.angleDeg * Math.PI) / 180;
      const startX = this.x;
      const startY = this.y - 26;
      const endX = startX + Math.cos(rad) * this.length;
      const endY = startY + Math.sin(rad) * this.length;
      return { startX, startY, endX, endY, rad };
    }

    /**
     * Returns interactive bounding boxes for mouse controls above the console.
     */
    getControlRects() {
      const panelW = 128;
      const panelH = 30;
      const panelX = this.x - panelW * 0.5;
      const panelY = this.y + 8;

      return {
        panel: { x: panelX, y: panelY, w: panelW, h: panelH },
        slower: { x: panelX + 4, y: panelY + 4, w: 26, h: 22 },
        toggle: { x: panelX + 34, y: panelY + 4, w: 60, h: 22 },
        faster: { x: panelX + 98, y: panelY + 4, w: 26, h: 22 }
      };
    }

    _pointInRect(px, py, rect) {
      return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
    }

    _pointNearBarrel(px, py) {
      const { startX, startY, endX, endY } = this.getBarrelGeometry();
      const dx = endX - startX;
      const dy = endY - startY;
      const lenSq = dx * dx + dy * dy;
      if (lenSq <= 0) {
        return false;
      }
      const t = Math.max(0, Math.min(1, ((px - startX) * dx + (py - startY) * dy) / lenSq));
      const projX = startX + t * dx;
      const projY = startY + t * dy;
      const dist = Math.hypot(px - projX, py - projY);
      return dist <= this.barrelRadius + 10;
    }

    /**
     * Tests pointer hover/click against pump controls and body.
     * @param {number} px
     * @param {number} py
     * @returns {'slower'|'toggle'|'faster'|'body'|null}
     */
    hitTest(px, py) {
      const rects = this.getControlRects();
      if (this._pointInRect(px, py, rects.slower)) {
        return 'slower';
      }
      if (this._pointInRect(px, py, rects.toggle)) {
        return 'toggle';
      }
      if (this._pointInRect(px, py, rects.faster)) {
        return 'faster';
      }
      if (this._pointNearBarrel(px, py) || this._pointInRect(px, py, { x: this.x - 24, y: this.y - 48, w: 48, h: 52 })) {
        return 'body';
      }
      return null;
    }

    togglePower() {
      this.isActive = !this.isActive;
      this.toggleAnim = 1;
      return this.isActive;
    }

    adjustSpeed(delta) {
      const next = Math.max(1, Math.min(3, this.speedTier + delta));
      const changed = next !== this.speedTier;
      this.speedTier = next;
      if (!this.isActive && delta > 0) {
        this.isActive = true;
      }
      this.toggleAnim = 0.8;
      return changed || this.isActive;
    }

    handleControlAction(action) {
      if (action === 'toggle' || action === 'body') {
        this.togglePower();
        return true;
      }
      if (action === 'slower') {
        this.adjustSpeed(-1);
        return true;
      }
      if (action === 'faster') {
        this.adjustSpeed(1);
        return true;
      }
      return false;
    }

    update(dt, playerX, playerY) {
      // Smoothly ramp rotational velocity up or down
      const target = this._targetOmega();
      const accel = 7.5;
      this.currentOmega += (target - this.currentOmega) * Math.min(1, accel * dt);
      if (!this.isActive && Math.abs(this.currentOmega) < 0.02) {
        this.currentOmega = 0;
      }
      this.rotationAngle = (this.rotationAngle + this.currentOmega * dt) % (Math.PI * 200);

      if (this.toggleAnim > 0) {
        this.toggleAnim = Math.max(0, this.toggleAnim - dt * 3.2);
      }

      // Check distance to player operator (center of player body)
      const dist = Math.hypot(playerX - this.x, (playerY - 26) - (this.y - 26));
      this.isPlayerNear = dist <= this.interactionRadius;

      // Discharge magma droplets from spout when rotating
      const { endX, endY } = this.getBarrelGeometry();
      if (this.currentOmega > 0.8) {
        this._dropSpawnTimer += dt * (this.currentOmega * 1.4);
        while (this._dropSpawnTimer >= 1) {
          this._dropSpawnTimer -= 1;
          this.dischargeDrops.push({
            x: endX + (Math.random() - 0.5) * 6,
            y: endY + 8,
            vx: (Math.cos((this.angleDeg * Math.PI) / 180) >= 0 ? 1 : -1) * (18 + Math.random() * 26),
            vy: 10 + Math.random() * 22,
            life: 0.75 + Math.random() * 0.35,
            maxLife: 1.0,
            radius: 2.2 + Math.random() * 2.4
          });
        }
      }

      for (let i = this.dischargeDrops.length - 1; i >= 0; i -= 1) {
        const drop = this.dischargeDrops[i];
        drop.vy += 420 * dt;
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
        drop.life -= dt;
        if (drop.life <= 0) {
          this.dischargeDrops.splice(i, 1);
        }
      }
    }

    render(ctx, elapsedTime) {
      const geom = this.getBarrelGeometry();
      ctx.save();

      // 1. Proximity halo behind console when player is nearby
      if (this.isPlayerNear) {
        const pulse = 0.28 + Math.sin(elapsedTime * 5) * 0.1;
        const halo = ctx.createRadialGradient(this.x, this.y - 24, 8, this.x, this.y - 24, 64);
        halo.addColorStop(0, `rgba(255, 196, 82, ${pulse.toFixed(3)})`);
        halo.addColorStop(1, 'rgba(255, 120, 32, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(this.x, this.y - 24, 64, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Support frame & top discharge spout
      this._renderSupportStructure(ctx, geom);

      // 3. Screw barrel + animated rotating spiral mechanism
      this._renderScrewBarrel(ctx, geom);

      // 4. Discharged molten droplets
      for (let i = 0; i < this.dischargeDrops.length; i += 1) {
        const d = this.dischargeDrops[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, d.life / d.maxLife);
        ctx.fillStyle = '#ffae38';
        ctx.shadowColor = '#ff5e1a';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Operator pedestal & power beacon
      this._renderPedestal(ctx);

      // 6. On-canvas mouse control panel
      this._renderControlBar(ctx);

      // 7. Floating interaction prompt when player is nearby or mouse hovered
      if (this.isPlayerNear) {
        this._renderInteractionPrompt(ctx, elapsedTime, geom);
      }

      ctx.restore();
    }

    _renderSupportStructure(ctx, geom) {
      ctx.save();
      // Diagonal iron strut supporting the upper barrel end
      ctx.strokeStyle = '#3d2d2b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(geom.endX, geom.endY + 12);
      ctx.lineTo(geom.endX, this.y);
      ctx.stroke();

      // Foot plate under strut
      ctx.fillStyle = '#2b1e1d';
      ctx.fillRect(geom.endX - 14, this.y - 6, 28, 6);

      // Top discharge chute
      const dir = Math.cos(geom.rad) >= 0 ? 1 : -1;
      ctx.fillStyle = '#2d201f';
      ctx.strokeStyle = '#624844';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(geom.endX - dir * 8, geom.endY - 12);
      ctx.lineTo(geom.endX + dir * 20, geom.endY - 4);
      ctx.lineTo(geom.endX + dir * 18, geom.endY + 16);
      ctx.lineTo(geom.endX - dir * 6, geom.endY + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    _renderScrewBarrel(ctx, geom) {
      const { startX, startY, rad } = geom;
      const r = this.barrelRadius;
      const len = this.length;

      ctx.save();
      ctx.translate(startX, startY);
      ctx.rotate(rad);

      // Outer barrel shadow & dark interior trough
      ctx.fillStyle = '#120b0c';
      ctx.strokeStyle = this.hoveredControl === 'body' ? '#ffd166' : '#6c4d48';
      ctx.lineWidth = this.hoveredControl === 'body' ? 2.5 : 2;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-8, -r, len + 16, r * 2, 8) : ctx.rect(-8, -r, len + 16, r * 2);
      ctx.fill();
      ctx.stroke();

      // Clip interior for rotating spiral & magma slugs
      ctx.save();
      ctx.beginPath();
      ctx.rect(-4, -r + 2, len + 8, (r - 2) * 2);
      ctx.clip();

      // Subtle molten glow inside casing when running
      if (this.currentOmega > 0.1) {
        const flowAlpha = Math.min(0.45, this.currentOmega * 0.045);
        ctx.fillStyle = `rgba(255, 108, 28, ${flowAlpha.toFixed(3)})`;
        ctx.fillRect(-4, -r + 2, len + 8, (r - 2) * 2);
      }

      // Central drive shaft
      ctx.fillStyle = '#5c4642';
      ctx.fillRect(-6, -3, len + 12, 6);

      // Helical screw blades (back pass then front pass for crisp 3D rotation)
      const turns = 4.5;
      const samples = 72;
      const amplitude = r - 4;

      // Back half of helix (darker bronze)
      ctx.strokeStyle = '#734625';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      let drawingBack = false;
      for (let i = 0; i <= samples; i += 1) {
        const t = i / samples;
        const px = t * len;
        const phase = t * turns * Math.PI * 2 - this.rotationAngle;
        const py = Math.sin(phase) * amplitude;
        const depth = Math.cos(phase);

        if (depth < 0) {
          if (!drawingBack) {
            ctx.moveTo(px, py);
            drawingBack = true;
          } else {
            ctx.lineTo(px, py);
          }
        } else {
          drawingBack = false;
        }
      }
      ctx.stroke();

      // Magma pockets carried upward between spiral turns when active
      if (this.currentOmega > 0.25) {
        const pocketCount = 5;
        const travel = (this.rotationAngle / (Math.PI * 2)) % 1;
        for (let p = 0; p < pocketCount; p += 1) {
          const frac = ((p / pocketCount) + travel * (1 / turns)) % 1;
          const px = frac * len;
          const phase = frac * turns * Math.PI * 2 - this.rotationAngle;
          const py = Math.sin(phase) * (amplitude * 0.55) + 4;
          ctx.fillStyle = 'rgba(255, 152, 42, 0.85)';
          ctx.beginPath();
          ctx.ellipse(px, py, 8, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Front half of helix (bright copper / glowing gold when active)
      ctx.strokeStyle = this.isActive ? '#ffbe55' : '#c68346';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      let drawingFront = false;
      for (let i = 0; i <= samples; i += 1) {
        const t = i / samples;
        const px = t * len;
        const phase = t * turns * Math.PI * 2 - this.rotationAngle;
        const py = Math.sin(phase) * amplitude;
        const depth = Math.cos(phase);

        if (depth >= 0) {
          if (!drawingFront) {
            ctx.moveTo(px, py);
            drawingFront = true;
          } else {
            ctx.lineTo(px, py);
          }
        } else {
          drawingFront = false;
        }
      }
      ctx.stroke();

      // Quartz glass sheen along top of barrel
      ctx.fillStyle = 'rgba(255, 238, 220, 0.08)';
      ctx.fillRect(-4, -r + 3, len + 8, 6);

      ctx.restore();

      // Brass retention rings around barrel
      ctx.fillStyle = '#8b5e34';
      [14, len * 0.5, len - 14].forEach((bx) => {
        ctx.fillRect(bx - 3, -r - 2, 6, (r + 2) * 2);
      });

      // Rotating drive gear at top end
      ctx.save();
      ctx.translate(len + 6, 0);
      ctx.rotate(this.rotationAngle);
      ctx.fillStyle = this.isActive ? '#ffb84d' : '#7d5b4a';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#241615';
      ctx.lineWidth = 2.5;
      for (let g = 0; g < 4; g += 1) {
        const ga = (g * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ga) * -10, Math.sin(ga) * -10);
        ctx.lineTo(Math.cos(ga) * 10, Math.sin(ga) * 10);
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
    }

    _renderPedestal(ctx) {
      ctx.save();
      const x = this.x;
      const y = this.y;

      // Pedestal housing
      ctx.fillStyle = '#241919';
      ctx.strokeStyle = this.isPlayerNear ? '#ffd166' : '#5e433f';
      ctx.lineWidth = this.isPlayerNear ? 2 : 1.5;
      ctx.beginPath();
      ctx.rect(x - 20, y - 44, 40, 44);
      ctx.fill();
      ctx.stroke();

      // Toggle flash ring on recent interaction
      if (this.toggleAnim > 0) {
        ctx.strokeStyle = `rgba(255, 209, 102, ${this.toggleAnim.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y - 26, 26 + (1 - this.toggleAnim) * 24, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Status beacon LED
      ctx.fillStyle = this.isActive ? '#52d681' : '#ff7b24';
      ctx.shadowColor = this.isActive ? '#52d681' : '#ff7b24';
      ctx.shadowBlur = this.isActive ? 10 : 5;
      ctx.beginPath();
      ctx.arc(x, y - 33, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Speed tier bars (1..3)
      for (let t = 1; t <= 3; t += 1) {
        const activeBar = this.isActive && t <= this.speedTier;
        ctx.fillStyle = activeBar ? '#ffd166' : '#42302e';
        ctx.fillRect(x - 12 + (t - 1) * 9, y - 19, 6, 8);
      }

      ctx.restore();
    }

    _renderControlBar(ctx) {
      const rects = this.getControlRects();
      ctx.save();

      // Console pill backdrop
      ctx.fillStyle = 'rgba(15, 10, 11, 0.9)';
      ctx.strokeStyle = this.isPlayerNear ? 'rgba(255, 209, 102, 0.7)' : 'rgba(255, 123, 36, 0.45)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(rects.panel.x, rects.panel.y, rects.panel.w, rects.panel.h, 6);
      } else {
        ctx.rect(rects.panel.x, rects.panel.y, rects.panel.w, rects.panel.h);
      }
      ctx.fill();
      ctx.stroke();

      const drawBtn = (r, text, hovered, activeAccent) => {
        ctx.fillStyle = hovered
          ? 'rgba(255, 145, 58, 0.35)'
          : activeAccent
            ? 'rgba(82, 214, 129, 0.24)'
            : 'rgba(42, 30, 29, 0.9)';
        ctx.strokeStyle = hovered ? '#ffd166' : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeRect(r.x, r.y, r.w, r.h);

        ctx.fillStyle = hovered ? '#fff5dc' : '#f0e4dc';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, r.x + r.w * 0.5, r.y + r.h * 0.5 + 0.5);
      };

      drawBtn(rects.slower, '-', this.hoveredControl === 'slower', false);
      drawBtn(
        rects.toggle,
        this.isActive ? `ON ${this.speedTier}x` : 'OFF',
        this.hoveredControl === 'toggle',
        this.isActive
      );
      drawBtn(rects.faster, '+', this.hoveredControl === 'faster', false);

      ctx.restore();
    }

    _renderInteractionPrompt(ctx, elapsedTime, geom) {
      const bob = Math.sin(elapsedTime * 5.2) * 3;
      const promptX = this.x;
      const promptY = Math.min(this.y - 68, geom.endY - 26) + bob;
      const label = this.isActive ? '[E] Stop Pump' : '[E] Activate Pump';

      ctx.save();
      ctx.font = '700 12px system-ui, -apple-system, "Segoe UI", sans-serif';
      const textW = ctx.measureText(label).width;
      const pillW = textW + 22;
      const pillH = 26;

      ctx.fillStyle = 'rgba(18, 11, 12, 0.92)';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(promptX - pillW * 0.5, promptY - pillH * 0.5, pillW, pillH, 13);
      } else {
        ctx.rect(promptX - pillW * 0.5, promptY - pillH * 0.5, pillW, pillH);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe6a3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, promptX, promptY + 0.5);
      ctx.restore();
    }
  }

  /**
   * 2D controllable Volcanic Operator character with smooth WASD/Arrow movement,
   * ladder climbing, platform/environment collisions, and pump interaction animation.
   */
  class Player {
    constructor(spawnX, spawnY) {
      this.x = spawnX; // Horizontal center
      this.y = spawnY; // Feet / bottom edge
      this.width = 32;
      this.height = 52;

      this.vx = 0;
      this.vy = 0;
      this.facing = 1; // 1 = right, -1 = left

      this.moveAccel = 1950;
      this.maxSpeed = 275;
      this.friction = 14;
      this.gravity = 1320;
      this.jumpSpeed = -530;
      this.climbSpeed = 210;

      this.grounded = false;
      this.onLadder = false;
      this.dropThroughTimer = 0;
      this.walkCycle = 0;
      this.interactTimer = 0;
      this.interactTargetX = spawnX;
    }

    triggerInteract(targetX) {
      this.interactTimer = 0.34;
      this.interactTargetX = targetX;
      if (Math.abs(targetX - this.x) > 4) {
        this.facing = targetX >= this.x ? 1 : -1;
      }
    }

    getAABB() {
      return {
        left: this.x - this.width * 0.5,
        right: this.x + this.width * 0.5,
        top: this.y - this.height,
        bottom: this.y
      };
    }

    update(dt, input, layout) {
      const moveLeft = input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft');
      const moveRight = input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight');
      const moveUp = input.isKeyDown('KeyW') || input.isKeyDown('ArrowUp');
      const moveDown = input.isKeyDown('KeyS') || input.isKeyDown('ArrowDown');
      const jumpPressed = input.wasKeyJustPressed('KeyW') || input.wasKeyJustPressed('ArrowUp');

      if (this.dropThroughTimer > 0) {
        this.dropThroughTimer = Math.max(0, this.dropThroughTimer - dt);
      }
      if (this.interactTimer > 0) {
        this.interactTimer = Math.max(0, this.interactTimer - dt);
      }

      // 1. Horizontal input & smooth acceleration/damping
      const inputDir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      if (inputDir !== 0) {
        this.vx += inputDir * this.moveAccel * dt;
        this.vx = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.vx));
        this.facing = inputDir;
      } else {
        const damp = Math.max(0, 1 - this.friction * dt);
        this.vx *= damp;
        if (Math.abs(this.vx) < 4) {
          this.vx = 0;
        }
      }

      // 2. Check ladder overlap
      const overlappingLadder = this._findOverlappingLadder(layout.ladders);
      if (overlappingLadder && (moveUp || (moveDown && !this.grounded))) {
        this.onLadder = true;
        this.grounded = false;
      } else if (!overlappingLadder) {
        this.onLadder = false;
      }

      // 3. Vertical movement (ladder climbing vs gravity + jump)
      if (this.onLadder && overlappingLadder) {
        const climbDir = (moveDown ? 1 : 0) - (moveUp ? 1 : 0);
        this.vy = climbDir * this.climbSpeed;
        // Gently center player onto ladder when actively climbing
        if (climbDir !== 0) {
          const ladderCenter = overlappingLadder.x + overlappingLadder.w * 0.5;
          this.x += (ladderCenter - this.x) * Math.min(1, 10 * dt);
        }
      } else {
        if (jumpPressed && this.grounded) {
          this.vy = this.jumpSpeed;
          this.grounded = false;
        } else if (moveDown && this.grounded) {
          // Allow dropping cleanly through one-way catwalks
          if (this._isStandingOnOneWay(layout.platforms)) {
            this.dropThroughTimer = 0.22;
            this.grounded = false;
            this.y += 2;
          }
        }
        this.vy = Math.min(780, this.vy + this.gravity * dt);
      }

      // 4. Horizontal movement + solid collision boundaries
      this.x += this.vx * dt;
      this._resolveHorizontalCollisions(layout.bounds, layout.platforms);

      // 5. Vertical movement + platform/floor collision boundaries
      const prevY = this.y;
      this.y += this.vy * dt;
      this._resolveVerticalCollisions(prevY, layout.bounds, layout.platforms);

      // 6. Smooth walk cycle progression
      if (this.onLadder) {
        this.walkCycle += Math.abs(this.vy) * dt * 0.06;
      } else if (this.grounded) {
        this.walkCycle += Math.abs(this.vx) * dt * 0.055;
      }
    }

    _findOverlappingLadder(ladders) {
      if (!ladders) {
        return null;
      }
      const box = this.getAABB();
      for (let i = 0; i < ladders.length; i += 1) {
        const lad = ladders[i];
        const horizOverlap = box.right > lad.x + 4 && box.left < lad.x + lad.w - 4;
        const vertOverlap = box.bottom >= lad.y && box.top <= lad.y + lad.h;
        if (horizOverlap && vertOverlap) {
          return lad;
        }
      }
      return null;
    }

    _isStandingOnOneWay(platforms) {
      if (!platforms) {
        return false;
      }
      const box = this.getAABB();
      for (let i = 0; i < platforms.length; i += 1) {
        const p = platforms[i];
        if (!p.oneWay) {
          continue;
        }
        const horiz = box.right > p.x + 2 && box.left < p.x + p.w - 2;
        if (horiz && Math.abs(this.y - p.y) <= 3) {
          return true;
        }
      }
      return false;
    }

    _resolveHorizontalCollisions(bounds, platforms) {
      const halfW = this.width * 0.5;
      if (this.x - halfW < bounds.left) {
        this.x = bounds.left + halfW;
        this.vx = 0;
      } else if (this.x + halfW > bounds.right) {
        this.x = bounds.right - halfW;
        this.vx = 0;
      }

      if (!platforms) {
        return;
      }

      for (let i = 0; i < platforms.length; i += 1) {
        const p = platforms[i];
        if (p.oneWay) {
          continue;
        }
        const box = this.getAABB();
        const overlapY = box.bottom > p.y + 4 && box.top < p.y + p.h - 4;
        const overlapX = box.right > p.x && box.left < p.x + p.w;
        if (overlapX && overlapY) {
          if (this.vx > 0) {
            this.x = p.x - halfW;
          } else if (this.vx < 0) {
            this.x = p.x + p.w + halfW;
          }
          this.vx = 0;
        }
      }
    }

    _resolveVerticalCollisions(prevY, bounds, platforms) {
      this.grounded = false;

      // Ceiling boundary
      if (this.y - this.height < bounds.top) {
        this.y = bounds.top + this.height;
        if (this.vy < 0) {
          this.vy = 0;
        }
      }

      if (platforms) {
        const halfW = this.width * 0.5;
        for (let i = 0; i < platforms.length; i += 1) {
          const p = platforms[i];
          const horiz = this.x + halfW > p.x + 2 && this.x - halfW < p.x + p.w - 2;
          if (!horiz) {
            continue;
          }

          if (p.oneWay) {
            if (!this.onLadder && this.dropThroughTimer <= 0 && this.vy >= 0 && prevY <= p.y + 4 && this.y >= p.y) {
              this.y = p.y;
              this.vy = 0;
              this.grounded = true;
            }
          } else {
            const box = this.getAABB();
            if (box.bottom > p.y && box.top < p.y + p.h) {
              if (this.vy >= 0 && prevY <= p.y + 8) {
                this.y = p.y;
                this.vy = 0;
                this.grounded = true;
              } else if (this.vy < 0 && prevY - this.height >= p.y + p.h - 8) {
                this.y = p.y + p.h + this.height;
                this.vy = 0;
              }
            }
          }
        }
      }

      // Safety deck floor boundary
      if (this.y >= bounds.bottom) {
        this.y = bounds.bottom;
        this.vy = 0;
        this.grounded = true;
      }
    }

    render(ctx, elapsedTime) {
      ctx.save();

      // Ground contact shadow
      if (this.grounded) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + 1, 16, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const speedRatio = Math.min(1, Math.abs(this.vx) / this.maxSpeed);
      const stride = Math.sin(this.walkCycle) * 7 * (this.onLadder ? 0.65 : speedRatio);
      const bob = this.grounded ? Math.abs(Math.cos(this.walkCycle)) * 2.5 * speedRatio : 0;
      const idleBreath = Math.sin(elapsedTime * 3) * 1.1;

      ctx.translate(this.x, this.y - bob);

      // Slight movement tilt
      ctx.rotate((this.vx / this.maxSpeed) * 0.06);

      // 1. Thermal backpack tank (behind torso)
      ctx.save();
      ctx.scale(this.facing, 1);
      ctx.fillStyle = '#4e3531';
      ctx.strokeStyle = '#8b6248';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-15, -39 + idleBreath, 8, 20);
      ctx.strokeRect(-15, -39 + idleBreath, 8, 20);
      ctx.fillStyle = '#ff9e2c';
      ctx.fillRect(-13, -34 + idleBreath, 4, 9);
      ctx.restore();

      // 2. Articulated legs & heavy boots
      ctx.strokeStyle = '#2d2325';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      // Back leg
      ctx.beginPath();
      ctx.moveTo(-4, -18);
      ctx.lineTo(-4 - stride * 0.85, -3);
      ctx.stroke();
      // Front leg
      ctx.beginPath();
      ctx.moveTo(4, -18);
      ctx.lineTo(4 + stride, -3);
      ctx.stroke();

      // Copper boot caps
      ctx.fillStyle = '#b46e3c';
      ctx.fillRect(-8 - stride * 0.85, -5, 9, 5);
      ctx.fillRect(0 + stride, -5, 9, 5);

      // 3. Insulated volcanic suit torso
      ctx.fillStyle = '#3a2b2b';
      ctx.strokeStyle = '#c47b45';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(-10, -39 + idleBreath, 20, 23, 5);
      } else {
        ctx.rect(-10, -39 + idleBreath, 20, 23);
      }
      ctx.fill();
      ctx.stroke();

      // Chest brass gauge
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(this.facing * 3, -29 + idleBreath, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // 4. Brass Foundry Helmet + Glowing Amber Visor
      ctx.fillStyle = '#b97440';
      ctx.strokeStyle = '#4a2b1c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -45 + idleBreath, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing visor facing movement direction
      ctx.fillStyle = '#ffe596';
      ctx.shadowColor = '#ff8a24';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(this.facing * 4.5, -45 + idleBreath, 5.2, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 5. Operator Arm + Wrench (reaches out during pump interaction)
      ctx.save();
      ctx.translate(this.facing * 3, -33 + idleBreath);
      const reachAngle = this.interactTimer > 0
        ? -this.facing * Math.sin((this.interactTimer / 0.34) * Math.PI) * 1.25
        : -this.facing * (stride * 0.08);
      ctx.rotate(reachAngle);

      ctx.strokeStyle = '#d48d52';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(this.facing * 12, 6);
      ctx.stroke();

      // Wrench tool held when interacting
      if (this.interactTimer > 0) {
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(this.facing * 12, 6);
        ctx.lineTo(this.facing * 20, 2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
    }
  }

  /**
   * Reusable level gameplay scene orchestrating platforms, ladders, collisions,
   * Archimedes screw pumps, player operator, and mouse/keyboard interactions.
   */
  class LevelScene {
    constructor(levelData, sfx) {
      this.levelData = levelData;
      this.sfx = sfx;
      this.layout = levelData.layout;
      this.player = new Player(this.layout.spawn.x, this.layout.spawn.y);
      this.pumps = (this.layout.pumps || []).map((cfg) => new ArchimedesPump(cfg));
      this.sparks = [];
      this.hoveredPump = null;
    }

    _spawnInteractionSparks(x, y) {
      for (let i = 0; i < 12; i += 1) {
        const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
        const speed = 45 + Math.random() * 95;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6
        });
      }
    }

    update(dt, input, canvasEl) {
      // 1. Update player movement & collisions
      this.player.update(dt, input, this.layout);

      // 2. Update all Archimedes screw pumps and track nearest pump
      let nearestPump = null;
      let nearestDist = Infinity;
      for (let i = 0; i < this.pumps.length; i += 1) {
        const pump = this.pumps[i];
        pump.update(dt, this.player.x, this.player.y);
        if (pump.isPlayerNear) {
          const dist = Math.abs(pump.x - this.player.x);
          if (dist < nearestDist) {
            nearestDist = dist;
            nearestPump = pump;
          }
        }
      }

      // 3. Keyboard [E] interaction with nearest pump
      if (input.wasKeyJustPressed('KeyE') && nearestPump) {
        nearestPump.togglePower();
        this.player.triggerInteract(nearestPump.x);
        this._spawnInteractionSparks(nearestPump.x, nearestPump.y - 26);
        if (this.sfx) {
          this.sfx.playPumpEngage(nearestPump.isActive);
        }
      }

      // 4. Mouse hover & click interaction on pump controls
      let hoverFound = false;
      for (let i = 0; i < this.pumps.length; i += 1) {
        const pump = this.pumps[i];
        const hit = input.pointer.inside ? pump.hitTest(input.pointer.x, input.pointer.y) : null;
        pump.hoveredControl = hit;
        if (hit) {
          hoverFound = true;
        }
        if (hit && input.pointer.justPressed) {
          pump.handleControlAction(hit);
          if (pump.isPlayerNear) {
            this.player.triggerInteract(pump.x);
          }
          this._spawnInteractionSparks(pump.x, pump.y - 26);
          if (this.sfx) {
            this.sfx.playPumpEngage(pump.isActive);
          }
        }
      }
      if (canvasEl) {
        canvasEl.style.cursor = hoverFound ? 'pointer' : 'default';
      }

      // 5. Update interaction spark particles
      for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
        const s = this.sparks[i];
        s.vy += 320 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
        }
      }
    }

    render(ctx, elapsedTime) {
      this._renderPlatforms(ctx);
      this._renderLadders(ctx);

      for (let i = 0; i < this.pumps.length; i += 1) {
        this.pumps[i].render(ctx, elapsedTime);
      }

      this.player.render(ctx, elapsedTime);
      this._renderSparks(ctx);
    }

    _renderPlatforms(ctx) {
      const platforms = this.layout.platforms || [];
      ctx.save();

      for (let i = 0; i < platforms.length; i += 1) {
        const p = platforms[i];
        if (p.oneWay) {
          // Elevated forged iron catwalk
          ctx.fillStyle = '#2d2121';
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = '#5c433e';
          ctx.fillRect(p.x, p.y, p.w, 4);

          // Catwalk grate rivets
          ctx.fillStyle = '#8b6355';
          for (let rx = p.x + 14; rx < p.x + p.w - 8; rx += 28) {
            ctx.fillRect(rx, p.y + 8, 6, 4);
          }
          ctx.strokeStyle = '#181011';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(p.x, p.y, p.w, p.h);
        } else {
          // Solid basalt floor / block obstacle
          const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
          grad.addColorStop(0, '#332423');
          grad.addColorStop(1, '#191112');
          ctx.fillStyle = grad;
          ctx.fillRect(p.x, p.y, p.w, p.h);

          // Top stone lip highlight
          ctx.fillStyle = '#573c38';
          ctx.fillRect(p.x, p.y, p.w, 5);

          ctx.strokeStyle = '#120b0c';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(p.x, p.y, p.w, p.h);
        }
      }

      ctx.restore();
    }

    _renderLadders(ctx) {
      const ladders = this.layout.ladders || [];
      ctx.save();

      for (let i = 0; i < ladders.length; i += 1) {
        const lad = ladders[i];
        // Side rails
        ctx.strokeStyle = '#9a6842';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(lad.x + 5, lad.y);
        ctx.lineTo(lad.x + 5, lad.y + lad.h);
        ctx.moveTo(lad.x + lad.w - 5, lad.y);
        ctx.lineTo(lad.x + lad.w - 5, lad.y + lad.h);
        ctx.stroke();

        // Rungs
        ctx.strokeStyle = '#cf945f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let ry = lad.y + 14; ry < lad.y + lad.h - 6; ry += 20) {
          ctx.moveTo(lad.x + 6, ry);
          ctx.lineTo(lad.x + lad.w - 6, ry);
        }
        ctx.stroke();
      }

      ctx.restore();
    }

    _renderSparks(ctx) {
      ctx.save();
      for (let i = 0; i < this.sparks.length; i += 1) {
        const s = this.sparks[i];
        ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /**
   * Main Game class managing initialization, menu navigation, update, render, and requestAnimationFrame loop.
   */
  class Game {
    /**
     * @param {string} canvasId
     * @param {Object} [options]
     */
    constructor(canvasId, options = {}) {
      this.canvasId = canvasId;
      this.config = Object.assign({}, GAME_CONFIG, options);
      this.levels = LEVEL_MANIFEST;

      this.canvas = null;
      this.ctx = null;
      this.container = null;
      this.input = null;
      this.assets = new AssetManager();
      this.storage = new StorageManager(this.config.storageKey, this.config.totalLevels);
      this.sfx = new SoundFX();
      this.environment = null;
      this.scene = null;

      this.mode = 'menu'; // 'menu' | 'playing'
      this.activeMenuScreen = 'main-menu';
      this.currentLevelIndex = 0;
      this.isInitialized = false;
      this.isRunning = false;
      this.isPaused = false;
      this.hasFatalError = false;

      this.rafId = null;
      this.lastTimestamp = 0;
      this.elapsedTime = 0;
      this.fpsAccumulator = 0;
      this.fpsFrames = 0;
      this.currentFps = 0;

      this.ui = {};
      this.menuScreens = {};
      this._boundLoop = this._gameLoop.bind(this);
      this._boundResize = this._handleResize.bind(this);
      this._resizeObserver = null;
      this._screenTransitionTimer = null;
    }

    /**
     * Initializes DOM references, rendering context, input listeners, menu UI, and level state.
     */
    init() {
      try {
        this._cacheUIElements();

        this.canvas = document.getElementById(this.canvasId);
        if (!(this.canvas instanceof HTMLCanvasElement)) {
          throw new Error(`Canvas element "#${this.canvasId}" was not found.`);
        }

        const context = this.canvas.getContext('2d', { alpha: false });
        if (!context) {
          throw new Error('Unable to acquire a 2D Canvas rendering context.');
        }
        this.ctx = context;
        this.container = document.getElementById('game-container') || this.canvas.parentElement;

        this.input = new InputManager(
          this.canvas,
          this.config.logicalWidth,
          this.config.logicalHeight
        );
        this.input.attach();

        this.environment = new VolcanicEnvironment(
          this.config.logicalWidth,
          this.config.logicalHeight,
          this.config.emberCount,
          this.config.ashCount
        );

        this.assets.loadImage('emblem', 'assets/images/volcano-emblem.svg');

        this._buildLevelSelector();
        this._buildLevelGrid();
        this._bindUIEvents();
        this._applySettingsToUIAndEngine();

        this._handleResize();
        window.addEventListener('resize', this._boundResize);
        if (typeof ResizeObserver === 'function' && this.container) {
          this._resizeObserver = new ResizeObserver(this._boundResize);
          this._resizeObserver.observe(this.container);
        }

        this.selectLevel(this.storage.getHighestUnlockedLevel());
        this.enterMenu('main-menu', false);
        this.isInitialized = true;
      } catch (error) {
        this.handleError(error, 'Initialization');
      }
    }

    /**
     * Starts the requestAnimationFrame game loop.
     */
    start() {
      if (!this.isInitialized || this.hasFatalError || this.isRunning) {
        return;
      }
      this.isRunning = true;
      this.lastTimestamp = performance.now();
      this.rafId = window.requestAnimationFrame(this._boundLoop);
    }

    /**
     * Stops the animation loop cleanly.
     */
    stop() {
      this.isRunning = false;
      if (this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    /**
     * Opens the menu system at the specified screen with smooth transitions.
     * @param {'main-menu'|'level-select'|'how-to-play'|'settings'|'credits'} [screenName]
     * @param {boolean} [playSound]
     */
    enterMenu(screenName = 'main-menu', playSound = true) {
      if (this.hasFatalError) {
        return;
      }
      if (playSound) {
        this.sfx.playClick();
      }
      this.mode = 'menu';
      this.setPaused(false);
      if (this.canvas) {
        this.canvas.style.cursor = 'default';
      }
      document.body.classList.remove('mode-playing');
      document.body.classList.add('mode-menu');
      this._setStatus('Menu', 'status-ready');
      this._refreshProgressDisplays();
      this.showMenuScreen(screenName, false);
      this._handleResize();
    }

    /**
     * Transitions smoothly between menu screens.
     * @param {string} screenName
     * @param {boolean} [playSound]
     */
    showMenuScreen(screenName, playSound = true) {
      if (!this.menuScreens[screenName]) {
        return;
      }
      if (playSound) {
        this.sfx.playClick();
      }
      if (this._screenTransitionTimer !== null) {
        clearTimeout(this._screenTransitionTimer);
        this._screenTransitionTimer = null;
      }

      this.activeMenuScreen = screenName;
      if (screenName === 'level-select') {
        this._refreshLevelGrid();
      }
      if (screenName === 'settings' && this.ui.settingsFeedback) {
        this.ui.settingsFeedback.textContent = '';
      }

      const outgoing = [];
      Object.entries(this.menuScreens).forEach(([key, el]) => {
        if (!el) {
          return;
        }
        if (key === screenName) {
          el.hidden = false;
          el.classList.remove('is-active');
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              el.classList.add('is-active');
            });
          });
        } else if (!el.hidden) {
          el.classList.remove('is-active');
          outgoing.push(el);
        }
      });

      const hideDelay = this.storage.settings.reducedMotion ? 0 : 220;
      this._screenTransitionTimer = setTimeout(() => {
        outgoing.forEach((el) => {
          if (el !== this.menuScreens[this.activeMenuScreen]) {
            el.hidden = true;
          }
        });
        this._screenTransitionTimer = null;
      }, hideDelay);
    }

    /**
     * Launches the next unlocked chamber from the Main Menu Play button.
     */
    playFromMenu() {
      const targetLevel = this.storage.getHighestUnlockedLevel();
      this.startLevel(targetLevel);
    }

    /**
     * Enters gameplay mode for the requested unlocked level.
     * @param {number} levelNumber
     * @returns {boolean}
     */
    startLevel(levelNumber) {
      if (this.hasFatalError) {
        return false;
      }
      if (!this.storage.isUnlocked(levelNumber)) {
        this.sfx.playLocked();
        return false;
      }

      this.sfx.playClick();
      this.selectLevel(levelNumber);
      this.mode = 'playing';
      this.isPaused = false;
      this.elapsedTime = 0;
      this.lastTimestamp = performance.now();

      document.body.classList.remove('mode-menu');
      document.body.classList.add('mode-playing');

      if (this.ui.pauseOverlay) {
        this.ui.pauseOverlay.classList.add('hidden');
      }
      if (this.ui.btnPause) {
        this.ui.btnPause.textContent = 'Pause';
        this.ui.btnPause.setAttribute('aria-pressed', 'false');
      }

      this._setStatus('Active', 'status-ready');
      this._updateLevelUI();
      this._handleResize();
      return true;
    }

    /**
     * Switches between unlocked chambers and instantiates the reusable LevelScene.
     * @param {number} levelNumber 1-based level index (1..8)
     * @returns {boolean}
     */
    selectLevel(levelNumber) {
      const index = levelNumber - 1;
      if (index < 0 || index >= this.levels.length) {
        console.warn(`[Game] Ignored out-of-range level selection: ${levelNumber}`);
        return false;
      }
      if (!this.storage.isUnlocked(levelNumber)) {
        this.sfx.playLocked();
        return false;
      }
      this.currentLevelIndex = index;
      this.scene = new LevelScene(this.levels[index], this.sfx);
      this._updateLevelUI();
      return true;
    }

    /**
     * Marks the active chamber as completed and unlocks the next chamber.
     */
    completeCurrentLevel() {
      if (this.hasFatalError || this.mode !== 'playing') {
        return;
      }
      const currentLevel = this.levels[this.currentLevelIndex];
      this.storage.markCompleted(currentLevel.id);
      this.sfx.playComplete();
      this._refreshProgressDisplays();

      if (currentLevel.id < this.config.totalLevels) {
        this.selectLevel(currentLevel.id + 1);
      } else {
        this._updateLevelUI();
      }
    }

    /**
     * Resets the current chamber's simulation state, player position, and pumps.
     */
    reset() {
      if (this.hasFatalError) {
        return;
      }
      this.sfx.playClick();
      this.elapsedTime = 0;
      if (this.environment) {
        this.environment = new VolcanicEnvironment(
          this.config.logicalWidth,
          this.config.logicalHeight,
          this.config.emberCount,
          this.config.ashCount
        );
        this.environment.particlesEnabled = this.storage.settings.particles;
        this.environment.reducedMotion = this.storage.settings.reducedMotion;
      }
      this.scene = new LevelScene(this.levels[this.currentLevelIndex], this.sfx);
      if (this.isPaused) {
        this.setPaused(false);
      }
    }

    /**
     * Toggles or explicitly sets pause state.
     * @param {boolean} [paused]
     */
    setPaused(paused) {
      if (this.hasFatalError) {
        return;
      }
      if (this.mode !== 'playing' && paused !== false) {
        return;
      }

      this.isPaused = typeof paused === 'boolean' ? paused : !this.isPaused;
      if (!this.isPaused) {
        this.lastTimestamp = performance.now();
      }

      if (this.ui.pauseOverlay) {
        this.ui.pauseOverlay.classList.toggle('hidden', !this.isPaused);
      }
      if (this.ui.btnPause) {
        this.ui.btnPause.textContent = this.isPaused ? 'Resume' : 'Pause';
        this.ui.btnPause.setAttribute('aria-pressed', String(this.isPaused));
      }

      if (this.mode === 'playing') {
        this._setStatus(
          this.isPaused ? 'Paused' : 'Active',
          this.isPaused ? 'status-paused' : 'status-ready'
        );
      }
    }

    /**
     * Core frame update method.
     * @param {number} deltaTime Seconds elapsed since previous frame.
     */
    update(deltaTime) {
      if (this.hasFatalError) {
        return;
      }
      if (this.mode === 'playing' && this.isPaused) {
        if (this.input) {
          this.input.endFrame();
        }
        return;
      }

      this.elapsedTime += deltaTime;
      if (this.environment) {
        this.environment.update(deltaTime, this.elapsedTime);
      }

      if (this.mode === 'playing' && this.scene && this.input) {
        this.scene.update(deltaTime, this.input, this.canvas);
      }

      if (this.input) {
        this.input.endFrame();
      }
    }

    /**
     * Core frame render method.
     */
    render() {
      if (!this.ctx || this.hasFatalError) {
        return;
      }

      const ctx = this.ctx;
      const { logicalWidth, logicalHeight } = this.config;
      const levelData = this.levels[this.currentLevelIndex];

      ctx.save();

      if (this.mode === 'menu') {
        const coverScale = Math.max(
          this.canvas.width / logicalWidth,
          this.canvas.height / logicalHeight
        );
        const offsetX = (this.canvas.width - logicalWidth * coverScale) * 0.5;
        const offsetY = (this.canvas.height - logicalHeight * coverScale) * 0.5;
        ctx.setTransform(coverScale, 0, 0, coverScale, offsetX, offsetY);

        if (this.environment) {
          this.environment.render(ctx, this.elapsedTime, this.levels[0], { showGrid: false });
        }
      } else {
        const scaleX = this.canvas.width / logicalWidth;
        const scaleY = this.canvas.height / logicalHeight;
        ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

        if (this.environment) {
          this.environment.render(ctx, this.elapsedTime, levelData, { showGrid: true });
        }

        if (this.scene) {
          this.scene.render(ctx, this.elapsedTime);
        }

        this._renderChamberBanner(ctx, logicalWidth, levelData);
        this._renderPointerReticle(ctx);
      }

      ctx.restore();
    }

    /**
     * Cleans up observers, listeners, and loop handles.
     */
    destroy() {
      this.stop();
      window.removeEventListener('resize', this._boundResize);
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
        this._resizeObserver = null;
      }
      if (this.input) {
        this.input.detach();
      }
    }

    /**
     * Centralized error handler that safely halts the loop and notifies the player.
     * @param {unknown} error
     * @param {string} context
     */
    handleError(error, context = 'Runtime') {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[Magma Archimedes :: ${context}]`, error);

      this.hasFatalError = true;
      this.stop();
      this._setStatus('Error', 'status-error');

      const errorMessageEl = this.ui.errorMessage || document.getElementById('error-message');
      const errorBannerEl = this.ui.errorBanner || document.getElementById('error-banner');

      if (errorMessageEl) {
        errorMessageEl.textContent = `${context} failure: ${message}`;
      }
      if (errorBannerEl) {
        errorBannerEl.classList.remove('hidden');
      }
    }

    _gameLoop(timestamp) {
      if (!this.isRunning || this.hasFatalError) {
        return;
      }

      try {
        const rawDt = (timestamp - this.lastTimestamp) / 1000;
        this.lastTimestamp = timestamp;
        const deltaTime = Math.min(Math.max(rawDt, 0), this.config.maxDeltaTime);

        this._updateFps(rawDt);
        this.update(deltaTime);
        this.render();

        this.rafId = window.requestAnimationFrame(this._boundLoop);
      } catch (error) {
        this.handleError(error, 'Game Loop');
      }
    }

    _updateFps(rawDt) {
      if (rawDt <= 0) {
        return;
      }
      this.fpsAccumulator += rawDt;
      this.fpsFrames += 1;

      if (this.fpsAccumulator >= 0.5) {
        this.currentFps = Math.round(this.fpsFrames / this.fpsAccumulator);
        this.fpsAccumulator = 0;
        this.fpsFrames = 0;

        if (this.ui.hudFps) {
          this.ui.hudFps.textContent = String(this.currentFps);
        }
      }
    }

    _handleResize() {
      if (!this.canvas || !this.container) {
        return;
      }
      try {
        const rect = this.container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
          return;
        }
        const dpr = Math.min(window.devicePixelRatio || 1, this.config.maxDevicePixelRatio);
        const targetWidth = Math.round(rect.width * dpr);
        const targetHeight = Math.round(rect.height * dpr);

        if (this.canvas.width !== targetWidth || this.canvas.height !== targetHeight) {
          this.canvas.width = targetWidth;
          this.canvas.height = targetHeight;
        }
      } catch (error) {
        this.handleError(error, 'Canvas Resize');
      }
    }

    _renderChamberBanner(ctx, width, levelData) {
      ctx.save();

      const bannerW = 650;
      const bannerH = 44;
      const bannerX = (width - bannerW) * 0.5;
      const bannerY = 14;
      const activePumps = this.scene
        ? this.scene.pumps.filter((p) => p.isActive).length
        : 0;
      const totalPumps = this.scene ? this.scene.pumps.length : 0;

      ctx.fillStyle = 'rgba(14, 9, 10, 0.84)';
      ctx.strokeStyle = 'rgba(255, 130, 56, 0.42)';
      ctx.lineWidth = 1.25;
      this._drawRoundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = GAME_CONFIG.palette.accentGold;
      ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(`CH ${levelData.id}/${this.config.totalLevels}`, bannerX + 16, bannerY + 22);

      ctx.fillStyle = GAME_CONFIG.palette.textPrimary;
      ctx.font = '700 15px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(levelData.name, bannerX + 86, bannerY + 22);

      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255, 200, 145, 0.82)';
      ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(
        `Pumps: ${activePumps}/${totalPumps}  |  WASD/Arrows: Move  •  E / Click: Pump`,
        bannerX + bannerW - 16,
        bannerY + 22
      );

      ctx.restore();
    }

    _renderPointerReticle(ctx) {
      if (!this.input || !this.input.pointer.inside) {
        return;
      }
      const { x, y, pressed } = this.input.pointer;
      ctx.save();
      ctx.strokeStyle = pressed ? GAME_CONFIG.palette.magmaCore : 'rgba(255, 190, 120, 0.5)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(x, y, pressed ? 8 : 11, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = GAME_CONFIG.palette.magmaSurface;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawRoundedRect(ctx, x, y, width, height, radius) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }

    _cacheUIElements() {
      this.ui = {
        hudLevel: document.getElementById('hud-level'),
        hudStatus: document.getElementById('hud-status'),
        hudFps: document.getElementById('hud-fps'),
        fpsPill: document.getElementById('fps-pill'),
        btnMenu: document.getElementById('btn-menu'),
        btnPause: document.getElementById('btn-pause'),
        btnResume: document.getElementById('btn-resume'),
        btnPauseMenu: document.getElementById('btn-pause-menu'),
        btnReset: document.getElementById('btn-reset'),
        btnReload: document.getElementById('btn-reload'),
        btnCompleteLevel: document.getElementById('btn-complete-level'),
        pauseOverlay: document.getElementById('pause-overlay'),
        errorBanner: document.getElementById('error-banner'),
        errorMessage: document.getElementById('error-message'),
        levelSelector: document.getElementById('level-selector'),
        levelGrid: document.getElementById('level-grid'),
        menuProgressSummary: document.getElementById('menu-progress-summary'),
        btnPlayGame: document.getElementById('btn-play-game'),
        btnLevelSelect: document.getElementById('btn-level-select'),
        btnHowToPlay: document.getElementById('btn-how-to-play'),
        btnSettings: document.getElementById('btn-settings'),
        btnCredits: document.getElementById('btn-credits'),
        settingParticles: document.getElementById('setting-particles'),
        settingSound: document.getElementById('setting-sound'),
        settingFps: document.getElementById('setting-fps'),
        settingReducedMotion: document.getElementById('setting-reduced-motion'),
        btnResetProgress: document.getElementById('btn-reset-progress'),
        settingsFeedback: document.getElementById('settings-feedback')
      };

      this.menuScreens = {
        'main-menu': document.getElementById('screen-main-menu'),
        'level-select': document.getElementById('screen-level-select'),
        'how-to-play': document.getElementById('screen-how-to-play'),
        'settings': document.getElementById('screen-settings'),
        'credits': document.getElementById('screen-credits')
      };
    }

    _buildLevelSelector() {
      if (!this.ui.levelSelector) {
        return;
      }
      this.ui.levelSelector.innerHTML = '';
      this.levels.forEach((level) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'level-btn';
        button.textContent = String(level.id);
        button.dataset.levelId = String(level.id);
        button.addEventListener('click', () => {
          if (this.selectLevel(level.id)) {
            this.sfx.playClick();
          }
        });
        this.ui.levelSelector.appendChild(button);
      });
    }

    _buildLevelGrid() {
      if (!this.ui.levelGrid) {
        return;
      }
      this.ui.levelGrid.innerHTML = '';
      this.levels.forEach((level) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'level-card';
        card.setAttribute('role', 'listitem');
        card.dataset.levelId = String(level.id);
        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-num">CHAMBER ${String(level.id).padStart(2, '0')}</span>
            <span class="level-state-badge"></span>
          </div>
          <div class="level-card-name">${level.name}</div>
          <div class="level-card-meta">${level.ambientTempC} °C • ${level.magmaDensity.toFixed(2)} g/cm³</div>
        `;
        card.addEventListener('click', () => {
          this.startLevel(level.id);
        });
        this.ui.levelGrid.appendChild(card);
      });
      this._refreshLevelGrid();
    }

    _refreshLevelGrid() {
      if (!this.ui.levelGrid) {
        return;
      }
      const cards = this.ui.levelGrid.querySelectorAll('.level-card');
      cards.forEach((card) => {
        const levelId = Number(card.dataset.levelId);
        const completed = this.storage.isCompleted(levelId);
        const unlocked = this.storage.isUnlocked(levelId);
        const badge = card.querySelector('.level-state-badge');

        card.classList.remove('state-completed', 'state-unlocked', 'state-locked');

        if (completed) {
          card.classList.add('state-completed');
          card.disabled = false;
          card.setAttribute('aria-disabled', 'false');
          card.title = `Chamber ${levelId}: Completed — Click to replay`;
          if (badge) {
            badge.textContent = '✓ Completed';
          }
        } else if (unlocked) {
          card.classList.add('state-unlocked');
          card.disabled = false;
          card.setAttribute('aria-disabled', 'false');
          card.title = `Chamber ${levelId}: Unlocked — Click to enter`;
          if (badge) {
            badge.textContent = '▶ Unlocked';
          }
        } else {
          card.classList.add('state-locked');
          card.disabled = true;
          card.setAttribute('aria-disabled', 'true');
          card.title = `Chamber ${levelId}: Complete Chamber ${levelId - 1} to unlock`;
          if (badge) {
            badge.textContent = '🔒 Locked';
          }
        }
      });
    }

    _refreshProgressDisplays() {
      const completedCount = this.storage.completedLevels.size;
      if (this.ui.menuProgressSummary) {
        this.ui.menuProgressSummary.textContent = `${completedCount} of ${this.config.totalLevels} Chambers Completed`;
      }
      if (this.ui.btnPlayGame) {
        const label = completedCount > 0 && completedCount < this.config.totalLevels
          ? `Continue (Chamber ${this.storage.getHighestUnlockedLevel()})`
          : 'Play Game';
        const spans = this.ui.btnPlayGame.querySelectorAll('span');
        if (spans.length >= 2) {
          spans[1].textContent = label;
        }
      }
      this._refreshLevelGrid();
      this._updateLevelUI();
    }

    _updateLevelUI() {
      const currentLevel = this.levels[this.currentLevelIndex];
      if (this.ui.hudLevel) {
        this.ui.hudLevel.textContent = `${currentLevel.id} / ${this.config.totalLevels}`;
      }
      if (this.ui.btnCompleteLevel) {
        const done = this.storage.isCompleted(currentLevel.id);
        this.ui.btnCompleteLevel.disabled = done;
        this.ui.btnCompleteLevel.textContent = done ? 'Chamber Completed ✓' : 'Complete Chamber';
      }
      if (this.ui.levelSelector) {
        const buttons = this.ui.levelSelector.querySelectorAll('.level-btn');
        buttons.forEach((btn) => {
          const levelId = Number(btn.dataset.levelId);
          const isActive = levelId === currentLevel.id;
          const isUnlocked = this.storage.isUnlocked(levelId);
          const isCompleted = this.storage.isCompleted(levelId);

          btn.classList.toggle('active', isActive);
          btn.classList.toggle('is-completed', isCompleted);
          btn.classList.toggle('is-locked', !isUnlocked);
          btn.disabled = !isUnlocked;
          btn.setAttribute('aria-current', isActive ? 'true' : 'false');
          btn.title = isUnlocked
            ? `Chamber ${levelId}: ${this.levels[levelId - 1].name}${isCompleted ? ' (Completed)' : ''}`
            : `Chamber ${levelId}: Locked (Complete Chamber ${levelId - 1})`;
        });
      }
    }

    _applySettingsToUIAndEngine() {
      const s = this.storage.settings;
      if (this.ui.settingParticles) {
        this.ui.settingParticles.checked = s.particles;
      }
      if (this.ui.settingSound) {
        this.ui.settingSound.checked = s.sound;
      }
      if (this.ui.settingFps) {
        this.ui.settingFps.checked = s.showFps;
      }
      if (this.ui.settingReducedMotion) {
        this.ui.settingReducedMotion.checked = s.reducedMotion;
      }

      if (this.environment) {
        this.environment.particlesEnabled = s.particles;
        this.environment.reducedMotion = s.reducedMotion;
      }
      this.sfx.setEnabled(s.sound);
      if (this.ui.fpsPill) {
        this.ui.fpsPill.classList.toggle('is-hidden', !s.showFps);
      }
      document.body.classList.toggle('reduced-motion', s.reducedMotion);
    }

    _bindUIEvents() {
      if (this.ui.btnPlayGame) {
        this.ui.btnPlayGame.addEventListener('click', () => this.playFromMenu());
      }
      if (this.ui.btnLevelSelect) {
        this.ui.btnLevelSelect.addEventListener('click', () => this.showMenuScreen('level-select'));
      }
      if (this.ui.btnHowToPlay) {
        this.ui.btnHowToPlay.addEventListener('click', () => this.showMenuScreen('how-to-play'));
      }
      if (this.ui.btnSettings) {
        this.ui.btnSettings.addEventListener('click', () => this.showMenuScreen('settings'));
      }
      if (this.ui.btnCredits) {
        this.ui.btnCredits.addEventListener('click', () => this.showMenuScreen('credits'));
      }

      document.querySelectorAll('[data-nav-target]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-nav-target');
          if (target) {
            this.showMenuScreen(target);
          }
        });
      });

      if (this.ui.settingParticles) {
        this.ui.settingParticles.addEventListener('change', (e) => {
          this.storage.settings.particles = Boolean(e.target.checked);
          this.storage.save();
          this._applySettingsToUIAndEngine();
          this.sfx.playClick();
        });
      }
      if (this.ui.settingSound) {
        this.ui.settingSound.addEventListener('change', (e) => {
          this.storage.settings.sound = Boolean(e.target.checked);
          this.storage.save();
          this._applySettingsToUIAndEngine();
          this.sfx.playClick();
        });
      }
      if (this.ui.settingFps) {
        this.ui.settingFps.addEventListener('change', (e) => {
          this.storage.settings.showFps = Boolean(e.target.checked);
          this.storage.save();
          this._applySettingsToUIAndEngine();
          this.sfx.playClick();
        });
      }
      if (this.ui.settingReducedMotion) {
        this.ui.settingReducedMotion.addEventListener('change', (e) => {
          this.storage.settings.reducedMotion = Boolean(e.target.checked);
          this.storage.save();
          this._applySettingsToUIAndEngine();
          this.sfx.playClick();
        });
      }
      if (this.ui.btnResetProgress) {
        this.ui.btnResetProgress.addEventListener('click', () => {
          this.storage.resetProgress();
          this.selectLevel(1);
          this._refreshProgressDisplays();
          this.sfx.playClick();
          if (this.ui.settingsFeedback) {
            this.ui.settingsFeedback.textContent = 'Progress reset to Chamber 1.';
          }
        });
      }

      if (this.ui.btnMenu) {
        this.ui.btnMenu.addEventListener('click', () => this.enterMenu('main-menu'));
      }
      if (this.ui.btnPause) {
        this.ui.btnPause.addEventListener('click', () => this.setPaused());
      }
      if (this.ui.btnResume) {
        this.ui.btnResume.addEventListener('click', () => this.setPaused(false));
      }
      if (this.ui.btnPauseMenu) {
        this.ui.btnPauseMenu.addEventListener('click', () => this.enterMenu('main-menu'));
      }
      if (this.ui.btnReset) {
        this.ui.btnReset.addEventListener('click', () => this.reset());
      }
      if (this.ui.btnCompleteLevel) {
        this.ui.btnCompleteLevel.addEventListener('click', () => this.completeCurrentLevel());
      }
      if (this.ui.btnReload) {
        this.ui.btnReload.addEventListener('click', () => window.location.reload());
      }

      window.addEventListener('keydown', (event) => {
        if (event.code === 'Escape') {
          if (this.mode === 'menu' && this.activeMenuScreen !== 'main-menu') {
            this.showMenuScreen('main-menu');
          } else if (this.mode === 'playing') {
            this.setPaused();
          }
          return;
        }

        if (this.mode !== 'playing') {
          return;
        }
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
          event.preventDefault();
        }
        if (event.code === 'Space' && event.target === document.body) {
          event.preventDefault();
          this.setPaused();
        } else if (event.code === 'KeyP') {
          this.setPaused();
        } else if (event.code === 'KeyR') {
          this.reset();
        }
      });
    }

    _setStatus(label, statusClass) {
      if (!this.ui.hudStatus) {
        return;
      }
      this.ui.hudStatus.textContent = label;
      this.ui.hudStatus.className = `telemetry-value ${statusClass}`;
    }
  }

  // Expose classes for debugging and future modular expansion
  global.MagmaArchimedes = {
    Game,
    Player,
    ArchimedesPump,
    LevelScene,
    StorageManager,
    SoundFX,
    AssetManager,
    InputManager,
    VolcanicEnvironment,
    GAME_CONFIG,
    LEVEL_MANIFEST
  };

  // Bootstrap application once DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    const game = new Game('game-canvas');
    global.magmaGame = game;

    window.addEventListener('error', (event) => {
      if (!game.hasFatalError) {
        game.handleError(event.error || event.message, 'Uncaught Exception');
      }
    });

    window.addEventListener('unhandledrejection', (event) => {
      if (!game.hasFatalError) {
        game.handleError(event.reason || 'Unhandled Promise rejection', 'Async Error');
      }
    });

    game.init();
    game.start();
  });
})(window);
