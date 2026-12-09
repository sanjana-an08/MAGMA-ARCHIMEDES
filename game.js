/**
 * Magma Archimedes — Core Engine, Player, Archimedes Screw Pumps & Water Parcel Simulation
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
    maxDeltaTime: 0.05,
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
      waterDeep: '#0369a1',
      waterMid: '#0ea5e9',
      waterBright: '#7dd3fc',
      waterFoam: '#e0f2fe',
      gridLine: 'rgba(255, 168, 92, 0.14)',
      textPrimary: '#f7efe8',
      textSecondary: '#c7b2a6',
      accentGold: '#ffd166'
    }
  });

  /**
   * Reusable 8-level chamber manifest.
   * Includes configurable water physics, platforms, ladders, pumps, and cisterns per level.
   */
  const LEVEL_MANIFEST = Object.freeze([
    {
      id: 1,
      name: 'Basalt Threshold',
      subtitle: 'Introduction to Magma Displacement',
      magmaDensity: 2.6,
      magmaBaseHeight: 0.80,
      ambientTempC: 940,
      tint: '#ff6d24',
      waterPhysics: {
        gravity: 580,
        parcelVolume: 10,
        parcelRadius: 8.5,
        reservoirParcels: 13,
        spiralCarryFactor: 1.0,
        parcelRestitution: 0.24,
        buoyancyDrag: 6.0,
        targetCisternVolume: 100
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 540 },
        spawn: { x: 640, y: 540 },
        platforms: [
          { x: 136, y: 540, w: 1008, h: 40, oneWay: false },
          { x: 350, y: 472, w: 100, h: 68, oneWay: false },
          { x: 510, y: 396, w: 260, h: 20, oneWay: true }
        ],
        ladders: [
          { x: 530, y: 396, w: 42, h: 144 }
        ],
        pumps: [
          {
            id: 'p1-main',
            label: 'Intake Screw A',
            x: 840,
            y: 540,
            angleDeg: -34,
            length: 195,
            requiredDirection: 'CW',
            minLiftRpm: 22,
            optimalRpmMin: 40,
            optimalRpmMax: 72,
            maxRpm: 95,
            torqueAccel: 13,
            damping: 2.8,
            pitchTurns: 4.5,
            cisternBottomY: 540
          }
        ]
      }
    },
    {
      id: 2,
      name: 'Obsidian Locks',
      subtitle: 'Counterweight & Equilibrium',
      magmaDensity: 2.75,
      magmaBaseHeight: 0.79,
      ambientTempC: 985,
      tint: '#ff7a29',
      waterPhysics: {
        gravity: 600,
        parcelVolume: 10,
        parcelRadius: 8.5,
        reservoirParcels: 13,
        spiralCarryFactor: 1.0,
        parcelRestitution: 0.22,
        buoyancyDrag: 6.2,
        targetCisternVolume: 100
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 534 },
        spawn: { x: 640, y: 534 },
        platforms: [
          { x: 136, y: 534, w: 1008, h: 42, oneWay: false },
          { x: 200, y: 408, w: 285, h: 20, oneWay: true },
          { x: 790, y: 408, w: 280, h: 20, oneWay: true },
          { x: 575, y: 472, w: 130, h: 62, oneWay: false }
        ],
        ladders: [
          { x: 410, y: 408, w: 42, h: 126 },
          { x: 810, y: 408, w: 42, h: 126 }
        ],
        pumps: [
          {
            id: 'p2-west',
            label: 'West Lock Screw',
            x: 270,
            y: 408,
            angleDeg: -34,
            length: 180,
            requiredDirection: 'CW',
            minLiftRpm: 24,
            optimalRpmMin: 42,
            optimalRpmMax: 74,
            maxRpm: 95,
            torqueAccel: 13,
            damping: 2.9,
            pitchTurns: 4.5,
            cisternBottomY: 408
          },
          {
            id: 'p2-east',
            label: 'East Lock Screw',
            x: 990,
            y: 534,
            angleDeg: -146,
            length: 185,
            requiredDirection: 'CCW',
            minLiftRpm: 26,
            optimalRpmMin: 45,
            optimalRpmMax: 78,
            maxRpm: 100,
            torqueAccel: 13,
            damping: 3.0,
            pitchTurns: 5,
            cisternBottomY: 534
          }
        ]
      }
    },
    {
      id: 3,
      name: 'Pumice Caldera',
      subtitle: 'Low-Density Buoyancy Channels',
      magmaDensity: 2.5,
      magmaBaseHeight: 0.78,
      ambientTempC: 1020,
      tint: '#ff8a33',
      waterPhysics: {
        gravity: 560,
        parcelVolume: 12,
        parcelRadius: 9,
        reservoirParcels: 12,
        spiralCarryFactor: 1.08,
        parcelRestitution: 0.28,
        buoyancyDrag: 5.5,
        targetCisternVolume: 120
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 530 },
        spawn: { x: 520, y: 530 },
        platforms: [
          { x: 136, y: 530, w: 1008, h: 42, oneWay: false },
          { x: 430, y: 390, w: 495, h: 22, oneWay: true },
          { x: 460, y: 465, w: 72, h: 65, oneWay: false },
          { x: 890, y: 465, w: 72, h: 65, oneWay: false }
        ],
        ladders: [
          { x: 618, y: 390, w: 44, h: 140 }
        ],
        pumps: [
          {
            id: 'p3-left',
            label: 'Caldera West',
            x: 225,
            y: 530,
            angleDeg: -36,
            length: 185,
            requiredDirection: 'CCW',
            minLiftRpm: 25,
            optimalRpmMin: 44,
            optimalRpmMax: 76,
            maxRpm: 100,
            torqueAccel: 14,
            damping: 3.0,
            pitchTurns: 4,
            cisternBottomY: 530
          },
          {
            id: 'p3-top',
            label: 'Crest Siphon',
            x: 715,
            y: 390,
            angleDeg: -32,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 28,
            optimalRpmMin: 48,
            optimalRpmMax: 80,
            maxRpm: 105,
            torqueAccel: 14,
            damping: 3.1,
            pitchTurns: 5,
            cisternBottomY: 390
          }
        ]
      }
    },
    {
      id: 4,
      name: 'Sulfur Sluice',
      subtitle: 'Thermal Uplift & Pressure Gates',
      magmaDensity: 2.9,
      magmaBaseHeight: 0.79,
      ambientTempC: 1080,
      tint: '#ff9d2e',
      waterPhysics: {
        gravity: 620,
        parcelVolume: 12,
        parcelRadius: 8.5,
        reservoirParcels: 13,
        spiralCarryFactor: 0.98,
        parcelRestitution: 0.22,
        buoyancyDrag: 6.4,
        targetCisternVolume: 120
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 534 },
        spawn: { x: 230, y: 416 },
        platforms: [
          { x: 136, y: 534, w: 1008, h: 42, oneWay: false },
          { x: 165, y: 416, w: 300, h: 20, oneWay: true },
          { x: 495, y: 332, w: 325, h: 20, oneWay: true },
          { x: 835, y: 432, w: 270, h: 20, oneWay: true },
          { x: 560, y: 472, w: 160, h: 62, oneWay: false }
        ],
        ladders: [
          { x: 405, y: 416, w: 42, h: 118 },
          { x: 525, y: 332, w: 42, h: 202 }
        ],
        pumps: [
          {
            id: 'p4-sluice-a',
            label: 'Sulfur Lift A',
            x: 615,
            y: 332,
            angleDeg: -34,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 30,
            optimalRpmMin: 50,
            optimalRpmMax: 82,
            maxRpm: 105,
            torqueAccel: 13.5,
            damping: 3.2,
            pitchTurns: 5.5,
            cisternBottomY: 332
          },
          {
            id: 'p4-sluice-b',
            label: 'Sluice Drain B',
            x: 970,
            y: 534,
            angleDeg: -145,
            length: 185,
            requiredDirection: 'CCW',
            minLiftRpm: 30,
            optimalRpmMin: 50,
            optimalRpmMax: 82,
            maxRpm: 105,
            torqueAccel: 13.5,
            damping: 3.2,
            pitchTurns: 5.5,
            cisternBottomY: 534
          }
        ]
      }
    },
    {
      id: 5,
      name: 'Andesite Vault',
      subtitle: 'Submerged Lever Mechanics',
      magmaDensity: 3.05,
      magmaBaseHeight: 0.78,
      ambientTempC: 1125,
      tint: '#ff5722',
      waterPhysics: {
        gravity: 640,
        parcelVolume: 15,
        parcelRadius: 9,
        reservoirParcels: 12,
        spiralCarryFactor: 0.96,
        parcelRestitution: 0.2,
        buoyancyDrag: 6.5,
        targetCisternVolume: 120
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 530 },
        spawn: { x: 640, y: 530 },
        platforms: [
          { x: 136, y: 530, w: 1008, h: 42, oneWay: false },
          { x: 170, y: 378, w: 245, h: 20, oneWay: true },
          { x: 865, y: 378, w: 245, h: 20, oneWay: true },
          { x: 455, y: 296, w: 395, h: 20, oneWay: true },
          { x: 430, y: 465, w: 72, h: 65, oneWay: false },
          { x: 750, y: 465, w: 72, h: 65, oneWay: false }
        ],
        ladders: [
          { x: 255, y: 378, w: 42, h: 152 },
          { x: 475, y: 296, w: 42, h: 234 },
          { x: 975, y: 378, w: 42, h: 152 }
        ],
        pumps: [
          {
            id: 'p5-vault-w',
            label: 'Vault Screw W',
            x: 205,
            y: 530,
            angleDeg: -35,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 32,
            optimalRpmMin: 52,
            optimalRpmMax: 85,
            maxRpm: 110,
            torqueAccel: 14,
            damping: 3.3,
            pitchTurns: 5,
            cisternBottomY: 530
          },
          {
            id: 'p5-vault-c',
            label: 'Crown Screw',
            x: 645,
            y: 296,
            angleDeg: -33,
            length: 170,
            requiredDirection: 'CCW',
            minLiftRpm: 34,
            optimalRpmMin: 55,
            optimalRpmMax: 88,
            maxRpm: 115,
            torqueAccel: 14.5,
            damping: 3.4,
            pitchTurns: 6,
            cisternBottomY: 296
          },
          {
            id: 'p5-vault-e',
            label: 'Vault Screw E',
            x: 1045,
            y: 530,
            angleDeg: -145,
            length: 175,
            requiredDirection: 'CCW',
            minLiftRpm: 32,
            optimalRpmMin: 52,
            optimalRpmMax: 85,
            maxRpm: 110,
            torqueAccel: 14,
            damping: 3.3,
            pitchTurns: 5,
            cisternBottomY: 530
          }
        ]
      }
    },
    {
      id: 6,
      name: 'Pyroclast Conduit',
      subtitle: 'Multi-Chamber Fluid Transfer',
      magmaDensity: 3.15,
      magmaBaseHeight: 0.78,
      ambientTempC: 1170,
      tint: '#f4511e',
      waterPhysics: {
        gravity: 660,
        parcelVolume: 15,
        parcelRadius: 8.5,
        reservoirParcels: 13,
        spiralCarryFactor: 0.94,
        parcelRestitution: 0.22,
        buoyancyDrag: 6.8,
        targetCisternVolume: 135
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 530 },
        spawn: { x: 220, y: 530 },
        platforms: [
          { x: 136, y: 530, w: 1008, h: 42, oneWay: false },
          { x: 185, y: 432, w: 270, h: 20, oneWay: true },
          { x: 485, y: 364, w: 320, h: 20, oneWay: true },
          { x: 805, y: 296, w: 332, h: 20, oneWay: true },
          { x: 640, y: 472, w: 96, h: 58, oneWay: false }
        ],
        ladders: [
          { x: 350, y: 432, w: 42, h: 98 },
          { x: 515, y: 364, w: 42, h: 166 },
          { x: 830, y: 296, w: 42, h: 234 }
        ],
        pumps: [
          {
            id: 'p6-stage1',
            label: 'Conduit Stage 1',
            x: 260,
            y: 432,
            angleDeg: -36,
            length: 170,
            requiredDirection: 'CW',
            minLiftRpm: 32,
            optimalRpmMin: 52,
            optimalRpmMax: 84,
            maxRpm: 110,
            torqueAccel: 14.5,
            damping: 3.3,
            pitchTurns: 5,
            cisternBottomY: 432
          },
          {
            id: 'p6-stage2',
            label: 'Conduit Stage 2',
            x: 615,
            y: 364,
            angleDeg: -36,
            length: 170,
            requiredDirection: 'CCW',
            minLiftRpm: 35,
            optimalRpmMin: 56,
            optimalRpmMax: 88,
            maxRpm: 115,
            torqueAccel: 15,
            damping: 3.4,
            pitchTurns: 5.5,
            cisternBottomY: 364
          },
          {
            id: 'p6-stage3',
            label: 'Conduit Stage 3',
            x: 940,
            y: 296,
            angleDeg: -34,
            length: 168,
            requiredDirection: 'CW',
            minLiftRpm: 38,
            optimalRpmMin: 60,
            optimalRpmMax: 92,
            maxRpm: 120,
            torqueAccel: 15.5,
            damping: 3.5,
            pitchTurns: 6,
            cisternBottomY: 296
          }
        ]
      }
    },
    {
      id: 7,
      name: 'Tectonic Crucible',
      subtitle: 'High-Viscosity Mantle Currents',
      magmaDensity: 3.3,
      magmaBaseHeight: 0.77,
      ambientTempC: 1210,
      tint: '#ff3d1f',
      waterPhysics: {
        gravity: 680,
        parcelVolume: 15,
        parcelRadius: 8.5,
        reservoirParcels: 14,
        spiralCarryFactor: 0.9,
        parcelRestitution: 0.2,
        buoyancyDrag: 7.0,
        targetCisternVolume: 150
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 526 },
        spawn: { x: 640, y: 366 },
        platforms: [
          { x: 136, y: 526, w: 1008, h: 44, oneWay: false },
          { x: 175, y: 404, w: 240, h: 20, oneWay: true },
          { x: 475, y: 366, w: 400, h: 20, oneWay: true },
          { x: 880, y: 404, w: 225, h: 20, oneWay: true },
          { x: 450, y: 466, w: 72, h: 60, oneWay: false },
          { x: 740, y: 466, w: 72, h: 60, oneWay: false }
        ],
        ladders: [
          { x: 240, y: 404, w: 42, h: 122 },
          { x: 618, y: 366, w: 44, h: 160 },
          { x: 995, y: 404, w: 42, h: 122 }
        ],
        pumps: [
          {
            id: 'p7-left',
            label: 'Crucible Left',
            x: 240,
            y: 526,
            angleDeg: -35,
            length: 180,
            requiredDirection: 'CCW',
            minLiftRpm: 36,
            optimalRpmMin: 58,
            optimalRpmMax: 90,
            maxRpm: 118,
            torqueAccel: 15,
            damping: 3.6,
            pitchTurns: 5.5,
            cisternBottomY: 526
          },
          {
            id: 'p7-mid',
            label: 'Mantle Pump',
            x: 680,
            y: 366,
            angleDeg: -34,
            length: 172,
            requiredDirection: 'CW',
            minLiftRpm: 36,
            optimalRpmMin: 58,
            optimalRpmMax: 90,
            maxRpm: 118,
            torqueAccel: 15,
            damping: 3.6,
            pitchTurns: 6,
            cisternBottomY: 366
          },
          {
            id: 'p7-right',
            label: 'Crucible Right',
            x: 1020,
            y: 526,
            angleDeg: -145,
            length: 180,
            requiredDirection: 'CW',
            minLiftRpm: 36,
            optimalRpmMin: 58,
            optimalRpmMax: 90,
            maxRpm: 118,
            torqueAccel: 15,
            damping: 3.6,
            pitchTurns: 5.5,
            cisternBottomY: 526
          }
        ]
      }
    },
    {
      id: 8,
      name: 'Archimedes Core',
      subtitle: 'Grand Mantle Equilibrium',
      magmaDensity: 3.5,
      magmaBaseHeight: 0.77,
      ambientTempC: 1265,
      tint: '#ffb300',
      waterPhysics: {
        gravity: 700,
        parcelVolume: 15,
        parcelRadius: 8.5,
        reservoirParcels: 15,
        spiralCarryFactor: 0.88,
        parcelRestitution: 0.18,
        buoyancyDrag: 7.2,
        targetCisternVolume: 165
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 526 },
        spawn: { x: 640, y: 526 },
        platforms: [
          { x: 136, y: 526, w: 1008, h: 44, oneWay: false },
          { x: 185, y: 392, w: 265, h: 20, oneWay: true },
          { x: 820, y: 392, w: 275, h: 20, oneWay: true },
          { x: 485, y: 298, w: 380, h: 22, oneWay: true },
          { x: 430, y: 462, w: 74, h: 64, oneWay: false },
          { x: 776, y: 462, w: 74, h: 64, oneWay: false }
        ],
        ladders: [
          { x: 355, y: 392, w: 42, h: 134 },
          { x: 515, y: 298, w: 42, h: 228 },
          { x: 880, y: 392, w: 42, h: 134 }
        ],
        pumps: [
          {
            id: 'p8-west',
            label: 'Core West Screw',
            x: 245,
            y: 392,
            angleDeg: -36,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 38,
            optimalRpmMin: 60,
            optimalRpmMax: 95,
            maxRpm: 122,
            torqueAccel: 16,
            damping: 3.7,
            pitchTurns: 6,
            cisternBottomY: 392
          },
          {
            id: 'p8-apex',
            label: 'Archimedes Apex',
            x: 660,
            y: 298,
            angleDeg: -33,
            length: 175,
            requiredDirection: 'CCW',
            minLiftRpm: 40,
            optimalRpmMin: 64,
            optimalRpmMax: 98,
            maxRpm: 125,
            torqueAccel: 16,
            damping: 3.8,
            pitchTurns: 6.5,
            cisternBottomY: 298
          },
          {
            id: 'p8-east',
            label: 'Core East Screw',
            x: 1020,
            y: 392,
            angleDeg: -144,
            length: 175,
            requiredDirection: 'CCW',
            minLiftRpm: 38,
            optimalRpmMin: 60,
            optimalRpmMax: 95,
            maxRpm: 122,
            torqueAccel: 16,
            damping: 3.7,
            pitchTurns: 6,
            cisternBottomY: 392
          }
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
   * Zero-dependency Web Audio synthesizer for UI, gear rotation, water splash, and chime feedback.
   */
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this._lastWaterSoundAt = 0;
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
        // Ignore
      }
    }

    playClick() {
      this.playTone(340, 0.06, 'triangle', 0.05);
    }

    playPumpGrip(gripped) {
      if (gripped) {
        this.playTone(185, 0.07, 'square', 0.035);
        setTimeout(() => this.playTone(290, 0.09, 'triangle', 0.05), 45);
      } else {
        this.playTone(240, 0.06, 'triangle', 0.04);
        setTimeout(() => this.playTone(150, 0.08, 'triangle', 0.035), 40);
      }
    }

    playGearTick(speedRatio, wrongDirection) {
      try {
        const ctx = this._ensureContext();
        if (!ctx) {
          return;
        }
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (wrongDirection) {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(82 + speedRatio * 34, now);
          osc.frequency.exponentialRampToValueAtTime(52, now + 0.045);
          gain.gain.setValueAtTime(0.025 + speedRatio * 0.02, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
        } else {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(125 + speedRatio * 75, now);
          osc.frequency.exponentialRampToValueAtTime(70, now + 0.035);
          gain.gain.setValueAtTime(0.02 + speedRatio * 0.022, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
        }

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } catch (_) {
        // Ignore
      }
    }

    playSplash(intensity = 1) {
      const nowMs = performance.now();
      if (nowMs - this._lastWaterSoundAt < 90) {
        return;
      }
      this._lastWaterSoundAt = nowMs;
      const base = 440 + Math.random() * 240;
      this.playTone(base, 0.09, 'sine', Math.min(0.045, 0.022 * intensity));
      setTimeout(() => this.playTone(base * 1.32, 0.07, 'sine', 0.015), 28);
    }

    playLocked() {
      this.playTone(130, 0.11, 'sawtooth', 0.04);
    }

    playComplete() {
      this.playTone(440, 0.12, 'triangle', 0.06);
      setTimeout(() => this.playTone(587.33, 0.18, 'triangle', 0.06), 75);
      setTimeout(() => this.playTone(783.99, 0.22, 'sine', 0.05), 160);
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
        justPressed: false,
        justReleased: false,
        wheelDelta: 0
      };

      this._onKeyDown = this._handleKeyDown.bind(this);
      this._onKeyUp = this._handleKeyUp.bind(this);
      this._onPointerMove = this._handlePointerMove.bind(this);
      this._onPointerDown = this._handlePointerDown.bind(this);
      this._onPointerUp = this._handlePointerUp.bind(this);
      this._onPointerLeave = this._handlePointerLeave.bind(this);
      this._onWheel = this._handleWheel.bind(this);
    }

    attach() {
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      this.canvas.addEventListener('pointermove', this._onPointerMove);
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      window.addEventListener('pointerup', this._onPointerUp);
      this.canvas.addEventListener('pointerleave', this._onPointerLeave);
      this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    }

    detach() {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      window.removeEventListener('pointerup', this._onPointerUp);
      this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
      this.canvas.removeEventListener('wheel', this._onWheel);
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
      this.pointer.justReleased = false;
      this.pointer.wheelDelta = 0;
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
      if (this.pointer.pressed) {
        this.pointer.justReleased = true;
      }
      this.pointer.pressed = false;
    }

    _handlePointerLeave() {
      this.pointer.inside = false;
    }

    _handleWheel(event) {
      if (document.body.classList.contains('mode-playing')) {
        event.preventDefault();
        this.pointer.wheelDelta += Math.sign(event.deltaY);
      }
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

      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, palette.skyTop);
      bgGrad.addColorStop(0.55, '#190d0e');
      bgGrad.addColorStop(1, palette.skyBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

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

      if (showGrid) {
        this._renderCalibrationGrid(ctx, width, height, palette.gridLine);
      }

      this._renderCavernSilhouettes(ctx, width, height, palette);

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
   * Lower Water Reservoir holding buoyant water parcels at a pump's intake.
   */
  class WaterReservoir {
    constructor(pump, initialCount) {
      this.pump = pump;
      this.w = 96;
      this.h = 34;
      this.x = pump.x - this.w * 0.5;
      this.y = pump.y - 6;
      this.initialCount = initialCount;
      this.surfaceY = this.y + 8;
    }

    getInnerBounds() {
      return {
        left: this.x + 4,
        right: this.x + this.w - 4,
        top: this.y + 6,
        bottom: this.y + this.h - 4
      };
    }

    render(ctx, elapsedTime, activeParcelCount) {
      const p = GAME_CONFIG.palette;
      const fillRatio = Math.max(0.15, Math.min(1, activeParcelCount / Math.max(1, this.initialCount)));
      const waterH = (this.h - 8) * fillRatio;
      const waterTop = this.y + this.h - 3 - waterH;
      this.surfaceY = waterTop;

      ctx.save();
      ctx.fillStyle = '#121318';
      ctx.strokeStyle = '#533d3a';
      ctx.lineWidth = 1.5;
      ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.strokeRect(this.x, this.y, this.w, this.h);

      // Animated reservoir water body
      ctx.save();
      ctx.beginPath();
      ctx.rect(this.x + 2, this.y + 2, this.w - 4, this.h - 4);
      ctx.clip();

      const grad = ctx.createLinearGradient(0, waterTop, 0, this.y + this.h);
      grad.addColorStop(0, 'rgba(14, 165, 233, 0.72)');
      grad.addColorStop(1, 'rgba(3, 105, 161, 0.88)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(this.x + 2, this.y + this.h);
      for (let wx = this.x + 2; wx <= this.x + this.w - 2; wx += 8) {
        const wave = Math.sin(wx * 0.12 + elapsedTime * 3.8) * 1.6;
        ctx.lineTo(wx, waterTop + wave);
      }
      ctx.lineTo(this.x + this.w - 2, this.y + this.h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = p.waterBright;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let wx = this.x + 2; wx <= this.x + this.w - 2; wx += 8) {
        const wave = Math.sin(wx * 0.12 + elapsedTime * 3.8) * 1.6;
        if (wx === this.x + 2) ctx.moveTo(wx, waterTop + wave);
        else ctx.lineTo(wx, waterTop + wave);
      }
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }
  }

  /**
   * Upper Cistern Container receiving lifted water parcels from a pump discharge spout.
   * Tracks delivered volume, detects arrivals, handles wall collisions, and animates ripples.
   */
  class UpperCistern {
    constructor(config) {
      this.id = config.id;
      this.label = config.label;
      this.w = config.w || 66;
      this.h = config.h || 72;
      this.x = config.x;
      this.bottomY = config.bottomY;
      this.y = this.bottomY - this.h;
      this.targetVolume = config.targetVolume || 100;
      this.capacity = this.targetVolume;

      this.deliveredVolume = 0;
      this.deliveredParcels = 0;
      this.rippleEnergy = 0;
      this.flashTimer = 0;
      this.isComplete = false;
    }

    getFillRatio() {
      return Math.max(0, Math.min(1, this.deliveredVolume / Math.max(1, this.capacity)));
    }

    getWaterSurfaceY() {
      const innerH = this.h - 8;
      const fillH = innerH * this.getFillRatio();
      return this.bottomY - 4 - fillH;
    }

    update(dt) {
      if (this.rippleEnergy > 0) {
        this.rippleEnergy = Math.max(0, this.rippleEnergy - dt * 2.6);
      }
      if (this.flashTimer > 0) {
        this.flashTimer = Math.max(0, this.flashTimer - dt * 2.4);
      }
    }

    /**
     * Resolves collision against cistern walls/floor and detects water parcel delivery.
     * @returns {{ delivered: boolean, splashX: number, splashY: number }}
     */
    collideAndCheckDelivery(parcel, restitution) {
      const innerLeft = this.x + 4;
      const innerRight = this.x + this.w - 4;
      const innerBottom = this.bottomY - 4;
      const r = parcel.radius;

      // Outside horizontal mouth above top rim -> collide against outer walls if overlapping vertically
      if (parcel.y + r > this.y && parcel.y - r < this.bottomY) {
        const insideMouthX = parcel.x > innerLeft && parcel.x < innerRight;
        if (!insideMouthX) {
          // Outer left/right wall deflection
          if (parcel.x < this.x && parcel.x + r > this.x) {
            parcel.x = this.x - r;
            parcel.vx = -Math.abs(parcel.vx) * restitution;
          } else if (parcel.x > this.x + this.w && parcel.x - r < this.x + this.w) {
            parcel.x = this.x + this.w + r;
            parcel.vx = Math.abs(parcel.vx) * restitution;
          }
          return { delivered: false, splashX: parcel.x, splashY: parcel.y };
        }

        // Inside cistern walls: constrain horizontally
        if (parcel.x - r < innerLeft) {
          parcel.x = innerLeft + r;
          parcel.vx = Math.abs(parcel.vx) * restitution;
        } else if (parcel.x + r > innerRight) {
          parcel.x = innerRight - r;
          parcel.vx = -Math.abs(parcel.vx) * restitution;
        }

        // Check contact with water surface or inner cistern floor
        const surfaceY = Math.min(innerBottom, this.getWaterSurfaceY());
        if (parcel.y + r >= surfaceY) {
          this.deliveredVolume = Math.min(this.capacity, this.deliveredVolume + parcel.volume);
          this.deliveredParcels += 1;
          this.rippleEnergy = Math.min(1, this.rippleEnergy + 0.65);
          this.flashTimer = 1;
          this.isComplete = this.deliveredVolume >= this.targetVolume;
          return {
            delivered: true,
            splashX: parcel.x,
            splashY: surfaceY
          };
        }
      }

      return { delivered: false, splashX: parcel.x, splashY: parcel.y };
    }

    render(ctx, elapsedTime) {
      const p = GAME_CONFIG.palette;
      const fillRatio = this.getFillRatio();
      const surfaceY = this.getWaterSurfaceY();

      ctx.save();

      // Tank stone/iron casing
      ctx.fillStyle = 'rgba(13, 15, 22, 0.92)';
      ctx.strokeStyle = this.isComplete
        ? '#52d681'
        : this.flashTimer > 0
          ? '#7dd3fc'
          : '#604b47';
      ctx.lineWidth = this.isComplete || this.flashTimer > 0 ? 2.2 : 1.75;
      ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.strokeRect(this.x, this.y, this.w, this.h);

      // Delivery highlight glow
      if (this.flashTimer > 0) {
        ctx.fillStyle = `rgba(56, 189, 248, ${(this.flashTimer * 0.18).toFixed(3)})`;
        ctx.fillRect(this.x + 2, this.y + 2, this.w - 4, this.h - 4);
      }

      // Rising cerulean water column with animated ripples
      if (fillRatio > 0.005) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(this.x + 3, this.y + 3, this.w - 6, this.h - 6);
        ctx.clip();

        const amp = 1.2 + this.rippleEnergy * 4.5;
        const grad = ctx.createLinearGradient(0, surfaceY, 0, this.bottomY);
        grad.addColorStop(0, p.waterBright);
        grad.addColorStop(0.28, p.waterMid);
        grad.addColorStop(1, p.waterDeep);
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.moveTo(this.x + 3, this.bottomY - 3);
        for (let wx = this.x + 3; wx <= this.x + this.w - 3; wx += 6) {
          const wave = Math.sin(wx * 0.16 + elapsedTime * 6.5) * amp;
          ctx.lineTo(wx, surfaceY + wave);
        }
        ctx.lineTo(this.x + this.w - 3, this.bottomY - 3);
        ctx.closePath();
        ctx.fill();

        // Bright water meniscus line
        ctx.strokeStyle = p.waterFoam;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let wx = this.x + 3; wx <= this.x + this.w - 3; wx += 6) {
          const wave = Math.sin(wx * 0.16 + elapsedTime * 6.5) * amp;
          if (wx === this.x + 3) ctx.moveTo(wx, surfaceY + wave);
          else ctx.lineTo(wx, surfaceY + wave);
        }
        ctx.stroke();

        ctx.restore();
      }

      // Side sight-glass graduation ticks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      for (let t = 1; t <= 3; t += 1) {
        const ty = this.y + (this.h * t) / 4;
        ctx.beginPath();
        ctx.moveTo(this.x + 4, ty);
        ctx.lineTo(this.x + 11, ty);
        ctx.stroke();
      }

      // Volume & status readout above cistern
      ctx.textAlign = 'center';
      ctx.font = '700 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = this.isComplete ? '#7eeaa4' : '#bae6fd';
      const statusText = this.isComplete
        ? 'FULL ✓'
        : `${Math.round(this.deliveredVolume)}/${this.targetVolume}L`;
      ctx.fillText(statusText, this.x + this.w * 0.5, this.y - 6);

      ctx.restore();
    }
  }

  /**
   * Discrete Water Parcel entity that lives in a lower reservoir, rides an Archimedes screw spiral
   * when rotated properly, arcs through the air from the spout, and delivers into an upper cistern.
   */
  class WaterParcel {
    constructor(id, reservoir, targetCistern, radius, volume) {
      this.id = id;
      this.reservoir = reservoir;
      this.targetCistern = targetCistern;
      this.pump = reservoir.pump;
      this.radius = radius;
      this.volume = volume;

      this.state = 'reservoir'; // 'reservoir' | 'screw' | 'airborne' | 'delivered'
      this.screwProgress = 0;
      this.bobPhase = Math.random() * Math.PI * 2;
      this.trail = [];
      this._placeInReservoir();
    }

    _placeInReservoir() {
      const b = this.reservoir.getInnerBounds();
      this.x = b.left + this.radius + Math.random() * Math.max(4, (b.right - b.left) - this.radius * 2);
      this.y = b.top + this.radius + Math.random() * Math.max(4, (b.bottom - b.top) - this.radius * 2);
      this.vx = (Math.random() - 0.5) * 18;
      this.vy = (Math.random() - 0.5) * 10;
      this.state = 'reservoir';
      this.screwProgress = 0;
      this.trail.length = 0;
    }

    enterScrew() {
      this.state = 'screw';
      this.screwProgress = 0.04;
      this.trail.length = 0;
      const pos = this.pump.getScrewWorldPosition(this.screwProgress);
      this.x = pos.x;
      this.y = pos.y;
    }

    update(dt, physics, elapsedTime, scene) {
      if (this.state === 'delivered') {
        return;
      }

      if (this.state === 'reservoir') {
        const b = this.reservoir.getInnerBounds();
        const targetY = Math.max(b.top + this.radius, this.reservoir.surfaceY + 6) +
          Math.sin(elapsedTime * 3.2 + this.bobPhase) * 2.5;
        const buoyancyForce = (targetY - this.y) * 16;

        this.vy += buoyancyForce * dt;
        this.vx *= Math.max(0, 1 - physics.buoyancyDrag * 0.45 * dt);
        this.vy *= Math.max(0, 1 - physics.buoyancyDrag * dt);

        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Reservoir walls & floor containment
        if (this.x - this.radius < b.left) {
          this.x = b.left + this.radius;
          this.vx = Math.abs(this.vx) * 0.4;
        } else if (this.x + this.radius > b.right) {
          this.x = b.right - this.radius;
          this.vx = -Math.abs(this.vx) * 0.4;
        }
        if (this.y - this.radius < b.top) {
          this.y = b.top + this.radius;
          this.vy = Math.abs(this.vy) * 0.3;
        } else if (this.y + this.radius > b.bottom) {
          this.y = b.bottom - this.radius;
          this.vy = -Math.abs(this.vy) * 0.3;
        }
        return;
      }

      if (this.state === 'screw') {
        if (this.pump.isAligned) {
          // Correctly rotated screw lifts water parcel upward along the spiral
          const rpmRatio = this.pump.rpm / Math.max(1, this.pump.maxRpm);
          const climbRate = (0.34 + rpmRatio * 0.72) * physics.spiralCarryFactor;
          this.screwProgress += climbRate * dt;

          if (this.screwProgress >= 1) {
            // Transfer from upper spout into airborne stream
            const exit = this.pump.getSpoutExit();
            this.state = 'airborne';
            this.x = exit.x;
            this.y = exit.y;
            this.vx = exit.dirX * (28 + rpmRatio * 24);
            this.vy = 18;
            this.trail.length = 0;
            scene.spawnWaterSplash(exit.x, exit.y, 4);
            return;
          }
        } else if (this.pump.isWrongDirection) {
          // Incorrect rotation pushes water downward — NEVER lifts water
          const rpmRatio = this.pump.rpm / Math.max(1, this.pump.maxRpm);
          this.screwProgress -= (0.65 + rpmRatio * 0.85) * dt;
        } else {
          // Stopped or below minLiftRpm: gravity slides parcel back down to reservoir
          this.screwProgress -= 0.45 * dt;
        }

        if (this.screwProgress <= 0) {
          this._placeInReservoir();
          scene.spawnWaterSplash(this.x, this.reservoir.surfaceY, 3);
          return;
        }

        const pos = this.pump.getScrewWorldPosition(this.screwProgress);
        this.x = pos.x;
        this.y = pos.y;
        return;
      }

      if (this.state === 'airborne') {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 5) {
          this.trail.shift();
        }

        this.vy += physics.gravity * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Check collision & delivery with all upper cisterns in the chamber
        for (let i = 0; i < scene.cisterns.length; i += 1) {
          const cistern = scene.cisterns[i];
          const res = cistern.collideAndCheckDelivery(this, physics.parcelRestitution);
          if (res.delivered) {
            this.state = 'delivered';
            scene.spawnWaterSplash(res.splashX, res.splashY, 8);
            if (scene.sfx) {
              scene.sfx.playSplash(1);
            }
            // Also replenish reservoir gently if needed so the chamber never runs dry
            scene.ensureReservoirSupply(this.reservoir, this.targetCistern);
            return;
          }
        }

        // Collide with chamber walls or main floor if spilled outside cistern -> splash & return to reservoir
        const bounds = scene.layout.bounds;
        if (this.x - this.radius < bounds.left) {
          this.x = bounds.left + this.radius;
          this.vx = Math.abs(this.vx) * physics.parcelRestitution;
        } else if (this.x + this.radius > bounds.right) {
          this.x = bounds.right - this.radius;
          this.vx = -Math.abs(this.vx) * physics.parcelRestitution;
        }

        if (this.y + this.radius >= bounds.bottom) {
          scene.spawnWaterSplash(this.x, bounds.bottom - 2, 5);
          this._placeInReservoir();
        }
      }
    }

    render(ctx) {
      if (this.state === 'delivered') {
        return;
      }

      const p = GAME_CONFIG.palette;
      ctx.save();

      // Airborne falling water streak
      if (this.state === 'airborne' && this.trail.length > 1) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
        ctx.lineWidth = this.radius * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        for (let i = 1; i < this.trail.length; i += 1) {
          ctx.lineTo(this.trail[i].x, this.trail[i].y);
        }
        ctx.lineTo(this.x, this.y);
        ctx.stroke();
      }

      // Main glowing water parcel orb
      const grad = ctx.createRadialGradient(
        this.x - this.radius * 0.3,
        this.y - this.radius * 0.3,
        1,
        this.x,
        this.y,
        this.radius
      );
      grad.addColorStop(0, p.waterFoam);
      grad.addColorStop(0.45, p.waterBright);
      grad.addColorStop(1, p.waterDeep);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.6)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Rotate-Driven Archimedes Screw Pump Simulation.
   * Supports CW & CCW rotation, configurable speed/direction requirements, water parcel lifting,
   * alignment gauges, mouse crank drag + console buttons, and mechanical audio feedback.
   */
  class ArchimedesPump {
    constructor(config) {
      this.id = config.id;
      this.label = config.label || 'Screw Pump';
      this.x = config.x;
      this.y = config.y;
      this.angleDeg = config.angleDeg ?? -35;
      this.length = config.length || 185;
      this.barrelRadius = 21;
      this.cisternBottomY = config.cisternBottomY ?? config.y;

      this.requiredDirection = config.requiredDirection === 'CCW' ? 'CCW' : 'CW';
      this.minLiftRpm = config.minLiftRpm ?? 24;
      this.optimalRpmMin = config.optimalRpmMin ?? 42;
      this.optimalRpmMax = config.optimalRpmMax ?? 75;
      this.maxRpm = config.maxRpm ?? 100;
      this.torqueAccel = config.torqueAccel ?? 13.5;
      this.damping = config.damping ?? 3.0;
      this.pitchTurns = config.pitchTurns ?? 4.5;

      this.rotationAngle = 0;
      this.omega = 0;
      this.rpm = 0;
      this.direction = 'IDLE';
      this.maxOmega = (this.maxRpm * Math.PI * 2) / 60;

      this.isLiftingWater = false;
      this.isWrongDirection = false;
      this.isAligned = false;
      this.isOptimal = false;

      this.interactionRadius = 90;
      this.isPlayerNear = false;
      this.isSelected = false;
      this.isEngaged = false;
      this.hoveredControl = null;
      this.isDraggingCrank = false;
      this._lastDragAngle = 0;
      this._heldMouseDir = 0;
      this._gearSoundAccum = 0;
      this._intakeCooldown = 0;

      this.intakeBubbles = [];
      this._bubbleSpawnTimer = 0;
    }

    getCrankCenter() {
      return { x: this.x, y: this.y - 34 };
    }

    getBarrelGeometry() {
      const rad = (this.angleDeg * Math.PI) / 180;
      const dirX = Math.cos(rad) >= 0 ? 1 : -1;
      const startX = this.x;
      const startY = this.y - 18;
      const endX = startX + Math.cos(rad) * this.length;
      const endY = startY + Math.sin(rad) * this.length;
      return { startX, startY, endX, endY, rad, dirX };
    }

    getSpoutExit() {
      const geom = this.getBarrelGeometry();
      return {
        x: geom.endX + geom.dirX * 19,
        y: geom.endY + 12,
        dirX: geom.dirX
      };
    }

    /**
     * Maps normalized progress (0..1) along the barrel onto the rotating helical spiral path.
     */
    getScrewWorldPosition(progress) {
      const { startX, startY, rad } = this.getBarrelGeometry();
      const clamped = Math.max(0, Math.min(1, progress));
      const distAlong = clamped * this.length;
      const pitchSign = this.requiredDirection === 'CW' ? 1 : -1;
      const helixPhase = clamped * this.pitchTurns * Math.PI * 2 - pitchSign * this.rotationAngle;
      const lateralOffset = Math.sin(helixPhase) * (this.barrelRadius * 0.42);
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      return {
        x: startX + cos * distAlong - sin * lateralOffset,
        y: startY + sin * distAlong + cos * lateralOffset
      };
    }

    getControlRects() {
      const panelW = 166;
      const panelH = 30;
      const panelX = this.x - panelW * 0.5;
      const panelY = this.y + 8;

      return {
        panel: { x: panelX, y: panelY, w: panelW, h: panelH },
        ccw: { x: panelX + 4, y: panelY + 4, w: 46, h: 22 },
        grip: { x: panelX + 54, y: panelY + 4, w: 58, h: 22 },
        cw: { x: panelX + 116, y: panelY + 4, w: 46, h: 22 }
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
      return Math.hypot(px - projX, py - projY) <= this.barrelRadius + 10;
    }

    hitTest(px, py) {
      const rects = this.getControlRects();
      if (this._pointInRect(px, py, rects.ccw)) return 'ccw';
      if (this._pointInRect(px, py, rects.grip)) return 'grip';
      if (this._pointInRect(px, py, rects.cw)) return 'cw';
      const crank = this.getCrankCenter();
      if (Math.hypot(px - crank.x, py - crank.y) <= 26) return 'crank';
      if (this._pointNearBarrel(px, py)) return 'body';
      return null;
    }

    beginCrankDrag(px, py) {
      const crank = this.getCrankCenter();
      this.isDraggingCrank = true;
      this._lastDragAngle = Math.atan2(py - crank.y, px - crank.x);
    }

    updateCrankDrag(px, py, dt) {
      if (!this.isDraggingCrank) {
        return;
      }
      const crank = this.getCrankCenter();
      const angle = Math.atan2(py - crank.y, px - crank.x);
      let delta = angle - this._lastDragAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this._lastDragAngle = angle;

      if (dt > 0) {
        const dragOmega = Math.max(-this.maxOmega, Math.min(this.maxOmega, delta / dt));
        this.omega = this.omega * 0.35 + dragOmega * 0.65;
        this.rotationAngle += delta;
      }
    }

    endCrankDrag() {
      this.isDraggingCrank = false;
    }

    applyWheelImpulse(wheelDelta) {
      if (wheelDelta === 0) {
        return;
      }
      this.omega = Math.max(-this.maxOmega, Math.min(this.maxOmega, this.omega + wheelDelta * 2.4));
    }

    update(dt, playerX, playerY, keyboardTorque, sfx) {
      const totalTorqueDir = Math.max(-1, Math.min(1, keyboardTorque + this._heldMouseDir));

      if (!this.isDraggingCrank) {
        if (totalTorqueDir !== 0) {
          this.omega += totalTorqueDir * this.torqueAccel * dt;
          this.omega = Math.max(-this.maxOmega, Math.min(this.maxOmega, this.omega));
        } else {
          const dragFactor = Math.max(0, 1 - this.damping * dt);
          this.omega *= dragFactor;
          if (Math.abs(this.omega) < 0.08) {
            this.omega = 0;
          }
        }
        this.rotationAngle += this.omega * dt;
      }

      this.rpm = (Math.abs(this.omega) * 60) / (Math.PI * 2);
      if (Math.abs(this.omega) < 0.15) {
        this.direction = 'IDLE';
      } else {
        this.direction = this.omega > 0 ? 'CW' : 'CCW';
      }

      const directionMatches = this.direction === this.requiredDirection;
      this.isWrongDirection = this.direction !== 'IDLE' && !directionMatches;
      const speedSufficient = this.rpm >= this.minLiftRpm;
      this.isAligned = directionMatches && speedSufficient;
      this.isOptimal = this.isAligned && this.rpm >= this.optimalRpmMin && this.rpm <= this.optimalRpmMax;
      this.isLiftingWater = this.isAligned;

      if (this._intakeCooldown > 0) {
        this._intakeCooldown = Math.max(0, this._intakeCooldown - dt);
      }

      if (sfx && Math.abs(this.omega) > 0.3) {
        this._gearSoundAccum += Math.abs(this.omega) * dt;
        const toothStep = Math.PI / 3;
        if (this._gearSoundAccum >= toothStep) {
          this._gearSoundAccum %= toothStep;
          sfx.playGearTick(Math.min(1, this.rpm / this.maxRpm), this.isWrongDirection);
        }
      } else {
        this._gearSoundAccum = 0;
      }

      const dist = Math.hypot(playerX - this.x, (playerY - 26) - (this.y - 26));
      this.isPlayerNear = dist <= this.interactionRadius;

      // Intake cavitation bubbles when rotating the wrong way
      if (this.isWrongDirection) {
        this._bubbleSpawnTimer += dt * (6 + (this.rpm / this.maxRpm) * 14);
        while (this._bubbleSpawnTimer >= 1) {
          this._bubbleSpawnTimer -= 1;
          this.intakeBubbles.push({
            x: this.x + (Math.random() - 0.5) * 44,
            y: this.y + 10,
            vx: (Math.random() - 0.5) * 24,
            vy: -(24 + Math.random() * 32),
            life: 0.45 + Math.random() * 0.3,
            maxLife: 0.75,
            radius: 2 + Math.random() * 3
          });
        }
      }

      for (let i = this.intakeBubbles.length - 1; i >= 0; i -= 1) {
        const b = this.intakeBubbles[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        if (b.life <= 0) {
          this.intakeBubbles.splice(i, 1);
        }
      }
    }

    /**
     * Renders the barrel, rotating helical blades, pedestal crank, alignment gauge, and controls.
     * Note: Water parcels inside the screw are rendered cleanly between the back and front helix passes!
     */
    renderBack(ctx, elapsedTime) {
      const geom = this.getBarrelGeometry();
      ctx.save();

      if (this.isEngaged || this.isPlayerNear) {
        const pulse = (this.isEngaged ? 0.36 : 0.22) + Math.sin(elapsedTime * 5) * 0.08;
        const haloColor = this.isWrongDirection
          ? `rgba(255, 92, 92, ${pulse.toFixed(3)})`
          : this.isEngaged
            ? `rgba(56, 189, 248, ${pulse.toFixed(3)})`
            : `rgba(255, 209, 102, ${pulse.toFixed(3)})`;
        const halo = ctx.createRadialGradient(this.x, this.y - 30, 8, this.x, this.y - 30, 72);
        halo.addColorStop(0, haloColor);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(this.x, this.y - 30, 72, 0, Math.PI * 2);
        ctx.fill();
      }

      this._renderSupportStructure(ctx, geom);
      this._renderScrewBarrelBack(ctx, geom);
      ctx.restore();
    }

    renderFront(ctx, elapsedTime) {
      const geom = this.getBarrelGeometry();
      ctx.save();

      this._renderScrewBarrelFront(ctx, geom);
      this._renderIntakeBubbles(ctx);
      this._renderPedestalAndCrank(ctx);
      this._renderAlignmentGauge(ctx, geom, elapsedTime);
      this._renderControlBar(ctx);

      if (this.isPlayerNear || this.isEngaged) {
        this._renderInteractionPrompt(ctx, elapsedTime, geom);
      }

      ctx.restore();
    }

    _renderSupportStructure(ctx, geom) {
      ctx.save();
      ctx.strokeStyle = '#3d2d2b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(geom.endX, geom.endY + 14);
      ctx.lineTo(geom.endX, this.cisternBottomY);
      ctx.stroke();

      ctx.fillStyle = '#2b1e1d';
      ctx.fillRect(geom.endX - 14, this.cisternBottomY - 6, 28, 6);

      ctx.fillStyle = '#2d201f';
      ctx.strokeStyle = '#624844';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(geom.endX - geom.dirX * 8, geom.endY - 12);
      ctx.lineTo(geom.endX + geom.dirX * 22, geom.endY - 2);
      ctx.lineTo(geom.endX + geom.dirX * 20, geom.endY + 16);
      ctx.lineTo(geom.endX - geom.dirX * 6, geom.endY + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    _renderScrewBarrelBack(ctx, geom) {
      const { startX, startY, rad } = geom;
      const r = this.barrelRadius;
      const len = this.length;
      const pitchSign = this.requiredDirection === 'CW' ? 1 : -1;
      const helixPhaseOffset = pitchSign * this.rotationAngle;

      ctx.save();
      ctx.translate(startX, startY);
      ctx.rotate(rad);

      ctx.fillStyle = 'rgba(14, 15, 22, 0.92)';
      ctx.strokeStyle = this.isSelected
        ? '#38bdf8'
        : this.hoveredControl === 'body'
          ? '#ffd166'
          : '#6c4d48';
      ctx.lineWidth = this.isSelected || this.hoveredControl === 'body' ? 2.5 : 2;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(-8, -r, len + 16, r * 2, 8);
      } else {
        ctx.rect(-8, -r, len + 16, r * 2);
      }
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.rect(-4, -r + 2, len + 8, (r - 2) * 2);
      ctx.clip();

      // Central steel axle
      ctx.fillStyle = '#6c5a56';
      ctx.fillRect(-6, -3, len + 12, 6);

      // Back half of helical screw (shaded bronze)
      const turns = this.pitchTurns;
      const samples = 80;
      const amplitude = r - 4;
      ctx.strokeStyle = '#6d4425';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      let drawingBack = false;
      for (let i = 0; i <= samples; i += 1) {
        const t = i / samples;
        const px = t * len;
        const phase = t * turns * Math.PI * 2 - helixPhaseOffset;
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
      ctx.restore();

      ctx.restore();
    }

    _renderScrewBarrelFront(ctx, geom) {
      const { startX, startY, rad } = geom;
      const r = this.barrelRadius;
      const len = this.length;
      const pitchSign = this.requiredDirection === 'CW' ? 1 : -1;
      const helixPhaseOffset = pitchSign * this.rotationAngle;

      ctx.save();
      ctx.translate(startX, startY);
      ctx.rotate(rad);

      ctx.save();
      ctx.beginPath();
      ctx.rect(-4, -r + 2, len + 8, (r - 2) * 2);
      ctx.clip();

      // Front half of helical screw (drawn over water parcels inside the spiral)
      const turns = this.pitchTurns;
      const samples = 80;
      const amplitude = r - 4;
      ctx.strokeStyle = this.isAligned
        ? '#ffd166'
        : this.isWrongDirection
          ? '#ff7a7a'
          : '#d18e4b';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      let drawingFront = false;
      for (let i = 0; i <= samples; i += 1) {
        const t = i / samples;
        const px = t * len;
        const phase = t * turns * Math.PI * 2 - helixPhaseOffset;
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

      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(-4, -r + 3, len + 8, 5);
      ctx.restore();

      // Riveted iron collars
      ctx.fillStyle = '#8b5e34';
      [14, len * 0.5, len - 14].forEach((bx) => {
        ctx.fillRect(bx - 3, -r - 2, 6, (r + 2) * 2);
      });

      // Top bearing gear rotating with shaft
      ctx.save();
      ctx.translate(len + 6, 0);
      ctx.rotate(this.rotationAngle);
      ctx.fillStyle = this.isAligned ? '#38bdf8' : '#8b644a';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1c1211';
      ctx.lineWidth = 2.5;
      for (let g = 0; g < 4; g += 1) {
        const ga = (g * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ga) * -9, Math.sin(ga) * -9);
        ctx.lineTo(Math.cos(ga) * 9, Math.sin(ga) * 9);
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
    }

    _renderIntakeBubbles(ctx) {
      for (let i = 0; i < this.intakeBubbles.length; i += 1) {
        const b = this.intakeBubbles[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life / b.maxLife) * 0.75;
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    _renderPedestalAndCrank(ctx) {
      const crank = this.getCrankCenter();
      ctx.save();

      ctx.fillStyle = '#241919';
      ctx.strokeStyle = this.isEngaged ? '#38bdf8' : this.isPlayerNear ? '#ffd166' : '#5e433f';
      ctx.lineWidth = this.isEngaged || this.isPlayerNear ? 2 : 1.5;
      ctx.fillRect(this.x - 18, this.y - 52, 36, 48);
      ctx.strokeRect(this.x - 18, this.y - 52, 36, 48);

      ctx.save();
      ctx.translate(crank.x, crank.y);
      ctx.rotate(this.rotationAngle);

      const wheelRadius = 21;
      ctx.strokeStyle = this.hoveredControl === 'crank' || this.isDraggingCrank
        ? '#ffd166'
        : this.isAligned
          ? '#38bdf8'
          : '#c4834b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, wheelRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 2.5;
      for (let s = 0; s < 4; s += 1) {
        const sa = (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sa) * wheelRadius, Math.sin(sa) * wheelRadius);
        ctx.stroke();
      }

      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#291712';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(wheelRadius - 2, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#3c2a27';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    _renderAlignmentGauge(ctx, geom, elapsedTime) {
      const gx = this.x - geom.dirX * 58;
      const gy = this.y - 78;
      const boxW = 92;
      const boxH = 56;

      ctx.save();
      ctx.fillStyle = 'rgba(13, 10, 12, 0.90)';
      ctx.strokeStyle = this.isWrongDirection
        ? '#ff5c5c'
        : this.isAligned
          ? '#38bdf8'
          : 'rgba(255, 168, 92, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(gx - boxW * 0.5, gy - boxH * 0.5, boxW, boxH, 8);
      } else {
        ctx.rect(gx - boxW * 0.5, gy - boxH * 0.5, boxW, boxH);
      }
      ctx.fill();
      ctx.stroke();

      const reqSymbol = this.requiredDirection === 'CW' ? '↻ CW' : '↺ CCW';
      ctx.fillStyle = this.isWrongDirection
        ? '#ff7a7a'
        : this.direction === this.requiredDirection
          ? '#52d681'
          : '#ffd166';
      ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`REQ: ${reqSymbol}`, gx, gy - 15);

      const arcCx = gx;
      const arcCy = gy + 12;
      const arcR = 18;
      const startA = Math.PI;
      const endA = Math.PI * 2;

      ctx.strokeStyle = '#332627';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(arcCx, arcCy, arcR, startA, endA);
      ctx.stroke();

      const minFrac = this.minLiftRpm / this.maxRpm;
      const optStartFrac = this.optimalRpmMin / this.maxRpm;
      const optEndFrac = Math.min(1, this.optimalRpmMax / this.maxRpm);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(arcCx, arcCy, arcR, startA + optStartFrac * Math.PI, startA + optEndFrac * Math.PI);
      ctx.stroke();

      const minA = startA + minFrac * Math.PI;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(arcCx + Math.cos(minA) * (arcR - 4), arcCy + Math.sin(minA) * (arcR - 4));
      ctx.lineTo(arcCx + Math.cos(minA) * (arcR + 4), arcCy + Math.sin(minA) * (arcR + 4));
      ctx.stroke();

      const rpmFrac = Math.min(1, this.rpm / this.maxRpm);
      const needleA = startA + rpmFrac * Math.PI;
      ctx.strokeStyle = this.isWrongDirection ? '#ff5c5c' : '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(arcCx, arcCy);
      ctx.lineTo(arcCx + Math.cos(needleA) * (arcR - 1), arcCy + Math.sin(needleA) * (arcR - 1));
      ctx.stroke();

      let statusLabel = `${Math.round(this.rpm)} RPM`;
      let statusColor = '#c7b2a6';
      if (this.isWrongDirection) {
        statusLabel = Math.floor(elapsedTime * 4) % 2 === 0 ? 'WRONG DIR' : 'NO LIFT!';
        statusColor = '#ff6b6b';
      } else if (this.isAligned) {
        statusLabel = 'LIFTING';
        statusColor = '#7dd3fc';
      } else if (this.direction !== 'IDLE') {
        statusLabel = 'LOW RPM';
        statusColor = '#ffb74d';
      }

      ctx.fillStyle = statusColor;
      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(statusLabel, gx, gy + 23);

      ctx.restore();
    }

    _renderControlBar(ctx) {
      const rects = this.getControlRects();
      ctx.save();

      ctx.fillStyle = 'rgba(15, 10, 11, 0.92)';
      ctx.strokeStyle = this.isEngaged
        ? 'rgba(56, 189, 248, 0.78)'
        : this.isPlayerNear
          ? 'rgba(255, 209, 102, 0.7)'
          : 'rgba(255, 123, 36, 0.45)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(rects.panel.x, rects.panel.y, rects.panel.w, rects.panel.h, 6);
      } else {
        ctx.rect(rects.panel.x, rects.panel.y, rects.panel.w, rects.panel.h);
      }
      ctx.fill();
      ctx.stroke();

      const drawBtn = (r, text, hovered, accentColor) => {
        ctx.fillStyle = hovered
          ? 'rgba(255, 145, 58, 0.36)'
          : accentColor || 'rgba(42, 30, 29, 0.92)';
        ctx.strokeStyle = hovered ? '#ffd166' : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeRect(r.x, r.y, r.w, r.h);

        ctx.fillStyle = hovered ? '#fff5dc' : '#f0e4dc';
        ctx.font = '700 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, r.x + r.w * 0.5, r.y + r.h * 0.5 + 0.5);
      };

      drawBtn(
        rects.ccw,
        '↺ CCW',
        this.hoveredControl === 'ccw' || this._heldMouseDir === -1,
        this.direction === 'CCW' ? 'rgba(56, 189, 248, 0.24)' : null
      );
      drawBtn(
        rects.grip,
        this.isEngaged ? 'RELEASE' : 'GRIP [E]',
        this.hoveredControl === 'grip',
        this.isEngaged ? 'rgba(56, 189, 248, 0.30)' : null
      );
      drawBtn(
        rects.cw,
        'CW ↻',
        this.hoveredControl === 'cw' || this._heldMouseDir === 1,
        this.direction === 'CW' ? 'rgba(56, 189, 248, 0.24)' : null
      );

      ctx.restore();
    }

    _renderInteractionPrompt(ctx, elapsedTime, geom) {
      const bob = Math.sin(elapsedTime * 5) * 2.5;
      const promptX = this.x;
      const promptY = Math.min(this.y - 114, geom.endY - 28) + bob;
      const label = this.isEngaged
        ? 'A / D or ← / → Rotate  •  [E] Release'
        : '[E] Grip Crank  •  Drag Wheel';

      ctx.save();
      ctx.font = '700 11.5px system-ui, -apple-system, "Segoe UI", sans-serif';
      const textW = ctx.measureText(label).width;
      const pillW = textW + 22;
      const pillH = 25;

      ctx.fillStyle = 'rgba(15, 11, 13, 0.94)';
      ctx.strokeStyle = this.isEngaged ? '#38bdf8' : '#ffd166';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(promptX - pillW * 0.5, promptY - pillH * 0.5, pillW, pillH, 12);
      } else {
        ctx.rect(promptX - pillW * 0.5, promptY - pillH * 0.5, pillW, pillH);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = this.isEngaged ? '#bae6fd' : '#ffe6a3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, promptX, promptY + 0.5);
      ctx.restore();
    }
  }

  /**
   * 2D controllable Volcanic Operator character with smooth WASD/Arrow movement,
   * ladder climbing, platform/environment collisions, and crank-turning animations.
   */
  class Player {
    constructor(spawnX, spawnY) {
      this.x = spawnX;
      this.y = spawnY;
      this.width = 32;
      this.height = 52;

      this.vx = 0;
      this.vy = 0;
      this.facing = 1;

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
      this.engagedPump = null;
    }

    triggerInteract(targetX) {
      this.interactTimer = 0.3;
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
      if (this.interactTimer > 0) {
        this.interactTimer = Math.max(0, this.interactTimer - dt);
      }

      if (this.engagedPump) {
        this.vx *= Math.max(0, 1 - 18 * dt);
        this.vy = 0;
        const targetStandX = this.engagedPump.x - this.facing * 32;
        this.x += (targetStandX - this.x) * Math.min(1, 10 * dt);
        this.y += (this.engagedPump.y - this.y) * Math.min(1, 12 * dt);
        this.grounded = true;
        return;
      }

      const moveLeft = input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft');
      const moveRight = input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight');
      const moveUp = input.isKeyDown('KeyW') || input.isKeyDown('ArrowUp');
      const moveDown = input.isKeyDown('KeyS') || input.isKeyDown('ArrowDown');
      const jumpPressed = input.wasKeyJustPressed('KeyW') || input.wasKeyJustPressed('ArrowUp');

      if (this.dropThroughTimer > 0) {
        this.dropThroughTimer = Math.max(0, this.dropThroughTimer - dt);
      }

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

      const overlappingLadder = this._findOverlappingLadder(layout.ladders);
      if (overlappingLadder && (moveUp || (moveDown && !this.grounded))) {
        this.onLadder = true;
        this.grounded = false;
      } else if (!overlappingLadder) {
        this.onLadder = false;
      }

      if (this.onLadder && overlappingLadder) {
        const climbDir = (moveDown ? 1 : 0) - (moveUp ? 1 : 0);
        this.vy = climbDir * this.climbSpeed;
        if (climbDir !== 0) {
          const ladderCenter = overlappingLadder.x + overlappingLadder.w * 0.5;
          this.x += (ladderCenter - this.x) * Math.min(1, 10 * dt);
        }
      } else {
        if (jumpPressed && this.grounded) {
          this.vy = this.jumpSpeed;
          this.grounded = false;
        } else if (moveDown && this.grounded) {
          if (this._isStandingOnOneWay(layout.platforms)) {
            this.dropThroughTimer = 0.22;
            this.grounded = false;
            this.y += 2;
          }
        }
        this.vy = Math.min(780, this.vy + this.gravity * dt);
      }

      this.x += this.vx * dt;
      this._resolveHorizontalCollisions(layout.bounds, layout.platforms);

      const prevY = this.y;
      this.y += this.vy * dt;
      this._resolveVerticalCollisions(prevY, layout.bounds, layout.platforms);

      if (this.onLadder) {
        this.walkCycle += Math.abs(this.vy) * dt * 0.06;
      } else if (this.grounded) {
        this.walkCycle += Math.abs(this.vx) * dt * 0.055;
      }
    }

    _findOverlappingLadder(ladders) {
      if (!ladders) return null;
      const box = this.getAABB();
      for (let i = 0; i < ladders.length; i += 1) {
        const lad = ladders[i];
        const horizOverlap = box.right > lad.x + 4 && box.left < lad.x + lad.w - 4;
        const vertOverlap = box.bottom >= lad.y && box.top <= lad.y + lad.h;
        if (horizOverlap && vertOverlap) return lad;
      }
      return null;
    }

    _isStandingOnOneWay(platforms) {
      if (!platforms) return false;
      const box = this.getAABB();
      for (let i = 0; i < platforms.length; i += 1) {
        const p = platforms[i];
        if (!p.oneWay) continue;
        const horiz = box.right > p.x + 2 && box.left < p.x + p.w - 2;
        if (horiz && Math.abs(this.y - p.y) <= 3) return true;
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

      if (!platforms) return;
      for (let i = 0; i < platforms.length; i += 1) {
        const p = platforms[i];
        if (p.oneWay) continue;
        const box = this.getAABB();
        const overlapY = box.bottom > p.y + 4 && box.top < p.y + p.h - 4;
        const overlapX = box.right > p.x && box.left < p.x + p.w;
        if (overlapX && overlapY) {
          if (this.vx > 0) this.x = p.x - halfW;
          else if (this.vx < 0) this.x = p.x + p.w + halfW;
          this.vx = 0;
        }
      }
    }

    _resolveVerticalCollisions(prevY, bounds, platforms) {
      this.grounded = false;

      if (this.y - this.height < bounds.top) {
        this.y = bounds.top + this.height;
        if (this.vy < 0) this.vy = 0;
      }

      if (platforms) {
        const halfW = this.width * 0.5;
        for (let i = 0; i < platforms.length; i += 1) {
          const p = platforms[i];
          const horiz = this.x + halfW > p.x + 2 && this.x - halfW < p.x + p.w - 2;
          if (!horiz) continue;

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

      if (this.y >= bounds.bottom) {
        this.y = bounds.bottom;
        this.vy = 0;
        this.grounded = true;
      }
    }

    render(ctx, elapsedTime) {
      ctx.save();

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
      ctx.rotate((this.vx / this.maxSpeed) * 0.06);

      ctx.save();
      ctx.scale(this.facing, 1);
      ctx.fillStyle = '#4e3531';
      ctx.strokeStyle = '#8b6248';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-15, -39 + idleBreath, 8, 20);
      ctx.strokeRect(-15, -39 + idleBreath, 8, 20);
      ctx.fillStyle = this.engagedPump ? '#38bdf8' : '#ff9e2c';
      ctx.fillRect(-13, -34 + idleBreath, 4, 9);
      ctx.restore();

      ctx.strokeStyle = '#2d2325';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -18);
      ctx.lineTo(-4 - stride * 0.85, -3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -18);
      ctx.lineTo(4 + stride, -3);
      ctx.stroke();

      ctx.fillStyle = '#b46e3c';
      ctx.fillRect(-8 - stride * 0.85, -5, 9, 5);
      ctx.fillRect(0 + stride, -5, 9, 5);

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

      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(this.facing * 3, -29 + idleBreath, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#b97440';
      ctx.strokeStyle = '#4a2b1c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -45 + idleBreath, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = this.engagedPump ? '#bae6fd' : '#ffe596';
      ctx.shadowColor = this.engagedPump ? '#38bdf8' : '#ff8a24';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(this.facing * 4.5, -45 + idleBreath, 5.2, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.save();
      ctx.translate(this.facing * 4, -33 + idleBreath);
      if (this.engagedPump) {
        const crankAngle = this.engagedPump.rotationAngle;
        const handX = this.facing * (14 + Math.cos(crankAngle) * 7);
        const handY = Math.sin(crankAngle) * 7;
        ctx.strokeStyle = '#d48d52';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(handX, handY);
        ctx.stroke();
      } else {
        const reachAngle = this.interactTimer > 0
          ? -this.facing * Math.sin((this.interactTimer / 0.3) * Math.PI) * 1.15
          : -this.facing * (stride * 0.08);
        ctx.rotate(reachAngle);
        ctx.strokeStyle = '#d48d52';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(this.facing * 12, 6);
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
    }
  }

  /**
   * Reusable level scene managing platforms, ladders, collisions, player operator,
   * multiple Archimedes screw pumps, lower water reservoirs, water parcels, and upper cisterns.
   */
  class LevelScene {
    constructor(levelData, sfx, onAllCisternsFilled) {
      this.levelData = levelData;
      this.sfx = sfx;
      this.onAllCisternsFilled = onAllCisternsFilled;
      this.layout = levelData.layout;
      this.waterPhysics = levelData.waterPhysics;
      this.player = new Player(this.layout.spawn.x, this.layout.spawn.y);

      this.pumps = (this.layout.pumps || []).map((cfg) => new ArchimedesPump(cfg));
      this.reservoirs = [];
      this.cisterns = [];
      this.parcels = [];
      this._parcelIdSeq = 1;
      this.chamberWaterComplete = false;

      // Build paired lower reservoirs, upper cisterns, and initial water parcels per pump
      this.pumps.forEach((pump) => {
        const reservoir = new WaterReservoir(pump, this.waterPhysics.reservoirParcels);
        const spout = pump.getSpoutExit();
        const cisternW = 66;
        const cistern = new UpperCistern({
          id: `cistern-${pump.id}`,
          label: `${pump.label} Cistern`,
          x: spout.x - cisternW * 0.5,
          bottomY: pump.cisternBottomY,
          w: cisternW,
          h: 72,
          targetVolume: this.waterPhysics.targetCisternVolume
        });

        this.reservoirs.push(reservoir);
        this.cisterns.push(cistern);

        for (let i = 0; i < this.waterPhysics.reservoirParcels; i += 1) {
          this.parcels.push(
            new WaterParcel(
              this._parcelIdSeq++,
              reservoir,
              cistern,
              this.waterPhysics.parcelRadius,
              this.waterPhysics.parcelVolume
            )
          );
        }
      });

      this.selectedPump = this.pumps[0] || null;
      if (this.selectedPump) {
        this.selectedPump.isSelected = true;
      }
      this.engagedPump = null;
      this.sparks = [];
      this.splashes = [];
    }

    ensureReservoirSupply(reservoir, targetCistern) {
      const remainingInReservoir = this.parcels.filter(
        (p) => p.reservoir === reservoir && p.state === 'reservoir'
      ).length;
      // Keep minimum buoyant parcel presence so multiple deliveries remain visible
      if (remainingInReservoir < 4 && !targetCistern.isComplete) {
        this.parcels.push(
          new WaterParcel(
            this._parcelIdSeq++,
            reservoir,
            targetCistern,
            this.waterPhysics.parcelRadius,
            this.waterPhysics.parcelVolume
          )
        );
      }
    }

    getTotalWaterProgress() {
      let delivered = 0;
      let target = 0;
      for (let i = 0; i < this.cisterns.length; i += 1) {
        delivered += this.cisterns[i].deliveredVolume;
        target += this.cisterns[i].targetVolume;
      }
      return { delivered: Math.round(delivered), target: Math.round(target) };
    }

    _selectPump(pump) {
      for (let i = 0; i < this.pumps.length; i += 1) {
        this.pumps[i].isSelected = this.pumps[i] === pump;
      }
      this.selectedPump = pump;
    }

    _setEngagedPump(pump) {
      for (let i = 0; i < this.pumps.length; i += 1) {
        this.pumps[i].isEngaged = this.pumps[i] === pump;
      }
      this.engagedPump = pump;
      this.player.engagedPump = pump;
      if (pump) {
        this._selectPump(pump);
        this.player.facing = pump.x >= this.player.x ? 1 : -1;
        this.player.triggerInteract(pump.x);
      }
    }

    _spawnInteractionSparks(x, y) {
      for (let i = 0; i < 10; i += 1) {
        const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.3;
        const speed = 40 + Math.random() * 85;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          life: 0.32 + Math.random() * 0.22,
          maxLife: 0.54
        });
      }
    }

    spawnWaterSplash(x, y, count = 6) {
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 38 + Math.random() * 75;
        this.splashes.push({
          x: x + (Math.random() - 0.5) * 8,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          radius: 1.8 + Math.random() * 2.2,
          life: 0.32 + Math.random() * 0.25,
          maxLife: 0.57
        });
      }
    }

    update(dt, input, canvasEl, elapsedTime) {
      this.player.update(dt, input, this.layout);

      let nearestPump = null;
      let nearestDist = Infinity;
      for (let i = 0; i < this.pumps.length; i += 1) {
        const pump = this.pumps[i];
        const dist = Math.hypot(this.player.x - pump.x, this.player.y - pump.y);
        if (dist <= pump.interactionRadius && dist < nearestDist) {
          nearestDist = dist;
          nearestPump = pump;
        }
      }

      if (input.wasKeyJustPressed('KeyE')) {
        if (this.engagedPump) {
          this._setEngagedPump(null);
          if (this.sfx) this.sfx.playPumpGrip(false);
        } else if (nearestPump) {
          this._setEngagedPump(nearestPump);
          this._spawnInteractionSparks(nearestPump.x, nearestPump.y - 34);
          if (this.sfx) this.sfx.playPumpGrip(true);
        }
      }

      let hoverFound = false;
      for (let i = 0; i < this.pumps.length; i += 1) {
        const pump = this.pumps[i];
        const hit = input.pointer.inside ? pump.hitTest(input.pointer.x, input.pointer.y) : null;
        pump.hoveredControl = hit;
        if (hit) hoverFound = true;

        if (input.pointer.justPressed && hit) {
          this._selectPump(pump);
          if (hit === 'ccw') {
            pump._heldMouseDir = -1;
          } else if (hit === 'cw') {
            pump._heldMouseDir = 1;
          } else if (hit === 'crank') {
            pump.beginCrankDrag(input.pointer.x, input.pointer.y);
          } else if (hit === 'grip' || hit === 'body') {
            const nextEngaged = this.engagedPump === pump ? null : pump;
            this._setEngagedPump(nextEngaged);
            this._spawnInteractionSparks(pump.x, pump.y - 34);
            if (this.sfx) this.sfx.playPumpGrip(Boolean(nextEngaged));
          }
        }

        if (pump.isDraggingCrank) {
          if (input.pointer.pressed) pump.updateCrankDrag(input.pointer.x, input.pointer.y, dt);
          else pump.endCrankDrag();
        }

        if (!input.pointer.pressed || input.pointer.justReleased) {
          pump._heldMouseDir = 0;
        }

        if (hit && input.pointer.wheelDelta !== 0) {
          this._selectPump(pump);
          pump.applyWheelImpulse(-input.pointer.wheelDelta);
        }
      }

      if (canvasEl) {
        const anyDragging = this.pumps.some((p) => p.isDraggingCrank);
        canvasEl.style.cursor = anyDragging ? 'grabbing' : hoverFound ? 'pointer' : 'default';
      }

      const keyCCW = input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft');
      const keyCW = input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight');
      const keyboardTorque = (keyCW ? 1 : 0) - (keyCCW ? 1 : 0);

      for (let i = 0; i < this.pumps.length; i += 1) {
        const pump = this.pumps[i];
        const torque = this.engagedPump === pump ? keyboardTorque : 0;
        pump.update(dt, this.player.x, this.player.y, torque, this.sfx);

        // Scoop water parcel from lower reservoir ONLY when pump is aligned & rotating properly
        if (pump.isAligned && pump._intakeCooldown <= 0) {
          const screwEntryBlocked = this.parcels.some(
            (p) => p.pump === pump && p.state === 'screw' && p.screwProgress < 0.22
          );
          if (!screwEntryBlocked) {
            const candidate = this.parcels.find(
              (p) => p.pump === pump && p.state === 'reservoir'
            );
            if (candidate) {
              candidate.enterScrew();
              this.spawnWaterSplash(pump.x, this.reservoirs[i].surfaceY, 3);
              const rpmRatio = pump.rpm / Math.max(1, pump.maxRpm);
              pump._intakeCooldown = Math.max(0.24, 0.56 - rpmRatio * 0.28);
            }
          }
        }
      }

      // Update cistern ripples and water parcels
      for (let i = 0; i < this.cisterns.length; i += 1) {
        this.cisterns[i].update(dt);
      }

      for (let i = 0; i < this.parcels.length; i += 1) {
        this.parcels[i].update(dt, this.waterPhysics, elapsedTime, this);
      }

      // Resolve parcel-to-parcel collisions inside reservoirs and airborne streams
      this._resolveParcelCollisions();

      // Check chamber-wide cistern completion
      if (!this.chamberWaterComplete && this.cisterns.length > 0 && this.cisterns.every((c) => c.isComplete)) {
        this.chamberWaterComplete = true;
        if (this.onAllCisternsFilled) {
          this.onAllCisternsFilled(this.levelData.id);
        }
      }

      // Update sparks & water splashes
      for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
        const s = this.sparks[i];
        s.vy += 320 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }

      for (let i = this.splashes.length - 1; i >= 0; i -= 1) {
        const sp = this.splashes[i];
        sp.vy += 420 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        if (sp.life <= 0) this.splashes.splice(i, 1);
      }
    }

    _resolveParcelCollisions() {
      for (let i = 0; i < this.parcels.length; i += 1) {
        const a = this.parcels[i];
        if (a.state !== 'reservoir' && a.state !== 'airborne') continue;

        for (let j = i + 1; j < this.parcels.length; j += 1) {
          const b = this.parcels[j];
          if (b.state !== a.state) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.radius + b.radius;
          const distSq = dx * dx + dy * dy;

          if (distSq > 0.0001 && distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            const overlap = (minDist - dist) * 0.5;
            const nx = dx / dist;
            const ny = dy / dist;

            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const relVx = b.vx - a.vx;
            const relVy = b.vy - a.vy;
            const sepVel = relVx * nx + relVy * ny;
            if (sepVel < 0) {
              const impulse = -sepVel * 0.45;
              a.vx -= nx * impulse;
              a.vy -= ny * impulse;
              b.vx += nx * impulse;
              b.vy += ny * impulse;
            }
          }
        }
      }
    }

    render(ctx, elapsedTime) {
      this._renderPlatforms(ctx);
      this._renderLadders(ctx);

      // 1. Back half of Archimedes pumps & upper cisterns
      for (let i = 0; i < this.pumps.length; i += 1) {
        this.pumps[i].renderBack(ctx, elapsedTime);
      }
      for (let i = 0; i < this.cisterns.length; i += 1) {
        this.cisterns[i].render(ctx, elapsedTime);
      }

      // 2. Lower reservoirs and water parcels (reservoir + inside spiral + airborne)
      for (let i = 0; i < this.reservoirs.length; i += 1) {
        const res = this.reservoirs[i];
        const count = this.parcels.filter((p) => p.reservoir === res && p.state === 'reservoir').length;
        res.render(ctx, elapsedTime, count);
      }
      for (let i = 0; i < this.parcels.length; i += 1) {
        this.parcels[i].render(ctx);
      }

      // 3. Front helix blades, cranks, gauges, and controls over water inside screw
      for (let i = 0; i < this.pumps.length; i += 1) {
        this.pumps[i].renderFront(ctx, elapsedTime);
      }

      // 4. Player operator, splashes, and sparks
      this.player.render(ctx, elapsedTime);
      this._renderSplashes(ctx);
      this._renderSparks(ctx);
    }

    _renderPlatforms(ctx) {
      const platforms = this.layout.platforms || [];
      ctx.save();

      for (let i = 0; i < platforms.length; i += 1) {
        const p = platforms[i];
        if (p.oneWay) {
          ctx.fillStyle = '#2d2121';
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = '#5c433e';
          ctx.fillRect(p.x, p.y, p.w, 4);

          ctx.fillStyle = '#8b6355';
          for (let rx = p.x + 14; rx < p.x + p.w - 8; rx += 28) {
            ctx.fillRect(rx, p.y + 8, 6, 4);
          }
          ctx.strokeStyle = '#181011';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(p.x, p.y, p.w, p.h);
        } else {
          const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
          grad.addColorStop(0, '#332423');
          grad.addColorStop(1, '#191112');
          ctx.fillStyle = grad;
          ctx.fillRect(p.x, p.y, p.w, p.h);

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
        ctx.strokeStyle = '#9a6842';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(lad.x + 5, lad.y);
        ctx.lineTo(lad.x + 5, lad.y + lad.h);
        ctx.moveTo(lad.x + lad.w - 5, lad.y);
        ctx.lineTo(lad.x + lad.w - 5, lad.y + lad.h);
        ctx.stroke();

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

    _renderSplashes(ctx) {
      ctx.save();
      for (let i = 0; i < this.splashes.length; i += 1) {
        const sp = this.splashes[i];
        ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.radius, 0, Math.PI * 2);
        ctx.fill();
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

      this.mode = 'menu';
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

    start() {
      if (!this.isInitialized || this.hasFatalError || this.isRunning) {
        return;
      }
      this.isRunning = true;
      this.lastTimestamp = performance.now();
      this.rafId = window.requestAnimationFrame(this._boundLoop);
    }

    stop() {
      this.isRunning = false;
      if (this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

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
        if (!el) return;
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

    playFromMenu() {
      const targetLevel = this.storage.getHighestUnlockedLevel();
      this.startLevel(targetLevel);
    }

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
      this._updatePumpAndWaterHud();
      this._handleResize();
      return true;
    }

    _handleChamberWaterComplete(levelId) {
      this.storage.markCompleted(levelId);
      this.sfx.playComplete();
      this._refreshProgressDisplays();
    }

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
      this.scene = new LevelScene(
        this.levels[index],
        this.sfx,
        (completedId) => this._handleChamberWaterComplete(completedId)
      );
      this._updateLevelUI();
      this._updatePumpAndWaterHud();
      return true;
    }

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
      this.scene = new LevelScene(
        this.levels[this.currentLevelIndex],
        this.sfx,
        (completedId) => this._handleChamberWaterComplete(completedId)
      );
      this._updatePumpAndWaterHud();
      if (this.isPaused) {
        this.setPaused(false);
      }
    }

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
        this.scene.update(deltaTime, this.input, this.canvas, this.elapsedTime);
        this._updatePumpAndWaterHud();
      }

      if (this.input) {
        this.input.endFrame();
      }
    }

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

    _updatePumpAndWaterHud() {
      const pump = this.scene ? (this.scene.engagedPump || this.scene.selectedPump) : null;
      if (!pump) {
        if (this.ui.hudPumpName) this.ui.hudPumpName.textContent = '--';
        if (this.ui.hudPumpDir) {
          this.ui.hudPumpDir.textContent = 'IDLE';
          this.ui.hudPumpDir.className = 'telemetry-value dir-idle';
        }
        if (this.ui.hudPumpRpm) this.ui.hudPumpRpm.textContent = '0 RPM';
      } else {
        if (this.ui.hudPumpName) {
          this.ui.hudPumpName.textContent = pump.label;
        }
        if (this.ui.hudPumpDir) {
          let dirText = 'IDLE';
          let dirClass = 'dir-idle';
          if (pump.direction === 'CW') dirText = 'CW ↻';
          else if (pump.direction === 'CCW') dirText = 'CCW ↺';

          if (pump.isWrongDirection) dirClass = 'dir-wrong';
          else if (pump.isAligned) dirClass = 'dir-aligned';
          else if (pump.direction !== 'IDLE') dirClass = 'dir-low';

          this.ui.hudPumpDir.textContent = dirText;
          this.ui.hudPumpDir.className = `telemetry-value ${dirClass}`;
        }
        if (this.ui.hudPumpRpm) {
          this.ui.hudPumpRpm.textContent = `${Math.round(pump.rpm)} RPM`;
        }
      }

      if (this.ui.hudWater && this.scene) {
        const progress = this.scene.getTotalWaterProgress();
        this.ui.hudWater.textContent = `${progress.delivered} / ${progress.target} L`;
        this.ui.hudWater.className = `telemetry-value ${
          this.scene.chamberWaterComplete ? 'status-ready' : 'dir-aligned'
        }`;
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

      const bannerW = 820;
      const bannerH = 44;
      const bannerX = (width - bannerW) * 0.5;
      const bannerY = 14;
      const engaged = this.scene ? this.scene.engagedPump : null;
      const waterDone = this.scene && this.scene.chamberWaterComplete;

      ctx.fillStyle = 'rgba(14, 9, 10, 0.86)';
      ctx.strokeStyle = waterDone
        ? 'rgba(82, 214, 129, 0.72)'
        : engaged
          ? 'rgba(56, 189, 248, 0.55)'
          : 'rgba(255, 130, 56, 0.42)';
      ctx.lineWidth = 1.25;
      this._drawRoundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = waterDone ? '#7eeaa4' : GAME_CONFIG.palette.accentGold;
      ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(`CH ${levelData.id}/${this.config.totalLevels}`, bannerX + 16, bannerY + 22);

      ctx.fillStyle = GAME_CONFIG.palette.textPrimary;
      ctx.font = '700 15px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(levelData.name, bannerX + 84, bannerY + 22);

      ctx.textAlign = 'right';
      ctx.fillStyle = waterDone ? '#7eeaa4' : engaged ? '#7dd3fc' : 'rgba(255, 200, 145, 0.85)';
      ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      const hintText = waterDone
        ? 'All Cisterns Filled ✓  |  Select Next Chamber Below'
        : engaged
          ? `Gripping ${engaged.label}  |  A/D or ←/→ Rotate  •  [E] Release`
          : 'WASD/Arrows: Move  •  [E] Grip Pump  •  Mouse: Drag Crank or ↺/↻';
      ctx.fillText(hintText, bannerX + bannerW - 16, bannerY + 22);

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
        hudPumpName: document.getElementById('hud-pump-name'),
        hudPumpDir: document.getElementById('hud-pump-dir'),
        hudPumpRpm: document.getElementById('hud-pump-rpm'),
        hudWater: document.getElementById('hud-water'),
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
      if (!this.ui.levelSelector) return;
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
      if (!this.ui.levelGrid) return;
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
      if (!this.ui.levelGrid) return;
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
          if (badge) badge.textContent = '✓ Completed';
        } else if (unlocked) {
          card.classList.add('state-unlocked');
          card.disabled = false;
          card.setAttribute('aria-disabled', 'false');
          card.title = `Chamber ${levelId}: Unlocked — Click to enter`;
          if (badge) badge.textContent = '▶ Unlocked';
        } else {
          card.classList.add('state-locked');
          card.disabled = true;
          card.setAttribute('aria-disabled', 'true');
          card.title = `Chamber ${levelId}: Complete Chamber ${levelId - 1} to unlock`;
          if (badge) badge.textContent = '🔒 Locked';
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
      if (this.ui.settingParticles) this.ui.settingParticles.checked = s.particles;
      if (this.ui.settingSound) this.ui.settingSound.checked = s.sound;
      if (this.ui.settingFps) this.ui.settingFps.checked = s.showFps;
      if (this.ui.settingReducedMotion) this.ui.settingReducedMotion.checked = s.reducedMotion;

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
          if (target) this.showMenuScreen(target);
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

        if (this.mode !== 'playing') return;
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
      if (!this.ui.hudStatus) return;
      this.ui.hudStatus.textContent = label;
      this.ui.hudStatus.className = `telemetry-value ${statusClass}`;
    }
  }

  global.MagmaArchimedes = {
    Game,
    Player,
    ArchimedesPump,
    WaterParcel,
    WaterReservoir,
    UpperCistern,
    LevelScene,
    StorageManager,
    SoundFX,
    AssetManager,
    InputManager,
    VolcanicEnvironment,
    GAME_CONFIG,
    LEVEL_MANIFEST
  };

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
