/**
 * Magma Archimedes — Core Engine, Player, Pump Alignment, Cistern Targets & Water Simulation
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
      successGreen: '#52d681',
      warningAmber: '#ffb74d',
      errorRed: '#ff5c5c',
      gridLine: 'rgba(255, 168, 92, 0.14)',
      textPrimary: '#f7efe8',
      textSecondary: '#c7b2a6',
      accentGold: '#ffd166'
    }
  });

  /**
   * Reusable 8-level chamber manifest.
   * Alignment requirements, pump speeds, water physics, and target cisterns are configured independently per level.
   */
  const LEVEL_MANIFEST = Object.freeze([
    {
      id: 1,
      name: 'The First Rotation',
      subtitle: 'Tutorial: Alignment, Rotation & Vent Timing',
      isTutorial: true,
      timeLimitSeconds: 180,
      magmaDensity: 2.6,
      magmaBaseHeight: 0.80,
      ambientTempC: 940,
      tint: '#ff6d24',
      waterPhysics: {
        gravity: 560,
        parcelVolume: 10,
        parcelRadius: 9,
        reservoirParcels: 10,
        spiralCarryFactor: 1.05,
        parcelRestitution: 0.24,
        buoyancyDrag: 6.0
      },
      fogConfig: {
        maxDensity: 0.16,
        driftSpeed: 24,
        clearDuration: 16.0,
        warningDuration: 2.5,
        fadeDuration: 2.0,
        thickDuration: 3.0,
        initialOffset: 0
      },
      resources: {
        maxEnergy: 100,
        initialEnergy: 100,
        energyDrainRate: 8,
        energyRegenRate: 24,
        lowEnergyThreshold: 25,
        maxPressure: 100,
        initialPressure: 90,
        pressureDrainWrong: 10,
        pressureDrainVent: 4,
        pressureRegenRate: 16,
        lowPressureThreshold: 25
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 540 },
        spawn: { x: 645, y: 540 },
        platforms: [
          { x: 136, y: 540, w: 1008, h: 40, oneWay: false },
          { x: 240, y: 410, w: 210, h: 20, oneWay: true }
        ],
        ladders: [
          { x: 324, y: 410, w: 42, h: 130 }
        ],
        cisterns: [
          { id: 'c1-a', label: 'Cistern A', x: 951, bottomY: 540, w: 66, h: 72, targetVolume: 60 }
        ],
        pumps: [
          {
            id: 'p1-main',
            label: 'Intake Screw A',
            x: 800,
            y: 540,
            initialAngleDeg: -50,
            minAngleDeg: -68,
            maxAngleDeg: -18,
            tiltSpeedDeg: 46,
            length: 195,
            requiredDirection: 'CW',
            minLiftRpm: 18,
            optimalRpmMin: 35,
            optimalRpmMax: 72,
            maxRpm: 95,
            torqueAccel: 14,
            damping: 2.6,
            pitchTurns: 4.5,
            alignmentTargets: [
              { cisternId: 'c1-a', targetAngleDeg: -32, toleranceDeg: 7.5 }
            ]
          }
        ],
        vents: [
          {
            id: 'v1-a',
            x: 475,
            y: 540,
            width: 46,
            plumeHeight: 112,
            inactiveDuration: 5.5,
            warningDuration: 2.4,
            activeDuration: 1.8,
            initialOffset: 0,
            pumpInterruptRadius: 0,
            tutorialGated: true
          }
        ]
      }
    },
    {
      id: 2,
      name: 'Split Waterways',
      subtitle: 'Two Independent Water Lanes & Far-Side Fog',
      timeLimitSeconds: 110,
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
        buoyancyDrag: 6.2
      },
      fogConfig: {
        maxDensity: 0.56,
        driftSpeed: 38,
        clearDuration: 6.5,
        warningDuration: 2.2,
        fadeDuration: 1.8,
        thickDuration: 5.5,
        initialOffset: 1.5,
        focusZone: { xMin: 665, xMax: 1144 }
      },
      resources: {
        maxEnergy: 100,
        initialEnergy: 100,
        energyDrainRate: 13.5,
        energyRegenRate: 17,
        lowEnergyThreshold: 25,
        maxPressure: 100,
        initialPressure: 84,
        pressureDrainWrong: 15,
        pressureDrainVent: 7.5,
        pressureRegenRate: 11.5,
        lowPressureThreshold: 25
      },
      layout: {
        bounds: { left: 136, right: 1144, top: 72, bottom: 534 },
        spawn: { x: 205, y: 408 },
        laneLabels: [
          { x: 345, y: 104, text: 'LANE 1 • WEST CHANNEL' },
          { x: 920, y: 104, text: 'LANE 2 • EAST CHANNEL' }
        ],
        platforms: [
          { x: 136, y: 534, w: 1008, h: 42, oneWay: false },
          { x: 185, y: 408, w: 295, h: 20, oneWay: true },
          { x: 604, y: 446, w: 72, h: 88, oneWay: false },
          { x: 495, y: 382, w: 290, h: 20, oneWay: true }
        ],
        ladders: [
          { x: 420, y: 408, w: 42, h: 126 },
          { x: 505, y: 382, w: 42, h: 152 },
          { x: 740, y: 382, w: 42, h: 152 }
        ],
        cisterns: [
          { id: 'c2-w', label: 'West Cistern', x: 409, bottomY: 408, w: 66, h: 72, targetVolume: 100 },
          { id: 'c2-e', label: 'East Cistern', x: 791, bottomY: 534, w: 66, h: 72, targetVolume: 100 }
        ],
        pumps: [
          {
            id: 'p2-west',
            label: 'West Lock Screw',
            x: 270,
            y: 408,
            initialAngleDeg: -58,
            minAngleDeg: -68,
            maxAngleDeg: -18,
            tiltSpeedDeg: 44,
            length: 180,
            requiredDirection: 'CW',
            minLiftRpm: 28,
            optimalRpmMin: 46,
            optimalRpmMax: 78,
            maxRpm: 98,
            torqueAccel: 13,
            damping: 2.9,
            pitchTurns: 4.5,
            alignmentTargets: [
              { cisternId: 'c2-w', targetAngleDeg: -32, toleranceDeg: 5.5 }
            ]
          },
          {
            id: 'p2-east',
            label: 'East Lock Screw',
            x: 1000,
            y: 534,
            initialAngleDeg: -122,
            minAngleDeg: -162,
            maxAngleDeg: -112,
            tiltSpeedDeg: 44,
            length: 185,
            requiredDirection: 'CCW',
            minLiftRpm: 32,
            optimalRpmMin: 50,
            optimalRpmMax: 84,
            maxRpm: 104,
            torqueAccel: 13,
            damping: 3.1,
            pitchTurns: 5,
            alignmentTargets: [
              { cisternId: 'c2-e', targetAngleDeg: -148, toleranceDeg: 5.0 }
            ]
          }
        ],
        vents: [
          {
            id: 'v2-a',
            x: 545,
            y: 534,
            width: 46,
            plumeHeight: 118,
            inactiveDuration: 5.2,
            warningDuration: 2.1,
            activeDuration: 2.1,
            initialOffset: 0.6,
            pumpInterruptRadius: 0
          },
          {
            id: 'v2-b',
            x: 915,
            y: 534,
            width: 46,
            plumeHeight: 122,
            inactiveDuration: 5.8,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 3.6,
            pumpInterruptRadius: 105
          }
        ]
      }
    },
    {
      id: 3,
      name: 'Basalt Vent Hazard',
      subtitle: 'Larger Cavern • Three Transfer Stations & Vent Timing',
      timeLimitSeconds: 135,
      magmaDensity: 2.65,
      magmaBaseHeight: 0.81,
      ambientTempC: 1035,
      tint: '#ff8a33',
      waterPhysics: {
        gravity: 600,
        parcelVolume: 10,
        parcelRadius: 8.5,
        reservoirParcels: 13,
        spiralCarryFactor: 1.05,
        parcelRestitution: 0.22,
        buoyancyDrag: 6.0
      },
      fogConfig: {
        maxDensity: 0.28,
        driftSpeed: 34,
        clearDuration: 10.0,
        warningDuration: 2.2,
        fadeDuration: 1.8,
        thickDuration: 4.0,
        initialOffset: 2.0
      },
      resources: {
        maxEnergy: 100,
        initialEnergy: 100,
        energyDrainRate: 13.5,
        energyRegenRate: 17.5,
        lowEnergyThreshold: 25,
        maxPressure: 100,
        initialPressure: 86,
        pressureDrainWrong: 15,
        pressureDrainVent: 7.5,
        pressureRegenRate: 12,
        lowPressureThreshold: 25
      },
      layout: {
        bounds: { left: 48, right: 1232, top: 60, bottom: 552 },
        spawn: { x: 84, y: 552 },
        laneLabels: [
          { x: 215, y: 94, text: 'STATION 1 • WEST BASIN' },
          { x: 640, y: 94, text: 'STATION 2 • UPPER SPIRE' },
          { x: 1065, y: 94, text: 'STATION 3 • EAST TRENCH' }
        ],
        platforms: [
          { x: 48, y: 552, w: 1184, h: 42, oneWay: false },
          { x: 420, y: 404, w: 440, h: 20, oneWay: true },
          { x: 75, y: 432, w: 120, h: 18, oneWay: true },
          { x: 1085, y: 432, w: 120, h: 18, oneWay: true }
        ],
        ladders: [
          { x: 438, y: 404, w: 42, h: 148 },
          { x: 800, y: 404, w: 42, h: 148 }
        ],
        cisterns: [
          { id: 'c3-west', label: 'West Basin', x: 261, bottomY: 552, w: 66, h: 72, targetVolume: 110 },
          { id: 'c3-mid', label: 'Spire Cistern', x: 658, bottomY: 404, w: 66, h: 70, targetVolume: 110 },
          { id: 'c3-east', label: 'East Trench', x: 943, bottomY: 552, w: 66, h: 72, targetVolume: 110 }
        ],
        pumps: [
          {
            id: 'p3-west',
            label: 'West Screw',
            x: 130,
            y: 552,
            initialAngleDeg: -58,
            minAngleDeg: -68,
            maxAngleDeg: -18,
            tiltSpeedDeg: 46,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 28,
            optimalRpmMin: 46,
            optimalRpmMax: 80,
            maxRpm: 102,
            torqueAccel: 14,
            damping: 2.9,
            pitchTurns: 4.5,
            alignmentTargets: [
              { cisternId: 'c3-west', targetAngleDeg: -34, toleranceDeg: 5.5 }
            ]
          },
          {
            id: 'p3-mid',
            label: 'Spire Screw',
            x: 525,
            y: 404,
            initialAngleDeg: -58,
            minAngleDeg: -68,
            maxAngleDeg: -16,
            tiltSpeedDeg: 46,
            length: 170,
            requiredDirection: 'CCW',
            minLiftRpm: 32,
            optimalRpmMin: 50,
            optimalRpmMax: 84,
            maxRpm: 106,
            torqueAccel: 14,
            damping: 3.0,
            pitchTurns: 5,
            alignmentTargets: [
              { cisternId: 'c3-mid', targetAngleDeg: -30, toleranceDeg: 5.0 }
            ]
          },
          {
            id: 'p3-east',
            label: 'East Screw',
            x: 1140,
            y: 552,
            initialAngleDeg: -122,
            minAngleDeg: -164,
            maxAngleDeg: -112,
            tiltSpeedDeg: 46,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 34,
            optimalRpmMin: 52,
            optimalRpmMax: 86,
            maxRpm: 108,
            torqueAccel: 14,
            damping: 3.1,
            pitchTurns: 5,
            alignmentTargets: [
              { cisternId: 'c3-east', targetAngleDeg: -146, toleranceDeg: 5.0 }
            ]
          }
        ],
        vents: [
          {
            id: 'v3-west',
            x: 205,
            y: 552,
            width: 46,
            plumeHeight: 120,
            inactiveDuration: 3.8,
            warningDuration: 2.2,
            activeDuration: 2.2,
            initialOffset: 0.4,
            pumpInterruptRadius: 98,
            phasePattern: [
              { inactiveDuration: 3.8, warningDuration: 2.2, activeDuration: 2.2 },
              { inactiveDuration: 5.0, warningDuration: 2.1, activeDuration: 1.9 }
            ]
          },
          {
            id: 'v3-mid',
            x: 615,
            y: 404,
            width: 46,
            plumeHeight: 118,
            inactiveDuration: 4.5,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 3.9,
            pumpInterruptRadius: 108,
            phasePattern: [
              { inactiveDuration: 4.5, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 3.6, warningDuration: 2.2, activeDuration: 2.3 }
            ]
          },
          {
            id: 'v3-east',
            x: 1065,
            y: 552,
            width: 46,
            plumeHeight: 120,
            inactiveDuration: 3.9,
            warningDuration: 2.2,
            activeDuration: 2.1,
            initialOffset: 6.6,
            pumpInterruptRadius: 98,
            phasePattern: [
              { inactiveDuration: 3.9, warningDuration: 2.2, activeDuration: 2.1 },
              { inactiveDuration: 4.8, warningDuration: 2.1, activeDuration: 2.2 }
            ]
          },
          {
            id: 'v3-floor',
            x: 740,
            y: 552,
            width: 46,
            plumeHeight: 122,
            inactiveDuration: 4.2,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 2.0,
            pumpInterruptRadius: 0,
            phasePattern: [
              { inactiveDuration: 4.2, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 5.4, warningDuration: 2.2, activeDuration: 1.8 }
            ]
          }
        ]
      }
    },
    {
      id: 4,
      name: 'The Vanishing Indicators',
      subtitle: 'Heavy Drifting Fog, Obscured Targets & Directional Hints',
      timeLimitSeconds: 125,
      magmaDensity: 2.9,
      magmaBaseHeight: 0.79,
      ambientTempC: 1080,
      tint: '#ff9d2e',
      waterPhysics: {
        gravity: 610,
        parcelVolume: 10,
        parcelRadius: 8.5,
        reservoirParcels: 14,
        spiralCarryFactor: 1.05,
        parcelRestitution: 0.22,
        buoyancyDrag: 6.2
      },
      fogConfig: {
        maxDensity: 0.94,
        driftSpeed: 58,
        clearDuration: 5.6,
        warningDuration: 2.3,
        fadeDuration: 1.7,
        thickDuration: 6.2,
        initialOffset: 0,
        vanishThreshold: 0.80
      },
      resources: {
        maxEnergy: 100,
        initialEnergy: 100,
        energyDrainRate: 14.5,
        energyRegenRate: 17,
        lowEnergyThreshold: 25,
        maxPressure: 100,
        initialPressure: 84,
        pressureDrainWrong: 16,
        pressureDrainVent: 7.5,
        pressureRegenRate: 11.5,
        lowPressureThreshold: 25
      },
      layout: {
        bounds: { left: 96, right: 1184, top: 68, bottom: 540 },
        spawn: { x: 145, y: 416 },
        laneLabels: [
          { x: 295, y: 100, text: 'TUBE WEST • SECTOR A' },
          { x: 640, y: 100, text: 'UPPER CORE • SECTOR B' },
          { x: 985, y: 100, text: 'TUBE EAST • SECTOR C' }
        ],
        platforms: [
          { x: 96, y: 540, w: 1088, h: 42, oneWay: false },
          { x: 140, y: 416, w: 300, h: 20, oneWay: true },
          { x: 475, y: 328, w: 325, h: 20, oneWay: true }
        ],
        ladders: [
          { x: 390, y: 416, w: 42, h: 124 },
          { x: 500, y: 328, w: 42, h: 212 }
        ],
        cisterns: [
          { id: 'c4-west', label: 'Tube West', x: 346, bottomY: 416, w: 66, h: 72, targetVolume: 120 },
          { id: 'c4-mid', label: 'Upper Core', x: 703, bottomY: 328, w: 66, h: 70, targetVolume: 120 },
          { id: 'c4-east', label: 'Deep Basin', x: 860, bottomY: 540, w: 66, h: 72, targetVolume: 120 }
        ],
        pumps: [
          {
            id: 'p4-west',
            label: 'Vault West',
            x: 215,
            y: 416,
            initialAngleDeg: -58,
            minAngleDeg: -68,
            maxAngleDeg: -18,
            tiltSpeedDeg: 46,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 32,
            optimalRpmMin: 52,
            optimalRpmMax: 84,
            maxRpm: 108,
            torqueAccel: 14,
            damping: 3.0,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c4-west', targetAngleDeg: -34, toleranceDeg: 4.5 }
            ]
          },
          {
            id: 'p4-mid',
            label: 'Tube Core',
            x: 565,
            y: 328,
            initialAngleDeg: -58,
            minAngleDeg: -68,
            maxAngleDeg: -16,
            tiltSpeedDeg: 46,
            length: 175,
            requiredDirection: 'CCW',
            minLiftRpm: 36,
            optimalRpmMin: 56,
            optimalRpmMax: 88,
            maxRpm: 112,
            torqueAccel: 14,
            damping: 3.1,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c4-mid', targetAngleDeg: -30, toleranceDeg: 4.5 }
            ]
          },
          {
            id: 'p4-east',
            label: 'Tube East',
            x: 1065,
            y: 540,
            initialAngleDeg: -122,
            minAngleDeg: -164,
            maxAngleDeg: -112,
            tiltSpeedDeg: 46,
            length: 180,
            requiredDirection: 'CW',
            minLiftRpm: 38,
            optimalRpmMin: 58,
            optimalRpmMax: 90,
            maxRpm: 112,
            torqueAccel: 14,
            damping: 3.1,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c4-east', targetAngleDeg: -148, toleranceDeg: 4.5 }
            ]
          }
        ],
        vents: [
          {
            id: 'v4-a',
            x: 475,
            y: 540,
            width: 44,
            plumeHeight: 112,
            inactiveDuration: 5.5,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 1.0,
            pumpInterruptRadius: 0
          },
          {
            id: 'v4-b',
            x: 970,
            y: 540,
            width: 46,
            plumeHeight: 118,
            inactiveDuration: 7.2,
            warningDuration: 2.4,
            activeDuration: 1.9,
            initialOffset: 4.2,
            pumpInterruptRadius: 104
          }
        ]
      }
    },
    {
      id: 5,
      name: 'Triple Pump Network',
      subtitle: 'Underground Distribution Hub • Finite Reserve & Multitasking',
      timeLimitSeconds: 145,
      magmaDensity: 3.05,
      magmaBaseHeight: 0.78,
      ambientTempC: 1125,
      tint: '#ff5722',
      waterPhysics: {
        gravity: 620,
        parcelVolume: 10,
        parcelRadius: 8.5,
        reservoirParcels: 10,
        totalWaterReserve: 460,
        spiralCarryFactor: 1.05,
        parcelRestitution: 0.22,
        buoyancyDrag: 6.2
      },
      fogConfig: {
        maxDensity: 0.72,
        driftSpeed: 54,
        clearDuration: 6.0,
        warningDuration: 2.2,
        fadeDuration: 1.7,
        thickDuration: 5.0,
        initialOffset: 2.0,
        vanishThreshold: 0.85
      },
      resources: {
        maxEnergy: 100,
        initialEnergy: 100,
        energyDrainRate: 15,
        energyRegenRate: 17,
        lowEnergyThreshold: 25,
        maxPressure: 100,
        initialPressure: 84,
        pressureDrainWrong: 17,
        pressureDrainVent: 8.5,
        pressureRegenRate: 11.5,
        lowPressureThreshold: 25
      },
      layout: {
        bounds: { left: 48, right: 1232, top: 60, bottom: 552 },
        spawn: { x: 640, y: 552 },
        laneLabels: [
          { x: 235, y: 94, text: 'NODE 1 • WEST CONDUIT [1]' },
          { x: 640, y: 94, text: 'NODE 2 • CROWN RELAY [2]' },
          { x: 1045, y: 94, text: 'NODE 3 • EAST SIPHON [3]' }
        ],
        platforms: [
          { x: 48, y: 552, w: 1184, h: 42, oneWay: false },
          { x: 435, y: 318, w: 410, h: 20, oneWay: true },
          { x: 390, y: 472, w: 74, h: 80, oneWay: false },
          { x: 816, y: 472, w: 74, h: 80, oneWay: false }
        ],
        ladders: [
          { x: 455, y: 318, w: 42, h: 234 },
          { x: 785, y: 318, w: 42, h: 234 }
        ],
        cisterns: [
          { id: 'c5-w', label: 'West Conduit', x: 289, bottomY: 552, w: 66, h: 72, targetVolume: 120 },
          { id: 'c5-c', label: 'Crown Relay', x: 679, bottomY: 318, w: 66, h: 72, targetVolume: 130 },
          { id: 'c5-e', label: 'East Siphon', x: 925, bottomY: 552, w: 66, h: 72, targetVolume: 120 }
        ],
        pumps: [
          {
            id: 'p5-w',
            label: 'West Screw',
            x: 150,
            y: 552,
            initialAngleDeg: -58,
            minAngleDeg: -70,
            maxAngleDeg: -18,
            tiltSpeedDeg: 45,
            length: 185,
            requiredDirection: 'CW',
            minLiftRpm: 32,
            optimalRpmMin: 50,
            optimalRpmMax: 84,
            maxRpm: 108,
            torqueAccel: 14,
            damping: 3.1,
            pitchTurns: 5,
            alignmentTargets: [
              { cisternId: 'c5-w', targetAngleDeg: -34, toleranceDeg: 4.5 }
            ]
          },
          {
            id: 'p5-c',
            label: 'Crown Screw',
            x: 545,
            y: 318,
            initialAngleDeg: -58,
            minAngleDeg: -68,
            maxAngleDeg: -16,
            tiltSpeedDeg: 45,
            length: 175,
            requiredDirection: 'CCW',
            minLiftRpm: 36,
            optimalRpmMin: 56,
            optimalRpmMax: 90,
            maxRpm: 112,
            torqueAccel: 14.5,
            damping: 3.2,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c5-c', targetAngleDeg: -32, toleranceDeg: 4.5 }
            ]
          },
          {
            id: 'p5-e',
            label: 'East Screw',
            x: 1130,
            y: 552,
            initialAngleDeg: -120,
            minAngleDeg: -164,
            maxAngleDeg: -110,
            tiltSpeedDeg: 45,
            length: 185,
            requiredDirection: 'CCW',
            minLiftRpm: 34,
            optimalRpmMin: 54,
            optimalRpmMax: 88,
            maxRpm: 110,
            torqueAccel: 14,
            damping: 3.1,
            pitchTurns: 5,
            alignmentTargets: [
              { cisternId: 'c5-e', targetAngleDeg: -146, toleranceDeg: 4.5 }
            ]
          }
        ],
        vents: [
          {
            id: 'v5-west',
            x: 230,
            y: 552,
            width: 44,
            plumeHeight: 118,
            inactiveDuration: 4.4,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 0.4,
            pumpInterruptRadius: 100,
            phasePattern: [
              { inactiveDuration: 4.4, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 5.5, warningDuration: 2.2, activeDuration: 1.9 }
            ]
          },
          {
            id: 'v5-crown',
            x: 615,
            y: 318,
            width: 44,
            plumeHeight: 110,
            inactiveDuration: 5.0,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 3.2,
            pumpInterruptRadius: 96,
            phasePattern: [
              { inactiveDuration: 5.0, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 4.1, warningDuration: 2.2, activeDuration: 2.1 }
            ]
          },
          {
            id: 'v5-east',
            x: 1050,
            y: 552,
            width: 44,
            plumeHeight: 118,
            inactiveDuration: 4.6,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 5.8,
            pumpInterruptRadius: 100,
            phasePattern: [
              { inactiveDuration: 4.6, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 5.2, warningDuration: 2.2, activeDuration: 2.1 }
            ]
          },
          {
            id: 'v5-floor',
            x: 710,
            y: 552,
            width: 44,
            plumeHeight: 118,
            inactiveDuration: 4.8,
            warningDuration: 2.2,
            activeDuration: 1.9,
            initialOffset: 1.8,
            pumpInterruptRadius: 0
          }
        ]
      }
    },
    {
      id: 6,
      name: 'Pressure Chamber',
      subtitle: 'Enclosed Thermal Vessel • Equilibrium, Overpressure & Safe Pads',
      isPressureChamber: true,
      timeLimitSeconds: 145,
      magmaDensity: 3.15,
      magmaBaseHeight: 0.78,
      ambientTempC: 1170,
      tint: '#f4511e',
      waterPhysics: {
        gravity: 640,
        parcelVolume: 10,
        parcelRadius: 8.5,
        reservoirParcels: 12,
        spiralCarryFactor: 1.04,
        parcelRestitution: 0.22,
        buoyancyDrag: 6.4
      },
      fogConfig: {
        maxDensity: 0.64,
        driftSpeed: 52,
        clearDuration: 6.0,
        warningDuration: 2.2,
        fadeDuration: 1.7,
        thickDuration: 5.5,
        initialOffset: 2.0,
        vanishThreshold: 0.85
      },
      resources: {
        maxEnergy: 90,
        initialEnergy: 90,
        energyDrainRate: 14.5,
        energyRegenRate: 0,
        requireSafeRechargeZone: true,
        lowEnergyThreshold: 24,
        maxPressure: 100,
        initialPressure: 55,
        enableHighPressure: true,
        pressureEquilibrium: 55,
        pressureRecoveryRate: 7.5,
        pressureBuildupExcess: 15.0,
        pressureDrainWrong: 14.0,
        pressureDrainVent: 7.5,
        pressureRegenRate: 9.0,
        lowPressureThreshold: 26,
        highPressureThreshold: 78,
        overpressureCritical: 97,
        overpressureTimeout: 3.0
      },
      layout: {
        bounds: { left: 86, right: 1194, top: 72, bottom: 540 },
        spawn: { x: 640, y: 540 },
        laneLabels: [
          { x: 265, y: 102, text: 'VESSEL 1 • OPT 48-76 RPM' },
          { x: 640, y: 102, text: 'CORE 2 • OPT 52-80 RPM' },
          { x: 1015, y: 102, text: 'RELIEF 3 • OPT 52-82 RPM' }
        ],
        platforms: [
          { x: 86, y: 540, w: 1108, h: 42, oneWay: false },
          { x: 120, y: 424, w: 300, h: 20, oneWay: true },
          { x: 470, y: 334, w: 390, h: 20, oneWay: true }
        ],
        ladders: [
          { x: 350, y: 424, w: 42, h: 116 },
          { x: 485, y: 334, w: 42, h: 206 }
        ],
        rechargeZones: [
          { id: 'rz-floor', x: 585, y: 540, w: 120, label: 'SAFE CHARGE PAD', energyRegenRate: 30, pressureReliefRate: 22 },
          { id: 'rz-upper', x: 765, y: 334, w: 88, label: 'SAFE PAD', energyRegenRate: 26, pressureReliefRate: 18 }
        ],
        cisterns: [
          { id: 'c6-1', label: 'Valve Tank 1', x: 342, bottomY: 424, w: 66, h: 72, targetVolume: 120 },
          { id: 'c6-2', label: 'Core Vessel 2', x: 687, bottomY: 334, w: 66, h: 72, targetVolume: 120 },
          { id: 'c6-3', label: 'Relief Cistern 3', x: 893, bottomY: 540, w: 66, h: 72, targetVolume: 120 }
        ],
        pumps: [
          {
            id: 'p6-stage1',
            label: 'Valve Screw 1',
            x: 215,
            y: 424,
            initialAngleDeg: -58,
            minAngleDeg: -70,
            maxAngleDeg: -18,
            tiltSpeedDeg: 44,
            length: 170,
            requiredDirection: 'CW',
            minLiftRpm: 30,
            optimalRpmMin: 48,
            optimalRpmMax: 76,
            maxRpm: 110,
            torqueAccel: 14.5,
            damping: 3.1,
            pitchTurns: 5,
            alignmentTargets: [
              { cisternId: 'c6-1', targetAngleDeg: -34, toleranceDeg: 4.5 }
            ]
          },
          {
            id: 'p6-stage2',
            label: 'Core Screw 2',
            x: 560,
            y: 334,
            initialAngleDeg: -58,
            minAngleDeg: -70,
            maxAngleDeg: -16,
            tiltSpeedDeg: 44,
            length: 170,
            requiredDirection: 'CCW',
            minLiftRpm: 34,
            optimalRpmMin: 52,
            optimalRpmMax: 80,
            maxRpm: 112,
            torqueAccel: 15,
            damping: 3.2,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c6-2', targetAngleDeg: -34, toleranceDeg: 4.5 }
            ]
          },
          {
            id: 'p6-stage3',
            label: 'Relief Screw 3',
            x: 1090,
            y: 540,
            initialAngleDeg: -122,
            minAngleDeg: -164,
            maxAngleDeg: -112,
            tiltSpeedDeg: 44,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 34,
            optimalRpmMin: 52,
            optimalRpmMax: 82,
            maxRpm: 114,
            torqueAccel: 15,
            damping: 3.2,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c6-3', targetAngleDeg: -146, toleranceDeg: 4.5 }
            ]
          }
        ],
        vents: [
          {
            id: 'v6-a',
            x: 295,
            y: 424,
            width: 44,
            plumeHeight: 110,
            inactiveDuration: 5.6,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 0.5,
            pumpInterruptRadius: 88
          },
          {
            id: 'v6-b',
            x: 635,
            y: 334,
            width: 44,
            plumeHeight: 112,
            inactiveDuration: 5.8,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 3.1,
            pumpInterruptRadius: 92
          },
          {
            id: 'v6-c',
            x: 1005,
            y: 540,
            width: 44,
            plumeHeight: 114,
            inactiveDuration: 5.8,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 5.6,
            pumpInterruptRadius: 94
          }
        ]
      }
    },
    {
      id: 7,
      name: 'The Molten Labyrinth',
      subtitle: 'Interconnected Channels • Multi-Stage Sequence & Split Routing',
      isPressureChamber: true,
      timeLimitSeconds: 155,
      magmaDensity: 3.3,
      magmaBaseHeight: 0.77,
      ambientTempC: 1210,
      tint: '#ff3d1f',
      waterPhysics: {
        gravity: 660,
        parcelVolume: 10,
        parcelRadius: 8.5,
        reservoirParcels: 13,
        spiralCarryFactor: 1.02,
        parcelRestitution: 0.2,
        buoyancyDrag: 6.8
      },
      fogConfig: {
        maxDensity: 0.76,
        driftSpeed: 64,
        clearDuration: 5.4,
        warningDuration: 2.1,
        fadeDuration: 1.6,
        thickDuration: 5.5,
        initialOffset: 2.4,
        vanishThreshold: 0.85
      },
      resources: {
        maxEnergy: 95,
        initialEnergy: 95,
        energyDrainRate: 15,
        energyRegenRate: 0,
        requireSafeRechargeZone: true,
        lowEnergyThreshold: 24,
        maxPressure: 100,
        initialPressure: 55,
        enableHighPressure: true,
        pressureEquilibrium: 55,
        pressureRecoveryRate: 7.2,
        pressureBuildupExcess: 15.5,
        pressureDrainWrong: 15.5,
        pressureDrainVent: 8.0,
        pressureRegenRate: 9.0,
        lowPressureThreshold: 26,
        highPressureThreshold: 78,
        overpressureCritical: 97,
        overpressureTimeout: 3.0
      },
      layout: {
        bounds: { left: 48, right: 1232, top: 60, bottom: 552 },
        spawn: { x: 640, y: 344 },
        laneLabels: [
          { x: 225, y: 92, text: 'STAGE 1W • WEST RELAY' },
          { x: 640, y: 92, text: 'STAGE 2→3 • SWIVEL HUB' },
          { x: 1055, y: 92, text: 'STAGE 1E • EAST RELAY' }
        ],
        channelPipes: [
          { fromId: 'c7-l', toId: 'c7-ml', points: [[319, 480], [319, 392], [484, 392], [484, 344]] },
          { fromId: 'c7-r', toId: 'c7-mr', points: [[961, 480], [961, 392], [796, 392], [796, 344]] },
          { fromId: 'c7-ml', toId: 'c7-mr', points: [[484, 276], [484, 248], [796, 248], [796, 276]] }
        ],
        platforms: [
          { x: 48, y: 552, w: 1184, h: 42, oneWay: false },
          { x: 110, y: 432, w: 280, h: 20, oneWay: true },
          { x: 400, y: 344, w: 480, h: 20, oneWay: true },
          { x: 890, y: 432, w: 280, h: 20, oneWay: true },
          { x: 410, y: 454, w: 68, h: 98, oneWay: false },
          { x: 802, y: 454, w: 68, h: 98, oneWay: false }
        ],
        ladders: [
          { x: 195, y: 432, w: 42, h: 120 },
          { x: 560, y: 344, w: 42, h: 208 },
          { x: 1045, y: 432, w: 42, h: 120 }
        ],
        rechargeZones: [
          { id: 'rz-lab-center', x: 605, y: 552, w: 96, label: 'SAFE CHARGE PAD', energyRegenRate: 28, pressureReliefRate: 18 }
        ],
        cisterns: [
          { id: 'c7-l', label: 'S1 West', x: 286, bottomY: 552, w: 66, h: 72, targetVolume: 100, stageOrder: 1 },
          { id: 'c7-ml', label: 'S2 Vault NW', x: 451, bottomY: 344, w: 66, h: 68, targetVolume: 100, stageOrder: 2, requiresCisternIds: ['c7-l'] },
          { id: 'c7-mr', label: 'S3 Crown NE', x: 763, bottomY: 344, w: 66, h: 68, targetVolume: 110, stageOrder: 3, requiresCisternIds: ['c7-r', 'c7-ml'] },
          { id: 'c7-r', label: 'S1 East', x: 928, bottomY: 552, w: 66, h: 72, targetVolume: 100, stageOrder: 1 }
        ],
        pumps: [
          {
            id: 'p7-left',
            label: 'West Main',
            x: 155,
            y: 552,
            initialAngleDeg: -58,
            minAngleDeg: -70,
            maxAngleDeg: -18,
            tiltSpeedDeg: 42,
            length: 175,
            requiredDirection: 'CCW',
            minLiftRpm: 36,
            optimalRpmMin: 56,
            optimalRpmMax: 84,
            maxRpm: 114,
            torqueAccel: 15,
            damping: 3.3,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c7-l', targetAngleDeg: -34, toleranceDeg: 4.5 }
            ]
          },
          {
            id: 'p7-mid',
            label: 'Labyrinth Swivel',
            x: 640,
            y: 344,
            initialAngleDeg: -90,
            minAngleDeg: -160,
            maxAngleDeg: -20,
            tiltSpeedDeg: 64,
            length: 165,
            requiredDirection: 'CW',
            minLiftRpm: 38,
            optimalRpmMin: 60,
            optimalRpmMax: 88,
            maxRpm: 118,
            torqueAccel: 15.5,
            damping: 3.3,
            pitchTurns: 6,
            alignmentTargets: [
              { cisternId: 'c7-ml', targetAngleDeg: -146, toleranceDeg: 4.2 },
              { cisternId: 'c7-mr', targetAngleDeg: -34, toleranceDeg: 4.2 }
            ]
          },
          {
            id: 'p7-right',
            label: 'East Main',
            x: 1125,
            y: 552,
            initialAngleDeg: -120,
            minAngleDeg: -162,
            maxAngleDeg: -110,
            tiltSpeedDeg: 42,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 36,
            optimalRpmMin: 56,
            optimalRpmMax: 84,
            maxRpm: 114,
            torqueAccel: 15,
            damping: 3.3,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c7-r', targetAngleDeg: -146, toleranceDeg: 4.5 }
            ]
          }
        ],
        vents: [
          {
            id: 'v7-a',
            x: 230,
            y: 552,
            width: 44,
            plumeHeight: 118,
            inactiveDuration: 4.6,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 0.6,
            pumpInterruptRadius: 94,
            phasePattern: [
              { inactiveDuration: 4.6, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 5.4, warningDuration: 2.1, activeDuration: 1.9 }
            ]
          },
          {
            id: 'v7-b',
            x: 560,
            y: 344,
            width: 44,
            plumeHeight: 112,
            inactiveDuration: 5.0,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 3.4,
            pumpInterruptRadius: 96,
            phasePattern: [
              { inactiveDuration: 5.0, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 4.2, warningDuration: 2.2, activeDuration: 2.1 }
            ]
          },
          {
            id: 'v7-c',
            x: 1050,
            y: 552,
            width: 44,
            plumeHeight: 118,
            inactiveDuration: 4.6,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 5.8,
            pumpInterruptRadius: 94,
            phasePattern: [
              { inactiveDuration: 4.6, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 5.2, warningDuration: 2.2, activeDuration: 2.0 }
            ]
          },
          {
            id: 'v7-floor',
            x: 745,
            y: 552,
            width: 44,
            plumeHeight: 118,
            inactiveDuration: 4.8,
            warningDuration: 2.1,
            activeDuration: 1.9,
            initialOffset: 2.0,
            pumpInterruptRadius: 0
          }
        ]
      }
    },
    {
      id: 8,
      name: 'The Grand Archimedes',
      subtitle: 'Final Sovereign Chamber • Quad-Pump Network & Master Cistern',
      isGrandFinale: true,
      isPressureChamber: true,
      timeLimitSeconds: 185,
      magmaDensity: 3.5,
      magmaBaseHeight: 0.77,
      ambientTempC: 1265,
      tint: '#ffb300',
      waterPhysics: {
        gravity: 670,
        parcelVolume: 10,
        parcelRadius: 8.5,
        reservoirParcels: 12,
        totalWaterReserve: 620,
        spiralCarryFactor: 1.04,
        parcelRestitution: 0.2,
        buoyancyDrag: 6.8
      },
      fogConfig: {
        maxDensity: 0.80,
        driftSpeed: 68,
        clearDuration: 5.4,
        warningDuration: 2.1,
        fadeDuration: 1.6,
        thickDuration: 5.8,
        initialOffset: 2.6,
        vanishThreshold: 0.86
      },
      resources: {
        maxEnergy: 95,
        initialEnergy: 95,
        energyDrainRate: 15,
        energyRegenRate: 0,
        requireSafeRechargeZone: true,
        lowEnergyThreshold: 24,
        maxPressure: 100,
        initialPressure: 55,
        enableHighPressure: true,
        pressureEquilibrium: 55,
        pressureRecoveryRate: 7.5,
        pressureBuildupExcess: 16.0,
        pressureDrainWrong: 16.0,
        pressureDrainVent: 8.0,
        pressureRegenRate: 9.0,
        lowPressureThreshold: 26,
        highPressureThreshold: 78,
        overpressureCritical: 97,
        overpressureTimeout: 3.0
      },
      layout: {
        bounds: { left: 48, right: 1232, top: 60, bottom: 552 },
        spawn: { x: 640, y: 552 },
        laneLabels: [
          { x: 215, y: 92, text: 'STAGE 1W • FEEDER [1]' },
          { x: 640, y: 92, text: 'MASTER CROWN [4] • SPLIT [3]' },
          { x: 1065, y: 92, text: 'STAGE 1E • FEEDER [2]' }
        ],
        channelPipes: [
          { fromId: 'c8-lw', toId: 'c8-mw', points: [[299, 480], [299, 444], [484, 444], [484, 418]] },
          { fromId: 'c8-le', toId: 'c8-me', points: [[981, 480], [981, 444], [796, 444], [796, 418]] },
          { fromId: 'c8-mw', toId: 'c8-master', points: [[484, 350], [484, 304], [688, 304], [688, 262]] },
          { fromId: 'c8-me', toId: 'c8-master', points: [[796, 350], [796, 304], [688, 304], [688, 262]] }
        ],
        platforms: [
          { x: 48, y: 552, w: 1184, h: 42, oneWay: false },
          { x: 425, y: 418, w: 430, h: 20, oneWay: true },
          { x: 455, y: 262, w: 370, h: 20, oneWay: true },
          { x: 375, y: 472, w: 46, h: 80, oneWay: false },
          { x: 859, y: 472, w: 46, h: 80, oneWay: false }
        ],
        ladders: [
          { x: 530, y: 418, w: 42, h: 134 },
          { x: 708, y: 418, w: 42, h: 134 },
          { x: 575, y: 262, w: 42, h: 156 }
        ],
        rechargeZones: [
          { id: 'rz-grand-floor', x: 590, y: 552, w: 100, label: 'SAFE CHARGE PAD', energyRegenRate: 30, pressureReliefRate: 22 }
        ],
        cisterns: [
          { id: 'c8-lw', label: 'S1 West', x: 266, bottomY: 552, w: 66, h: 72, targetVolume: 100, stageOrder: 1 },
          { id: 'c8-le', label: 'S1 East', x: 948, bottomY: 552, w: 66, h: 72, targetVolume: 100, stageOrder: 1 },
          { id: 'c8-mw', label: 'S2 Split W', x: 451, bottomY: 418, w: 66, h: 68, targetVolume: 90, stageOrder: 2, requiresCisternIds: ['c8-lw'] },
          { id: 'c8-me', label: 'S2 Split E', x: 763, bottomY: 418, w: 66, h: 68, targetVolume: 90, stageOrder: 2, requiresCisternIds: ['c8-le'] },
          { id: 'c8-master', label: 'Grand Master', x: 646, bottomY: 262, w: 84, h: 82, targetVolume: 140, stageOrder: 3, isMaster: true, requiresCisternIds: ['c8-mw', 'c8-me'] }
        ],
        pumps: [
          {
            id: 'p8-west',
            label: 'Feeder W',
            x: 135,
            y: 552,
            initialAngleDeg: -58,
            minAngleDeg: -70,
            maxAngleDeg: -18,
            tiltSpeedDeg: 44,
            length: 175,
            requiredDirection: 'CW',
            minLiftRpm: 36,
            optimalRpmMin: 56,
            optimalRpmMax: 84,
            maxRpm: 114,
            torqueAccel: 15.5,
            damping: 3.3,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c8-lw', targetAngleDeg: -34, toleranceDeg: 4.0 }
            ]
          },
          {
            id: 'p8-east',
            label: 'Feeder E',
            x: 1145,
            y: 552,
            initialAngleDeg: -120,
            minAngleDeg: -164,
            maxAngleDeg: -110,
            tiltSpeedDeg: 44,
            length: 175,
            requiredDirection: 'CCW',
            minLiftRpm: 36,
            optimalRpmMin: 56,
            optimalRpmMax: 84,
            maxRpm: 114,
            torqueAccel: 15.5,
            damping: 3.3,
            pitchTurns: 5.5,
            alignmentTargets: [
              { cisternId: 'c8-le', targetAngleDeg: -146, toleranceDeg: 4.0 }
            ]
          },
          {
            id: 'p8-split',
            label: 'Twin Split',
            x: 640,
            y: 418,
            initialAngleDeg: -90,
            minAngleDeg: -160,
            maxAngleDeg: -20,
            tiltSpeedDeg: 64,
            length: 165,
            requiredDirection: 'CCW',
            minLiftRpm: 38,
            optimalRpmMin: 60,
            optimalRpmMax: 88,
            maxRpm: 118,
            torqueAccel: 16,
            damping: 3.4,
            pitchTurns: 6,
            alignmentTargets: [
              { cisternId: 'c8-mw', targetAngleDeg: -146, toleranceDeg: 4.0 },
              { cisternId: 'c8-me', targetAngleDeg: -34, toleranceDeg: 4.0 }
            ]
          },
          {
            id: 'p8-master',
            label: 'Grand Master',
            x: 525,
            y: 262,
            initialAngleDeg: -58,
            minAngleDeg: -70,
            maxAngleDeg: -16,
            tiltSpeedDeg: 44,
            length: 170,
            requiredDirection: 'CW',
            minLiftRpm: 42,
            optimalRpmMin: 64,
            optimalRpmMax: 92,
            maxRpm: 122,
            torqueAccel: 16.5,
            damping: 3.4,
            pitchTurns: 6.5,
            alignmentTargets: [
              { cisternId: 'c8-master', targetAngleDeg: -32, toleranceDeg: 3.8 }
            ]
          }
        ],
        vents: [
          {
            id: 'v8-w',
            x: 210,
            y: 552,
            width: 44,
            plumeHeight: 116,
            inactiveDuration: 4.8,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 0.6,
            pumpInterruptRadius: 94,
            phasePattern: [
              { inactiveDuration: 4.8, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 5.5, warningDuration: 2.1, activeDuration: 1.9 }
            ]
          },
          {
            id: 'v8-e',
            x: 1070,
            y: 552,
            width: 44,
            plumeHeight: 116,
            inactiveDuration: 4.8,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 3.2,
            pumpInterruptRadius: 94,
            phasePattern: [
              { inactiveDuration: 4.8, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 5.4, warningDuration: 2.1, activeDuration: 2.0 }
            ]
          },
          {
            id: 'v8-mid',
            x: 722,
            y: 418,
            width: 42,
            plumeHeight: 108,
            inactiveDuration: 5.2,
            warningDuration: 2.2,
            activeDuration: 2.0,
            initialOffset: 5.0,
            pumpInterruptRadius: 94,
            phasePattern: [
              { inactiveDuration: 5.2, warningDuration: 2.2, activeDuration: 2.0 },
              { inactiveDuration: 4.2, warningDuration: 2.2, activeDuration: 2.0 }
            ]
          },
          {
            id: 'v8-apex',
            x: 472,
            y: 262,
            width: 42,
            plumeHeight: 104,
            inactiveDuration: 5.4,
            warningDuration: 2.2,
            activeDuration: 1.9,
            initialOffset: 1.8,
            pumpInterruptRadius: 86
          },
          {
            id: 'v8-center',
            x: 768,
            y: 552,
            width: 44,
            plumeHeight: 118,
            inactiveDuration: 5.0,
            warningDuration: 2.1,
            activeDuration: 1.9,
            initialOffset: 4.1,
            pumpInterruptRadius: 0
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
      this.bestScores = {};
      this.bestTimes = {};
      this.settings = Object.assign({}, DEFAULT_SETTINGS);
      this.load();
    }

    load() {
      try {
        const raw = global.localStorage ? global.localStorage.getItem(this.storageKey) : null;
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.completedLevels)) {
          parsed.completedLevels.forEach((id) => {
            const num = Number(id);
            if (Number.isInteger(num) && num >= 1 && num <= this.totalLevels) {
              this.completedLevels.add(num);
            }
          });
        }
        if (parsed && parsed.bestScores && typeof parsed.bestScores === 'object') {
          Object.keys(parsed.bestScores).forEach((k) => {
            const val = Number(parsed.bestScores[k]);
            if (Number.isFinite(val) && val > 0) this.bestScores[k] = Math.round(val);
          });
        }
        if (parsed && parsed.bestTimes && typeof parsed.bestTimes === 'object') {
          Object.keys(parsed.bestTimes).forEach((k) => {
            const val = Number(parsed.bestTimes[k]);
            if (Number.isFinite(val) && val > 0) this.bestTimes[k] = Math.round(val);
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
        if (!global.localStorage) return;
        const payload = {
          completedLevels: Array.from(this.completedLevels).sort((a, b) => a - b),
          bestScores: this.bestScores,
          bestTimes: this.bestTimes,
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
      if (levelId === 1) return true;
      return this.completedLevels.has(levelId - 1);
    }

    markCompleted(levelId) {
      if (levelId >= 1 && levelId <= this.totalLevels) {
        this.completedLevels.add(levelId);
        this.save();
      }
    }

    recordLevelResult(levelId, score, clearSeconds) {
      if (levelId < 1 || levelId > this.totalLevels) return;
      const key = String(levelId);
      const prevBest = this.bestScores[key] || 0;
      if (score > prevBest) {
        this.bestScores[key] = Math.round(score);
      }
      const prevTime = this.bestTimes[key];
      if (!prevTime || clearSeconds < prevTime) {
        this.bestTimes[key] = Math.max(1, Math.round(clearSeconds));
      }
      this.completedLevels.add(levelId);
      this.save();
    }

    getBestScore(levelId) {
      return this.bestScores[String(levelId)] || 0;
    }

    getTotalHighScore() {
      let sum = 0;
      for (let id = 1; id <= this.totalLevels; id += 1) {
        sum += this.bestScores[String(id)] || 0;
      }
      return sum;
    }

    getHighestUnlockedLevel() {
      let highest = 1;
      for (let id = 2; id <= this.totalLevels; id += 1) {
        if (this.isUnlocked(id)) highest = id;
        else break;
      }
      return highest;
    }

    resetProgress() {
      this.completedLevels.clear();
      this.bestScores = {};
      this.bestTimes = {};
      this.save();
    }
  }

  /**
   * Zero-dependency Web Audio synthesizer for UI, mechanical rotation, alignment lock, and splashes.
   */
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this._lastWaterSoundAt = 0;
      this._ambientNodes = null;
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (!this.enabled) {
        this.stopAmbient();
      } else if (this.ctx) {
        this.startAmbient();
      }
    }

    _ensureContext() {
      if (!this.enabled) return null;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      if (!this._ambientNodes) this.startAmbient();
      return this.ctx;
    }

    startAmbient() {
      try {
        if (!this.enabled || !this.ctx || this._ambientNodes) return;
        const ctx = this.ctx;

        // Low underground volcanic obsidian rumble oscillator + slow breathing LFO
        const rumbleOsc = ctx.createOscillator();
        const lfoOsc = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const rumbleGain = ctx.createGain();

        rumbleOsc.type = 'triangle';
        rumbleOsc.frequency.setValueAtTime(46, ctx.currentTime);
        rumbleGain.gain.setValueAtTime(0.016, ctx.currentTime);

        lfoOsc.type = 'sine';
        lfoOsc.frequency.setValueAtTime(0.16, ctx.currentTime);
        lfoGain.gain.setValueAtTime(0.007, ctx.currentTime);
        lfoOsc.connect(lfoGain);
        lfoGain.connect(rumbleGain.gain);

        rumbleOsc.connect(rumbleGain);
        rumbleGain.connect(ctx.destination);
        rumbleOsc.start();
        lfoOsc.start();

        // Filtered subterranean thermal draft loop (2s reusable noise buffer)
        const noiseLen = Math.floor(ctx.sampleRate * 2.0);
        const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < noiseLen; i += 1) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.04 * white) / 1.04;
          ch[i] = lastOut * 2.5;
        }
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;
        noiseSrc.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(165, ctx.currentTime);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.018, ctx.currentTime);

        noiseSrc.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noiseSrc.start();

        this._ambientNodes = { rumbleOsc, lfoOsc, noiseSrc };
      } catch (_) {}
    }

    stopAmbient() {
      if (!this._ambientNodes) return;
      try {
        this._ambientNodes.rumbleOsc.stop();
        this._ambientNodes.lfoOsc.stop();
        this._ambientNodes.noiseSrc.stop();
      } catch (_) {}
      this._ambientNodes = null;
    }

    playTone(frequency, duration = 0.08, type = 'triangle', volume = 0.06) {
      try {
        const ctx = this._ensureContext();
        if (!ctx) return;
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
      } catch (_) {}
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

    playAlignmentLock() {
      this.playTone(520, 0.07, 'sine', 0.045);
      setTimeout(() => this.playTone(680, 0.1, 'sine', 0.04), 50);
    }

    playGearTick(speedRatio, wrongOrMisaligned) {
      try {
        const ctx = this._ensureContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (wrongOrMisaligned) {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(84 + speedRatio * 34, now);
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
      } catch (_) {}
    }

    playSplash(intensity = 1) {
      const nowMs = performance.now();
      if (nowMs - this._lastWaterSoundAt < 90) return;
      this._lastWaterSoundAt = nowMs;
      const base = 440 + Math.random() * 240;
      this.playTone(base, 0.09, 'sine', Math.min(0.045, 0.022 * intensity));
      setTimeout(() => this.playTone(base * 1.32, 0.07, 'sine', 0.015), 28);
    }

    playLocked() {
      this.playTone(130, 0.11, 'sawtooth', 0.04);
    }

    playComplete(isGrandFinale = false) {
      if (isGrandFinale) {
        this.playTone(392.0, 0.14, 'triangle', 0.06);
        setTimeout(() => this.playTone(523.25, 0.14, 'triangle', 0.06), 85);
        setTimeout(() => this.playTone(659.25, 0.16, 'triangle', 0.06), 170);
        setTimeout(() => this.playTone(783.99, 0.22, 'sine', 0.06), 260);
        setTimeout(() => this.playTone(1046.5, 0.34, 'sine', 0.055), 360);
      } else {
        this.playTone(440, 0.12, 'triangle', 0.06);
        setTimeout(() => this.playTone(587.33, 0.18, 'triangle', 0.06), 75);
        setTimeout(() => this.playTone(783.99, 0.22, 'sine', 0.05), 160);
      }
    }

    playFailure() {
      this.playTone(220, 0.14, 'sawtooth', 0.05);
      setTimeout(() => this.playTone(164.8, 0.16, 'sawtooth', 0.05), 100);
      setTimeout(() => this.playTone(110.0, 0.24, 'triangle', 0.055), 210);
      setTimeout(() => this.playTone(68.0, 0.32, 'triangle', 0.05), 330);
    }

    playVentWarning() {
      this.playTone(210, 0.09, 'sawtooth', 0.024);
      setTimeout(() => this.playTone(255, 0.09, 'sawtooth', 0.022), 110);
    }

    playVentErupt() {
      try {
        const ctx = this._ensureContext();
        if (!ctx) return;
        const duration = 0.28;
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i += 1) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(680, ctx.currentTime);
        filter.Q.setValueAtTime(1.4, ctx.currentTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.09, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start();
      } catch (_) {}
    }

    playPlayerScorch() {
      this.playTone(145, 0.14, 'sawtooth', 0.055);
      setTimeout(() => this.playTone(95, 0.16, 'triangle', 0.05), 55);
    }
  }

  /**
   * Lightweight asset registry & loader.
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
   * Tracks keyboard and normalized pointer input in logical canvas coordinates.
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
      this._onBlur = this._handleWindowBlur.bind(this);
    }

    attach() {
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('blur', this._onBlur);
      this.canvas.addEventListener('pointermove', this._onPointerMove);
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      window.addEventListener('pointerup', this._onPointerUp);
      this.canvas.addEventListener('pointercancel', this._onPointerUp);
      this.canvas.addEventListener('pointerleave', this._onPointerLeave);
      this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    }

    detach() {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('blur', this._onBlur);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      window.removeEventListener('pointerup', this._onPointerUp);
      this.canvas.removeEventListener('pointercancel', this._onPointerUp);
      this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
      this.canvas.removeEventListener('wheel', this._onWheel);
    }

    _handleWindowBlur() {
      this.keys.clear();
      this.justPressedKeys.clear();
      this.pointer.pressed = false;
      this.pointer.justPressed = false;
      this.pointer.justReleased = true;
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
      if (rect.width <= 0 || rect.height <= 0) return;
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
      if (this.pointer.pressed) this.pointer.justReleased = true;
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
      this.lavaBubbles = [];
      this._backdropCache = null;
      this._backdropKey = '';
      this._initParticles(emberCount, ashCount);
    }

    _initParticles(emberCount, ashCount) {
      this.embers = [];
      this.ash = [];
      this.lavaBubbles = [];
      for (let i = 0; i < emberCount; i += 1) this.embers.push(this._createEmber(true));
      for (let i = 0; i < ashCount; i += 1) this.ash.push(this._createAsh(true));
      for (let i = 0; i < 12; i += 1) {
        this.lavaBubbles.push({
          x: 70 + ((i + 0.5) / 12) * (this.width - 140) + (Math.random() - 0.5) * 36,
          duration: 2.2 + Math.random() * 1.8,
          cycleOffset: Math.random() * 4.0,
          maxRadius: 5.5 + Math.random() * 5.5
        });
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
      if (!this.particlesEnabled) return;
      const speedScale = this.reducedMotion ? 0.4 : 1;

      for (let i = 0; i < this.embers.length; i += 1) {
        const ember = this.embers[i];
        ember.y -= ember.speedY * speedScale * dt;
        ember.x += Math.sin(elapsedTime * 1.4 + ember.driftPhase) * ember.driftAmplitude * speedScale * dt;
        if (ember.y < -12) this.embers[i] = this._createEmber(false);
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

    _ensureBackdropCache(levelData, showGrid) {
      const key = `${levelData.id}:${showGrid ? 1 : 0}`;
      if (this._backdropCache && this._backdropKey === key) {
        return this._backdropCache;
      }
      const { width, height } = this;
      const palette = GAME_CONFIG.palette;
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');

      const bgGrad = octx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, palette.skyTop);
      bgGrad.addColorStop(0.55, '#190d0e');
      bgGrad.addColorStop(1, palette.skyBottom);
      octx.fillStyle = bgGrad;
      octx.fillRect(0, 0, width, height);

      if (showGrid) this._renderCalibrationGrid(octx, width, height, palette.gridLine);
      this._renderCavernSilhouettes(octx, width, height, palette, levelData);

      this._backdropCache = off;
      this._backdropKey = key;
      return off;
    }

    render(ctx, elapsedTime, levelData, options = {}) {
      const { width, height } = this;
      const palette = GAME_CONFIG.palette;
      const showGrid = options.showGrid !== false;
      const waveTime = this.reducedMotion ? elapsedTime * 0.35 : elapsedTime;

      const backdrop = this._ensureBackdropCache(levelData, showGrid);
      ctx.drawImage(backdrop, 0, 0);

      const magmaY = height * levelData.magmaBaseHeight;
      const pulse = 0.25 + Math.sin(waveTime * 1.6) * 0.04;
      const glowGrad = ctx.createRadialGradient(width * 0.5, magmaY + 40, 40, width * 0.5, magmaY, width * 0.68);
      glowGrad.addColorStop(0, `rgba(255, 110, 32, ${pulse.toFixed(3)})`);
      glowGrad.addColorStop(0.55, 'rgba(201, 42, 42, 0.14)');
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      if (levelData.isGrandFinale) {
        const apexPulse = 0.14 + Math.sin(waveTime * 2.4) * 0.05;
        const apexAura = ctx.createRadialGradient(width * 0.5, 220, 20, width * 0.5, 240, 460);
        apexAura.addColorStop(0, `rgba(255, 209, 102, ${apexPulse.toFixed(3)})`);
        apexAura.addColorStop(0.5, 'rgba(255, 110, 32, 0.08)');
        apexAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = apexAura;
        ctx.fillRect(0, 0, width, height);
      }

      if (this.particlesEnabled) {
        ctx.fillStyle = '#bca59b';
        for (let i = 0; i < this.ash.length; i += 1) {
          const f = this.ash[i];
          ctx.globalAlpha = f.alpha;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let i = 0; i < this.embers.length; i += 1) {
          const e = this.embers[i];
          ctx.globalAlpha = e.alpha;
          ctx.fillStyle = i % 3 === 0 ? palette.magmaCore : palette.magmaSurface;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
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

    _renderCavernSilhouettes(ctx, width, height, palette, levelData) {
      const b = levelData && levelData.layout && levelData.layout.bounds
        ? levelData.layout.bounds
        : { left: 136, right: width - 136, top: 72 };
      const leftWall = b.left ?? 136;
      const rightWall = b.right ?? (width - 136);
      const topCeil = b.top ?? 72;

      ctx.save();
      ctx.fillStyle = palette.basaltDark;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(leftWall + 12, 0);
      ctx.lineTo(leftWall - 4, 175);
      ctx.lineTo(leftWall, 360);
      ctx.lineTo(leftWall - 10, 540);
      ctx.lineTo(leftWall, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(width, 0);
      ctx.lineTo(rightWall - 12, 0);
      ctx.lineTo(rightWall + 4, 190);
      ctx.lineTo(rightWall, 370);
      ctx.lineTo(rightWall + 10, 540);
      ctx.lineTo(rightWall, height);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width, topCeil);
      ctx.lineTo(width - 220, Math.max(46, topCeil - 10));
      ctx.lineTo(width * 0.5, topCeil - 2);
      ctx.lineTo(220, Math.max(46, topCeil - 10));
      ctx.lineTo(0, topCeil);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = palette.basaltEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(leftWall + 12, 0);
      ctx.lineTo(leftWall - 4, 175);
      ctx.lineTo(leftWall, 360);
      ctx.lineTo(leftWall - 10, 540);
      ctx.lineTo(leftWall, height);
      ctx.moveTo(rightWall - 12, 0);
      ctx.lineTo(rightWall + 4, 190);
      ctx.lineTo(rightWall, 370);
      ctx.lineTo(rightWall + 10, 540);
      ctx.lineTo(rightWall, height);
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
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = GAME_CONFIG.palette.magmaCore;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = GAME_CONFIG.palette.magmaGlow;
      ctx.shadowBlur = 14;
      ctx.stroke();

      // Animated lava bubbling & molten pop rings along magma surface
      if (this.lavaBubbles && this.lavaBubbles.length > 0) {
        ctx.shadowBlur = 0;
        for (let i = 0; i < this.lavaBubbles.length; i += 1) {
          const b = this.lavaBubbles[i];
          const phase = ((elapsedTime + b.cycleOffset) % b.duration) / b.duration;
          const surfWave =
            Math.sin(b.x * 0.012 + elapsedTime * 1.8) * 9 +
            Math.cos(b.x * 0.025 - elapsedTime * 1.2) * 4.05;
          const by = baseLineY + surfWave + 4;

          if (phase < 0.72) {
            const grow = phase / 0.72;
            const r = b.maxRadius * (0.35 + grow * 0.65);
            const rise = grow * 5;
            ctx.fillStyle = `rgba(255, 198, 88, ${(0.52 + grow * 0.35).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(b.x, by - rise, r, Math.PI, 0);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 240, 180, 0.75)';
            ctx.lineWidth = 1.25;
            ctx.stroke();
          } else {
            const popFrac = (phase - 0.72) / 0.28;
            const ringR = b.maxRadius * (1 + popFrac * 0.9);
            ctx.globalAlpha = 1 - popFrac;
            ctx.strokeStyle = '#ffd166';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(b.x, by - 5 - popFrac * 10, ringR, Math.PI * 1.1, -0.1);
            ctx.stroke();

            ctx.fillStyle = '#fff1b8';
            ctx.beginPath();
            ctx.arc(b.x - popFrac * 7, by - 7 - popFrac * 14, 1.6, 0, Math.PI * 2);
            ctx.arc(b.x + popFrac * 7, by - 8 - popFrac * 16, 1.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }
      ctx.restore();

      if (this.scorchFlashTimer > 0.05) {
        ctx.save();
        ctx.globalAlpha = this.scorchFlashTimer;
        ctx.fillStyle = '#ffb74d';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCORCHED!', this.x, this.y - 64 - (1 - this.scorchFlashTimer) * 14);
        ctx.restore();
      }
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

      if (this.scorchFlashTimer > 0.05) {
        ctx.save();
        ctx.globalAlpha = this.scorchFlashTimer;
        ctx.fillStyle = '#ffb74d';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCORCHED!', this.x, this.y - 64 - (1 - this.scorchFlashTimer) * 14);
        ctx.restore();
      }
    }
  }

  /**
   * Upper Cistern Container with target indicator, target progress bar, green success feedback,
   * and wrong-delivery warning feedback.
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
      this.successFlashTimer = 0;
      this.warningFlashTimer = 0;
      this.lastGainVolume = 0;
      this.isTargeted = false;
      this.isComplete = false;
      this.stageOrder = config.stageOrder || 1;
      this.isMaster = Boolean(config.isMaster);
      this.requiresCisternIds = Array.isArray(config.requiresCisternIds) ? config.requiresCisternIds : [];
      this.isSequenceLocked = this.requiresCisternIds.length > 0;
    }

    evaluateSequenceLock(cisternsById) {
      if (this.requiresCisternIds.length === 0) {
        this.isSequenceLocked = false;
        return;
      }
      this.isSequenceLocked = this.requiresCisternIds.some((reqId) => {
        const prereq = cisternsById.get(reqId);
        return !prereq || !prereq.isComplete;
      });
    }

    getCenterX() {
      return this.x + this.w * 0.5;
    }

    getMouthY() {
      return this.y;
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
      if (this.rippleEnergy > 0) this.rippleEnergy = Math.max(0, this.rippleEnergy - dt * 2.6);
      if (this.successFlashTimer > 0) this.successFlashTimer = Math.max(0, this.successFlashTimer - dt * 1.9);
      if (this.warningFlashTimer > 0) this.warningFlashTimer = Math.max(0, this.warningFlashTimer - dt * 2.2);
    }

    /**
     * Resolves collision against cistern walls/floor and verifies destination match.
     * @returns {{ delivered: boolean, rejected: boolean, splashX: number, splashY: number }}
     */
    collideAndCheckDelivery(parcel, restitution) {
      const innerLeft = this.x + 4;
      const innerRight = this.x + this.w - 4;
      const innerBottom = this.bottomY - 4;
      const r = parcel.radius;

      if (parcel.y + r > this.y && parcel.y - r < this.bottomY) {
        const insideMouthX = parcel.x > innerLeft && parcel.x < innerRight;
        if (!insideMouthX) {
          if (parcel.x < this.x && parcel.x + r > this.x) {
            parcel.x = this.x - r;
            parcel.vx = -Math.abs(parcel.vx) * restitution;
          } else if (parcel.x > this.x + this.w && parcel.x - r < this.x + this.w) {
            parcel.x = this.x + this.w + r;
            parcel.vx = Math.abs(parcel.vx) * restitution;
          }
          return { delivered: false, rejected: false, splashX: parcel.x, splashY: parcel.y };
        }

        if (parcel.x - r < innerLeft) {
          parcel.x = innerLeft + r;
          parcel.vx = Math.abs(parcel.vx) * restitution;
        } else if (parcel.x + r > innerRight) {
          parcel.x = innerRight - r;
          parcel.vx = -Math.abs(parcel.vx) * restitution;
        }

        const surfaceY = Math.min(innerBottom, this.getWaterSurfaceY());
        if (parcel.y + r >= surfaceY) {
          // Verify water parcel reached its intended aligned target cistern & unlocked sequence stage without overflowing
          const isValidDestination = !parcel.targetCistern || parcel.targetCistern === this;
          if (!isValidDestination || this.isSequenceLocked || this.isComplete) {
            this.warningFlashTimer = 1;
            return { delivered: false, rejected: true, splashX: parcel.x, splashY: surfaceY };
          }

          this.deliveredVolume = Math.min(this.capacity, this.deliveredVolume + parcel.volume);
          this.deliveredParcels += 1;
          this.lastGainVolume = parcel.volume;
          this.rippleEnergy = Math.min(1, this.rippleEnergy + 0.65);
          this.successFlashTimer = 1;
          this.isComplete = this.deliveredVolume >= this.targetVolume;
          return { delivered: true, rejected: false, splashX: parcel.x, splashY: surfaceY };
        }
      }

      return { delivered: false, rejected: false, splashX: parcel.x, splashY: parcel.y };
    }

    render(ctx, elapsedTime, targetVisibility = 1, fogWarning = false) {
      const p = GAME_CONFIG.palette;
      const fillRatio = this.getFillRatio();
      const surfaceY = this.getWaterSurfaceY();
      const cx = this.getCenterX();

      ctx.save();

      // 1. Cistern stone/iron body with green success, master gold trim, or warning outline
      ctx.fillStyle = this.isMaster ? 'rgba(24, 16, 12, 0.96)' : 'rgba(13, 15, 22, 0.92)';
      ctx.strokeStyle = this.warningFlashTimer > 0
        ? p.errorRed
        : this.successFlashTimer > 0 || this.isComplete
          ? p.successGreen
          : this.isMaster && !this.isSequenceLocked
            ? '#ffd166'
            : this.isTargeted
              ? '#38bdf8'
              : '#604b47';
      ctx.lineWidth = this.isMaster || this.isComplete || this.successFlashTimer > 0 || this.warningFlashTimer > 0 ? 2.6 : 1.75;
      ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.strokeRect(this.x, this.y, this.w, this.h);

      if (this.isMaster) {
        ctx.strokeStyle = this.isComplete ? '#52d681' : 'rgba(255, 209, 102, 0.5)';
        ctx.lineWidth = 1.25;
        ctx.strokeRect(this.x - 4, this.y - 4, this.w + 8, this.h + 8);
      }

      // Green success highlight inside cistern on delivery
      if (this.successFlashTimer > 0) {
        ctx.fillStyle = `rgba(82, 214, 129, ${(this.successFlashTimer * 0.24).toFixed(3)})`;
        ctx.fillRect(this.x + 2, this.y + 2, this.w - 4, this.h - 4);

        // Expanding green success halo at rim
        ctx.strokeStyle = `rgba(82, 214, 129, ${this.successFlashTimer.toFixed(2)})`;
        ctx.lineWidth = 2;
        const expand = (1 - this.successFlashTimer) * 14;
        ctx.strokeRect(this.x - expand * 0.5, this.y - expand * 0.5, this.w + expand, this.h + expand);
      }

      // 2. Rising water column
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

      // Sight-glass graduation ticks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      for (let t = 1; t <= 3; t += 1) {
        const ty = this.y + (this.h * t) / 4;
        ctx.beginPath();
        ctx.moveTo(this.x + 4, ty);
        ctx.lineTo(this.x + 11, ty);
        ctx.stroke();
      }

      // 3. Target Progress Bar & Target Indicator above cistern (obscured/invisible as fog thickens)
      if (targetVisibility > 0.02) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, targetVisibility));

        const barW = Math.max(this.w + 6, 72);
        const barH = 7;
        const barX = cx - barW * 0.5;
        const barY = this.y - 16;

        ctx.fillStyle = 'rgba(12, 13, 18, 0.9)';
        ctx.strokeStyle = this.isComplete ? p.successGreen : 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.fillRect(barX, barY, barW, barH);
        ctx.strokeRect(barX, barY, barW, barH);

        if (fillRatio > 0) {
          ctx.fillStyle = this.isComplete || this.successFlashTimer > 0 ? p.successGreen : '#38bdf8';
          ctx.fillRect(barX + 1, barY + 1, (barW - 2) * fillRatio, barH - 2);
        }

        // Volume / Target progress readout
        ctx.textAlign = 'center';
        ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.fillStyle = this.isComplete ? '#7eeaa4' : this.isSequenceLocked ? '#ffb74d' : '#bae6fd';
        const statusText = this.isComplete
          ? `TARGET MET ✓`
          : this.isSequenceLocked
            ? `STAGE ${this.stageOrder} LOCKED 🔒`
            : `${Math.round(this.deliveredVolume)}/${this.targetVolume}L (${Math.round(fillRatio * 100)}%)`;
        ctx.fillText(statusText, cx, barY - 6);

        // Animated Target Indicator Chevron above incomplete cisterns
        const chevronBob = this.isComplete ? 0 : Math.sin(elapsedTime * 4.5) * 3;
        const chevY = barY - 22 + chevronBob;
        ctx.fillStyle = this.isComplete
          ? p.successGreen
          : this.isSequenceLocked
            ? '#ff7a7a'
            : fogWarning && !this.isComplete && Math.floor(elapsedTime * 8) % 2 === 0
              ? '#ff7a7a'
              : this.isTargeted
                ? p.successGreen
                : p.accentGold;

        if (this.isComplete) {
          ctx.font = '700 10px system-ui, -apple-system, "Segoe UI", sans-serif';
          ctx.fillText(this.label.toUpperCase(), cx, chevY);
        } else {
          ctx.beginPath();
          ctx.moveTo(cx - 6, chevY - 5);
          ctx.lineTo(cx + 6, chevY - 5);
          ctx.lineTo(cx, chevY + 3);
          ctx.closePath();
          ctx.fill();

          ctx.font = '700 9.5px system-ui, -apple-system, "Segoe UI", sans-serif';
          ctx.fillText(
            this.isSequenceLocked ? `LOCKED (STG ${this.stageOrder})` : this.isTargeted ? 'TARGET LOCKED' : 'TARGET',
            cx,
            chevY - 10
          );
        }

        ctx.restore();
      } else if (!this.isComplete) {
        // Subtle low-alpha echo ripple when indicator is invisible in dense fog
        ctx.save();
        ctx.globalAlpha = 0.14 + Math.sin(elapsedTime * 3.5) * 0.06;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(cx, this.y - 12, 8 + Math.sin(elapsedTime * 3.5) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Floating green +Volume delivery badge
      if (this.successFlashTimer > 0.1) {
        const rise = (1 - this.successFlashTimer) * 18;
        ctx.globalAlpha = this.successFlashTimer;
        ctx.fillStyle = '#7eeaa4';
        ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.fillText(`+${this.lastGainVolume}L ✓`, cx, this.y + 18 - rise);
      }

      ctx.restore();

      if (this.scorchFlashTimer > 0.05) {
        ctx.save();
        ctx.globalAlpha = this.scorchFlashTimer;
        ctx.fillStyle = '#ffb74d';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCORCHED!', this.x, this.y - 64 - (1 - this.scorchFlashTimer) * 14);
        ctx.restore();
      }
    }
  }

  /**
   * Discrete Water Parcel entity flowing from lower reservoirs through aligned Archimedes screws
   * into upper target cisterns.
   */
  class WaterParcel {
    constructor(id, reservoir, radius, volume) {
      this.id = id;
      this.reservoir = reservoir;
      this.pump = reservoir.pump;
      this.targetCistern = null;
      this.radius = radius;
      this.volume = volume;

      this.state = 'reservoir';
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
      this.targetCistern = null;
      this.trail.length = 0;
    }

    enterScrew(targetCistern) {
      this.state = 'screw';
      this.screwProgress = 0.04;
      this.targetCistern = targetCistern;
      this.trail.length = 0;
      const pos = this.pump.getScrewWorldPosition(this.screwProgress);
      this.x = pos.x;
      this.y = pos.y;
    }

    update(dt, physics, elapsedTime, scene) {
      if (this.state === 'delivered') return;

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
        if (this.pump.canTransferWater) {
          const rpmRatio = this.pump.rpm / Math.max(1, this.pump.maxRpm);
          const climbRate = (0.34 + rpmRatio * 0.72) * physics.spiralCarryFactor;
          this.screwProgress += climbRate * dt;

          if (this.screwProgress >= 1) {
            const exit = this.pump.getSpoutExit();
            this.state = 'airborne';
            this.x = exit.x;
            this.y = exit.y;
            this.vx = exit.dirX * (22 + rpmRatio * 14);
            this.vy = 20;
            this.trail.length = 0;
            scene.spawnWaterSplash(exit.x, exit.y, 4, '#7dd3fc');
            return;
          }
        } else if (this.pump.isInterrupted) {
          // Active vent steam surge forcibly pushes in-barrel parcels downward
          this.screwProgress -= 1.05 * dt;
        } else if (this.pump.isWrongDirection || !this.pump.isPositionAligned) {
          // Incorrect rotation or misaligned pump pushes water downward — NEVER transfers upward
          const rpmRatio = this.pump.rpm / Math.max(1, this.pump.maxRpm);
          this.screwProgress -= (0.7 + rpmRatio * 0.85) * dt;
        } else {
          this.screwProgress -= 0.48 * dt;
        }

        if (this.screwProgress <= 0) {
          this._placeInReservoir();
          scene.spawnWaterSplash(this.x, this.reservoir.surfaceY, 3, '#7dd3fc');
          return;
        }

        const pos = this.pump.getScrewWorldPosition(this.screwProgress);
        this.x = pos.x;
        this.y = pos.y;
        return;
      }

      if (this.state === 'airborne') {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 5) this.trail.shift();

        this.vy += physics.gravity * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        for (let i = 0; i < scene.cisterns.length; i += 1) {
          const cistern = scene.cisterns[i];
          const res = cistern.collideAndCheckDelivery(this, physics.parcelRestitution);
          if (res.delivered) {
            this.state = 'delivered';
            scene.spawnWaterSplash(res.splashX, res.splashY, 9, '#52d681');
            if (scene.sfx) scene.sfx.playSplash(1);
            scene.ensureReservoirSupply(this.reservoir, this.targetCistern);
            return;
          }
          if (res.rejected) {
            scene.spawnWaterSplash(res.splashX, res.splashY, 6, '#ff7a7a');
            this._placeInReservoir();
            return;
          }
        }

        const bounds = scene.layout.bounds;
        if (this.x - this.radius < bounds.left) {
          this.x = bounds.left + this.radius;
          this.vx = Math.abs(this.vx) * physics.parcelRestitution;
        } else if (this.x + this.radius > bounds.right) {
          this.x = bounds.right - this.radius;
          this.vx = -Math.abs(this.vx) * physics.parcelRestitution;
        }

        if (this.y + this.radius >= bounds.bottom) {
          scene.spawnWaterSplash(this.x, bounds.bottom - 2, 5, '#7dd3fc');
          this._placeInReservoir();
        }
      }
    }

    render(ctx) {
      if (this.state === 'delivered') return;
      const p = GAME_CONFIG.palette;
      ctx.save();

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

      if (this.scorchFlashTimer > 0.05) {
        ctx.save();
        ctx.globalAlpha = this.scorchFlashTimer;
        ctx.fillStyle = '#ffb74d';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCORCHED!', this.x, this.y - 64 - (1 - this.scorchFlashTimer) * 14);
        ctx.restore();
      }
    }
  }

  /**
   * Per-level Resource Management System tracking Energy/Battery and Thermal Pressure.
   * Enforces resource limits, hysteresis recovery, and low-resource warning states.
   */
  class ResourceManager {
    constructor(config) {
      const cfg = config || {};
      this.maxEnergy = cfg.maxEnergy ?? 100;
      this.energy = cfg.initialEnergy ?? this.maxEnergy;
      this.energyDrainRate = cfg.energyDrainRate ?? 14;
      this.energyRegenRate = cfg.energyRegenRate ?? 16;
      this.requireSafeRechargeZone = Boolean(cfg.requireSafeRechargeZone);
      this.lowEnergyThreshold = cfg.lowEnergyThreshold ?? 25;

      this.maxPressure = cfg.maxPressure ?? 100;
      this.pressure = cfg.initialPressure ?? 85;
      this.enableHighPressure = Boolean(cfg.enableHighPressure);
      this.pressureEquilibrium = cfg.pressureEquilibrium ?? 55;
      this.pressureRecoveryRate = cfg.pressureRecoveryRate ?? 7.5;
      this.pressureBuildupExcess = cfg.pressureBuildupExcess ?? 14;
      this.pressureDrainWrong = cfg.pressureDrainWrong ?? 16;
      this.pressureDrainVent = cfg.pressureDrainVent ?? 8;
      this.pressureRegenRate = cfg.pressureRegenRate ?? 11;
      this.lowPressureThreshold = cfg.lowPressureThreshold ?? 25;
      this.highPressureThreshold = cfg.highPressureThreshold ?? 78;
      this.overpressureCritical = cfg.overpressureCritical ?? 97;
      this.overpressureTimeout = cfg.overpressureTimeout ?? 3.0;
      this.overpressureTimer = 0;

      this.isLowEnergy = false;
      this.isEnergyDepleted = false;
      this.isLowPressure = false;
      this.isPressureCritical = false;
      this.isHighPressure = false;
      this.isOverpressureCritical = false;
      this.isOverpressureRuptured = false;
      this.activeRechargeZone = null;
    }

    update(dt, pumps, activeVentCount, activeRechargeZone = null) {
      this.activeRechargeZone = activeRechargeZone || null;
      let activeWork = 0;
      let wrongWork = 0;
      let excessWork = 0;
      let activeCount = 0;
      let anyTilting = false;

      for (let i = 0; i < pumps.length; i += 1) {
        const p = pumps[i];
        const rpmRatio = p.rpm / Math.max(1, p.maxRpm);
        if (p.direction !== 'IDLE') {
          activeWork += rpmRatio;
          activeCount += 1;
          if (p.isWrongDirection || p.isWrongRoute || p.isMisalignedWarning) {
            wrongWork += 0.6 + rpmRatio * 0.6;
          }
          if (p.rpm > p.optimalRpmMax) {
            excessWork += ((p.rpm - p.optimalRpmMax) / Math.max(1, p.maxRpm - p.optimalRpmMax)) + 0.35;
          }
        }
        if (p.isDraggingSpout || p._heldTiltDir !== 0) {
          anyTilting = true;
        }
      }
      if (activeCount >= 2 && activeWork > 1.25) {
        excessWork += (activeWork - 1.25) * 0.85;
      }

      // 1. Energy / Battery drain & designated safe-pad recharge
      if (activeWork > 0.05 || anyTilting) {
        const drain = (activeWork * this.energyDrainRate) + (anyTilting ? 3.5 : 0);
        this.energy = Math.max(0, this.energy - drain * dt);
      }

      if (this.requireSafeRechargeZone) {
        if (this.activeRechargeZone) {
          const padRate = this.activeRechargeZone.energyRegenRate ?? 28;
          this.energy = Math.min(this.maxEnergy, this.energy + padRate * dt);
        }
      } else if (activeWork <= 0.05 && !anyTilting) {
        this.energy = Math.min(this.maxEnergy, this.energy + this.energyRegenRate * dt);
      }

      if (this.energy <= 0.1) {
        this.energy = 0;
        this.isEnergyDepleted = true;
      } else if (this.isEnergyDepleted && this.energy >= 16) {
        this.isEnergyDepleted = false;
      }
      this.isLowEnergy = this.energy <= this.lowEnergyThreshold;

      // 2. Thermal Pressure equilibrium, buildup (excessive operation) & drain (wrong/vents)
      const ventLoss = activeVentCount * this.pressureDrainVent;
      const wrongLoss = wrongWork * this.pressureDrainWrong;
      const totalPressureDrain = ventLoss + wrongLoss;

      if (this.enableHighPressure) {
        if (excessWork > 0) {
          this.pressure = Math.min(this.maxPressure, this.pressure + excessWork * this.pressureBuildupExcess * dt);
        } else if (totalPressureDrain > 0) {
          this.pressure = Math.max(0, this.pressure - totalPressureDrain * dt);
        } else {
          const reliefRate = this.activeRechargeZone
            ? (this.activeRechargeZone.pressureReliefRate ?? 20)
            : this.pressureRecoveryRate;
          const delta = this.pressureEquilibrium - this.pressure;
          const step = Math.sign(delta) * Math.min(Math.abs(delta), reliefRate * dt);
          this.pressure = Math.max(0, Math.min(this.maxPressure, this.pressure + step));
        }

        this.isHighPressure = this.pressure >= this.highPressureThreshold;
        this.isOverpressureCritical = this.pressure >= this.overpressureCritical;
        if (this.isOverpressureCritical) {
          this.overpressureTimer += dt;
          if (this.overpressureTimer >= this.overpressureTimeout) {
            this.isOverpressureRuptured = true;
          }
        } else {
          this.overpressureTimer = Math.max(0, this.overpressureTimer - dt * 1.5);
        }
      } else {
        if (totalPressureDrain > 0) {
          this.pressure = Math.max(0, this.pressure - totalPressureDrain * dt);
        } else {
          this.pressure = Math.min(this.maxPressure, this.pressure + this.pressureRegenRate * dt);
        }
      }

      if (this.pressure <= 5) {
        this.isPressureCritical = true;
      } else if (this.isPressureCritical && this.pressure >= 22) {
        this.isPressureCritical = false;
      }
      this.isLowPressure = this.pressure <= this.lowPressureThreshold;
    }

    getEnergyPercent() {
      return Math.round((this.energy / Math.max(1, this.maxEnergy)) * 100);
    }

    getPressurePercent() {
      return Math.round((this.pressure / Math.max(1, this.maxPressure)) * 100);
    }

    canDrivePumps() {
      return !this.isEnergyDepleted;
    }

    canLiftWater() {
      return !this.isPressureCritical && !this.isEnergyDepleted;
    }
  }

  /**
   * Drifting Volcanic Fog Visibility System.
   * Cycles periodically through clear, warning, thickening, dense, and clearing states.
   * Obscures distant target indicators while keeping essential player controls accessible.
   */
  class VolcanicFogSystem {
    constructor(config, bounds) {
      const cfg = config || {};
      this.bounds = bounds;
      this.maxDensity = cfg.maxDensity ?? 0.55;
      this.driftSpeed = cfg.driftSpeed ?? 42;
      this.clearDuration = cfg.clearDuration ?? 7.0;
      this.warningDuration = cfg.warningDuration ?? 2.2;
      this.fadeDuration = cfg.fadeDuration ?? 1.8;
      this.thickDuration = cfg.thickDuration ?? 5.5;
      this.initialOffset = cfg.initialOffset ?? 0;
      this.focusZone = cfg.focusZone || null;
      this.vanishThreshold = cfg.vanishThreshold ?? 0.88;

      this.cycleDuration =
        this.clearDuration +
        this.warningDuration +
        this.fadeDuration * 2 +
        this.thickDuration;

      this.state = 'clear'; // 'clear' | 'warning' | 'thickening' | 'dense' | 'clearing'
      this.currentDensity = 0;
      this.timeUntilThick = this.clearDuration + this.warningDuration;
      this.timeUntilClear = 0;
      this.isWarning = false;
      this.isTargetsInvisible = false;

      this.clouds = [];
      this._fogSprite = this._createFogSprite();
      this._initClouds();
    }

    _createFogSprite() {
      const size = 128;
      const half = size * 0.5;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      const g = octx.createRadialGradient(half, half, half * 0.15, half, half, half);
      g.addColorStop(0, 'rgba(38, 22, 22, 1)');
      g.addColorStop(0.55, 'rgba(24, 15, 17, 0.65)');
      g.addColorStop(1, 'rgba(18, 12, 13, 0)');
      octx.fillStyle = g;
      octx.fillRect(0, 0, size, size);
      return off;
    }

    _initClouds() {
      const arenaW = this.bounds.right - this.bounds.left;
      const arenaH = this.bounds.bottom - this.bounds.top;
      const layerSpecs = [
        { count: 10, speedScale: 0.65, radiusMin: 95, radiusMax: 155, alpha: 0.48, tint: 'rgba(26, 17, 19, 1)' },
        { count: 10, speedScale: 1.0, radiusMin: 80, radiusMax: 135, alpha: 0.58, tint: 'rgba(42, 22, 20, 1)' },
        { count: 8, speedScale: 1.4, radiusMin: 70, radiusMax: 120, alpha: 0.68, tint: 'rgba(18, 12, 14, 1)' }
      ];

      this.clouds = [];
      layerSpecs.forEach((spec, layerIndex) => {
        for (let i = 0; i < spec.count; i += 1) {
          this.clouds.push({
            x: this.bounds.left - 120 + (i / spec.count) * (arenaW + 240) + (Math.random() - 0.5) * 40,
            y: this.bounds.top + 35 + Math.random() * (arenaH - 45),
            radius: spec.radiusMin + Math.random() * (spec.radiusMax - spec.radiusMin),
            speedScale: spec.speedScale,
            alpha: spec.alpha,
            tint: spec.tint,
            bobPhase: Math.random() * Math.PI * 2,
            layerIndex
          });
        }
      });
    }

    _getZoneMultiplier(x) {
      if (!this.focusZone || typeof x !== 'number') return 1;
      const { xMin, xMax } = this.focusZone;
      const feather = 90;
      if (x >= xMin && x <= xMax) return 1;
      if (x < xMin - feather || x > xMax + feather) return 0.18;
      const dist = x < xMin ? (xMin - x) : (x - xMax);
      const t = 1 - Math.min(1, dist / feather);
      return 0.18 + t * 0.82;
    }

    getTargetVisibility(targetX = null) {
      const effectiveDensity = this.currentDensity * this._getZoneMultiplier(targetX);
      if (effectiveDensity >= this.vanishThreshold) {
        return 0;
      }
      return Math.max(0, 1 - effectiveDensity / Math.max(0.1, this.vanishThreshold));
    }

    update(dt, elapsedTime) {
      const t = (elapsedTime + this.initialOffset) % this.cycleDuration;
      const tWarnStart = this.clearDuration;
      const tFadeInStart = tWarnStart + this.warningDuration;
      const tDenseStart = tFadeInStart + this.fadeDuration;
      const tFadeOutStart = tDenseStart + this.thickDuration;

      this.isWarning = false;

      if (t < tWarnStart) {
        this.state = 'clear';
        this.currentDensity = 0;
        this.timeUntilThick = tFadeInStart - t;
        this.timeUntilClear = 0;
      } else if (t < tFadeInStart) {
        this.state = 'warning';
        this.isWarning = true;
        this.timeUntilThick = tFadeInStart - t;
        this.timeUntilClear = 0;
        // Subtle creeping wisps during warning
        const warnFrac = (t - tWarnStart) / Math.max(0.01, this.warningDuration);
        this.currentDensity = warnFrac * 0.08;
      } else if (t < tDenseStart) {
        this.state = 'thickening';
        const frac = (t - tFadeInStart) / Math.max(0.01, this.fadeDuration);
        this.currentDensity = (0.08 + frac * 0.92) * this.maxDensity;
        this.timeUntilThick = 0;
        this.timeUntilClear = this.cycleDuration - t;
      } else if (t < tFadeOutStart) {
        this.state = 'dense';
        this.currentDensity = this.maxDensity;
        this.timeUntilThick = 0;
        this.timeUntilClear = this.cycleDuration - t;
      } else {
        this.state = 'clearing';
        const frac = (t - tFadeOutStart) / Math.max(0.01, this.fadeDuration);
        this.currentDensity = this.maxDensity * (1 - frac);
        this.timeUntilThick = this.cycleDuration - t + tFadeInStart;
        this.timeUntilClear = Math.max(0, this.cycleDuration - t);
      }

      this.isTargetsInvisible = this.currentDensity >= this.vanishThreshold;

      // Drift fog clouds continuously across the lava tube
      const leftWrap = this.bounds.left - 180;
      const rightWrap = this.bounds.right + 180;
      const span = rightWrap - leftWrap;

      for (let i = 0; i < this.clouds.length; i += 1) {
        const c = this.clouds[i];
        c.x += this.driftSpeed * c.speedScale * dt;
        if (c.x > rightWrap) {
          c.x -= span;
        }
      }
    }

    render(ctx, elapsedTime, player) {
      const b = this.bounds;
      if (this.currentDensity <= 0.005 && !this.isWarning) {
        return;
      }

      ctx.save();

      // Clip fog within the lava tube cavern
      ctx.beginPath();
      ctx.rect(b.left - 12, b.top, (b.right - b.left) + 24, (b.bottom - b.top) + 46);
      ctx.clip();

      // 1. Gradual ambient visibility veil
      if (this.currentDensity > 0.01) {
        const veilAlpha = this.currentDensity * 0.68;
        if (this.focusZone) {
          const arenaW = (b.right - b.left) + 24;
          const xStart = b.left - 12;
          const veilGrad = ctx.createLinearGradient(xStart, 0, xStart + arenaW, 0);
          const normMin = Math.max(0.05, Math.min(0.95, (this.focusZone.xMin - xStart) / arenaW));
          const normSoft = Math.max(0.02, normMin - 0.10);
          veilGrad.addColorStop(0, `rgba(18, 11, 13, ${(veilAlpha * 0.16).toFixed(3)})`);
          veilGrad.addColorStop(normSoft, `rgba(18, 11, 13, ${(veilAlpha * 0.22).toFixed(3)})`);
          veilGrad.addColorStop(normMin, `rgba(24, 14, 15, ${veilAlpha.toFixed(3)})`);
          veilGrad.addColorStop(1, `rgba(38, 18, 16, ${(veilAlpha * 1.05).toFixed(3)})`);
          ctx.fillStyle = veilGrad;
        } else {
          const veilGrad = ctx.createLinearGradient(0, b.top, 0, b.bottom);
          veilGrad.addColorStop(0, `rgba(14, 10, 12, ${veilAlpha.toFixed(3)})`);
          veilGrad.addColorStop(0.65, `rgba(26, 15, 16, ${(veilAlpha * 0.92).toFixed(3)})`);
          veilGrad.addColorStop(1, `rgba(52, 22, 16, ${(veilAlpha * 0.72).toFixed(3)})`);
          ctx.fillStyle = veilGrad;
        }
        ctx.fillRect(b.left - 12, b.top, (b.right - b.left) + 24, (b.bottom - b.top) + 46);
      }

      // 2. Animated multi-layer drifting fog billows (pre-baked sprite blit for 60 FPS performance)
      for (let i = 0; i < this.clouds.length; i += 1) {
        const c = this.clouds[i];
        const bobY = Math.sin(elapsedTime * 0.9 + c.bobPhase) * 8;
        const py = c.y + bobY;
        const zoneWeight = this._getZoneMultiplier(c.x);
        const alpha = Math.min(0.82, this.currentDensity * c.alpha * zoneWeight);
        if (alpha <= 0.01) continue;

        ctx.globalAlpha = alpha;
        ctx.drawImage(this._fogSprite, c.x - c.radius, py - c.radius, c.radius * 2, c.radius * 2);
      }
      ctx.globalAlpha = 1;

      // 3. Subtle operator visor lantern glow so player remains readable in dense fog
      if (player && this.currentDensity > 0.15) {
        const lantern = ctx.createRadialGradient(
          player.x,
          player.y - 26,
          12,
          player.x,
          player.y - 26,
          86
        );
        lantern.addColorStop(0, 'rgba(255, 200, 120, 0.18)');
        lantern.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.fillStyle = lantern;
        ctx.beginPath();
        ctx.arc(player.x, player.y - 26, 86, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // 4. Warning banner before targets disappear into thick fog
      if (this.isWarning) {
        ctx.save();
        const warnY = 72;
        const warnW = 370;
        const warnX = (b.left + b.right) * 0.5 - warnW * 0.5;
        const pulse = 0.72 + Math.sin(elapsedTime * 10) * 0.25;

        ctx.globalAlpha = pulse;
        ctx.fillStyle = 'rgba(30, 14, 12, 0.92)';
        ctx.strokeStyle = '#ffb74d';
        ctx.lineWidth = 1.5;
        ctx.fillRect(warnX, warnY, warnW, 26);
        ctx.strokeRect(warnX, warnY, warnW, 26);

        ctx.fillStyle = '#ffd166';
        ctx.font = '700 11.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          `⚠ VOLCANIC FOG IN ${this.timeUntilThick.toFixed(1)}s — NOTE TARGETS!`,
          (b.left + b.right) * 0.5,
          warnY + 13
        );
        ctx.restore();
      }
    }
  }

  /**
   * Deterministic Basalt Vent Hazard cycling between inactive, warning, and active states.
   * Emits warning animations, heat distortion, and steam particles, and can temporarily
   * interrupt nearby pumps without causing unavoidable failures.
   */
  class BasaltVent {
    constructor(config) {
      this.id = config.id;
      this.x = config.x;
      this.y = config.y;
      this.width = config.width || 44;
      this.plumeHeight = config.plumeHeight || 116;
      this.inactiveDuration = config.inactiveDuration ?? 5.6;
      this.warningDuration = config.warningDuration ?? 2.2;
      this.activeDuration = config.activeDuration ?? 2.1;
      this.initialOffset = config.initialOffset ?? 0;
      this.pumpInterruptRadius = config.pumpInterruptRadius ?? 0;
      this.tutorialLocked = Boolean(config.tutorialGated);
      this._unlockedAt = null;

      this.phasePattern = Array.isArray(config.phasePattern) && config.phasePattern.length > 0
        ? config.phasePattern
        : [{
          inactiveDuration: this.inactiveDuration,
          warningDuration: this.warningDuration,
          activeDuration: this.activeDuration
        }];

      this.cycleDuration = this.phasePattern.reduce(
        (sum, seg) => sum + seg.inactiveDuration + seg.warningDuration + seg.activeDuration,
        0
      );
      this.state = 'inactive'; // 'inactive' | 'warning' | 'active'
      this.stateProgress = 0; // 0..1 within current state
      this.timeUntilActive = this.inactiveDuration + this.warningDuration;
      this.stateTimeRemaining = this.inactiveDuration;
      this.justErupted = false;

      this.steamParticles = [];
      this.heatEmbers = [];
      this._spawnAccum = 0;
      this._warningPulseAt = 0;
    }

    getHazardBounds() {
      if (this.state !== 'active') return null;
      return {
        left: this.x - this.width * 0.44,
        right: this.x + this.width * 0.44,
        top: this.y - this.plumeHeight,
        bottom: this.y - 4
      };
    }

    affectsPump(pump) {
      if (this.state !== 'active' || this.pumpInterruptRadius <= 0) return false;
      const dist = Math.hypot(pump.x - this.x, pump.y - this.y);
      return dist <= this.pumpInterruptRadius;
    }

    update(dt, elapsedTime, sfx) {
      if (this.tutorialLocked) {
        this.state = 'inactive';
        this.stateProgress = 0;
        this.timeUntilActive = this.inactiveDuration + this.warningDuration;
        return;
      }
      if (this._unlockedAt === null) {
        this._unlockedAt = elapsedTime;
      }
      const localElapsed = Math.max(0, elapsedTime - this._unlockedAt);
      const cycleTime = (localElapsed + this.initialOffset) % this.cycleDuration;
      const prevState = this.state;
      this.justErupted = false;

      let cursor = 0;
      let activeSegment = this.phasePattern[0];
      let segLocalTime = cycleTime;
      for (let i = 0; i < this.phasePattern.length; i += 1) {
        const seg = this.phasePattern[i];
        const segDur = seg.inactiveDuration + seg.warningDuration + seg.activeDuration;
        if (cycleTime < cursor + segDur || i === this.phasePattern.length - 1) {
          activeSegment = seg;
          segLocalTime = cycleTime - cursor;
          break;
        }
        cursor += segDur;
      }

      if (segLocalTime < activeSegment.inactiveDuration) {
        this.state = 'inactive';
        this.stateProgress = segLocalTime / Math.max(0.01, activeSegment.inactiveDuration);
        this.timeUntilActive = (activeSegment.inactiveDuration - segLocalTime) + activeSegment.warningDuration;
        this.stateTimeRemaining = activeSegment.inactiveDuration - segLocalTime;
      } else if (segLocalTime < activeSegment.inactiveDuration + activeSegment.warningDuration) {
        this.state = 'warning';
        const t = segLocalTime - activeSegment.inactiveDuration;
        this.stateProgress = t / Math.max(0.01, activeSegment.warningDuration);
        this.timeUntilActive = activeSegment.warningDuration - t;
        this.stateTimeRemaining = activeSegment.warningDuration - t;
      } else {
        this.state = 'active';
        const t = segLocalTime - (activeSegment.inactiveDuration + activeSegment.warningDuration);
        this.stateProgress = t / Math.max(0.01, activeSegment.activeDuration);
        this.timeUntilActive = 0;
        this.stateTimeRemaining = Math.max(0, activeSegment.activeDuration - t);
      }

      if (sfx) {
        if (this.state === 'warning' && prevState !== 'warning') {
          sfx.playVentWarning();
          this._warningPulseAt = elapsedTime;
        } else if (this.state === 'warning' && elapsedTime - this._warningPulseAt >= 0.95) {
          this._warningPulseAt = elapsedTime;
          sfx.playVentWarning();
        } else if (this.state === 'active' && prevState !== 'active') {
          this.justErupted = true;
          sfx.playVentErupt();
        }
      } else if (this.state === 'active' && prevState !== 'active') {
        this.justErupted = true;
      }

      // Spawn capped steam particles and heat sparks based on state
      const spawnRate = this.state === 'active' ? 46 : this.state === 'warning' ? 11 : 1.5;
      this._spawnAccum += dt * spawnRate;
      while (this._spawnAccum >= 1) {
        this._spawnAccum -= 1;
        if (this.steamParticles.length >= 44) break;
        if (this.state === 'active') {
          this.steamParticles.push({
            x: this.x + (Math.random() - 0.5) * (this.width * 0.55),
            y: this.y - 8,
            vx: (Math.random() - 0.5) * 32,
            vy: -(135 + Math.random() * 95),
            radius: 5 + Math.random() * 8,
            grow: 18 + Math.random() * 14,
            life: 0.65 + Math.random() * 0.35,
            maxLife: 1.0,
            hot: Math.random() < 0.35
          });
          if (Math.random() < 0.4 && this.heatEmbers.length < 24) {
            this.heatEmbers.push({
              x: this.x + (Math.random() - 0.5) * (this.width * 0.5),
              y: this.y - 6,
              vx: (Math.random() - 0.5) * 44,
              vy: -(150 + Math.random() * 110),
              radius: 1.4 + Math.random() * 2,
              life: 0.45 + Math.random() * 0.3,
              maxLife: 0.75
            });
          }
        } else if (this.state === 'warning') {
          this.steamParticles.push({
            x: this.x + (Math.random() - 0.5) * (this.width * 0.45),
            y: this.y - 6,
            vx: (Math.random() - 0.5) * 14,
            vy: -(42 + Math.random() * 34),
            radius: 3 + Math.random() * 4,
            grow: 8,
            life: 0.5 + Math.random() * 0.25,
            maxLife: 0.75,
            hot: true
          });
        } else {
          this.steamParticles.push({
            x: this.x + (Math.random() - 0.5) * 18,
            y: this.y - 5,
            vx: (Math.random() - 0.5) * 8,
            vy: -(16 + Math.random() * 14),
            radius: 2 + Math.random() * 2.5,
            grow: 4,
            life: 0.45,
            maxLife: 0.45,
            hot: false
          });
        }
      }

      for (let i = this.steamParticles.length - 1; i >= 0; i -= 1) {
        const sp = this.steamParticles[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.radius += sp.grow * dt;
        sp.life -= dt;
        if (sp.life <= 0) {
          this.steamParticles[i] = this.steamParticles[this.steamParticles.length - 1];
          this.steamParticles.pop();
        }
      }

      for (let i = this.heatEmbers.length - 1; i >= 0; i -= 1) {
        const he = this.heatEmbers[i];
        he.x += he.vx * dt;
        he.y += he.vy * dt;
        he.life -= dt;
        if (he.life <= 0) {
          this.heatEmbers[i] = this.heatEmbers[this.heatEmbers.length - 1];
          this.heatEmbers.pop();
        }
      }
    }

    renderBase(ctx, elapsedTime) {
      const halfW = this.width * 0.5;
      ctx.save();

      // Basalt crater mound
      ctx.fillStyle = '#241818';
      ctx.strokeStyle = this.state === 'active'
        ? '#ff5e1a'
        : this.state === 'warning'
          ? '#ffb74d'
          : '#4e3734';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(this.x - halfW - 6, this.y);
      ctx.lineTo(this.x - halfW + 4, this.y - 10);
      ctx.lineTo(this.x + halfW - 4, this.y - 10);
      ctx.lineTo(this.x + halfW + 6, this.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing magma fissure throat
      const glowAlpha = this.state === 'active'
        ? 0.95
        : this.state === 'warning'
          ? 0.45 + Math.sin(elapsedTime * 14) * 0.3
          : 0.22;
      ctx.fillStyle = `rgba(255, 110, 32, ${glowAlpha.toFixed(2)})`;
      ctx.fillRect(this.x - halfW + 8, this.y - 9, this.width - 16, 4);

      // Warning state telegraph: rising pressure fill + hazard column outline + countdown badge
      if (this.state === 'warning') {
        const pulse = 0.28 + Math.sin(elapsedTime * 14) * 0.16;
        const colH = this.plumeHeight - 10;
        const colY = this.y - this.plumeHeight;
        const fillH = colH * this.stateProgress;

        ctx.fillStyle = `rgba(255, 152, 42, ${(pulse * 0.35).toFixed(3)})`;
        ctx.fillRect(this.x - halfW + 3, colY, this.width - 6, colH);
        ctx.fillStyle = 'rgba(255, 110, 32, 0.34)';
        ctx.fillRect(this.x - halfW + 3, (this.y - 10) - fillH, this.width - 6, fillH);

        ctx.strokeStyle = `rgba(255, 183, 77, ${(0.55 + this.stateProgress * 0.4).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(this.x - halfW + 3, colY, this.width - 6, colH);
        ctx.setLineDash([]);

        if (this.pumpInterruptRadius > 0) {
          ctx.strokeStyle = `rgba(255, 183, 77, ${(0.28 + Math.sin(elapsedTime * 12) * 0.14).toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(this.x, this.y - 4, this.pumpInterruptRadius, Math.PI, 0);
          ctx.stroke();
        }

        // Countdown pill above fissure
        const badgeY = this.y - 26;
        ctx.fillStyle = 'rgba(22, 11, 10, 0.94)';
        ctx.strokeStyle = '#ffb74d';
        ctx.lineWidth = 1.5;
        ctx.fillRect(this.x - 32, badgeY - 10, 64, 20);
        ctx.strokeRect(this.x - 32, badgeY - 10, 64, 20);

        ctx.fillStyle = '#ffd166';
        ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`⚠ ${this.timeUntilActive.toFixed(1)}s`, this.x, badgeY);
      } else if (this.pumpInterruptRadius > 0 && !this.tutorialLocked) {
        // Show safe transfer window / active lock countdown for timing vents
        const badgeY = this.y - 26;
        const isHot = this.state === 'active';
        ctx.fillStyle = isHot ? 'rgba(52, 14, 14, 0.94)' : 'rgba(14, 22, 26, 0.88)';
        ctx.strokeStyle = isHot ? '#ff5c5c' : 'rgba(125, 211, 252, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.fillRect(this.x - 36, badgeY - 10, 72, 19);
        ctx.strokeRect(this.x - 36, badgeY - 10, 72, 19);

        ctx.fillStyle = isHot ? '#ff9a9a' : '#bae6fd';
        ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          isHot ? `LOCK ${this.stateTimeRemaining.toFixed(1)}s` : `SAFE ${this.stateTimeRemaining.toFixed(1)}s`,
          this.x,
          badgeY - 0.5
        );
      }

      ctx.restore();
    }

    renderPlume(ctx, elapsedTime) {
      ctx.save();

      // 1. Visual heat distortion shimmer waves when active or late warning
      if (this.state === 'active' || (this.state === 'warning' && this.stateProgress > 0.55)) {
        const intensity = this.state === 'active' ? 1 : (this.stateProgress - 0.55) * 1.4;
        const plumeTop = this.y - this.plumeHeight;

        // Rising thermal glow core
        if (this.state === 'active') {
          const jetGrad = ctx.createLinearGradient(0, this.y - 10, 0, plumeTop);
          jetGrad.addColorStop(0, 'rgba(255, 110, 32, 0.46)');
          jetGrad.addColorStop(0.35, 'rgba(255, 190, 120, 0.28)');
          jetGrad.addColorStop(1, 'rgba(226, 232, 240, 0.04)');
          ctx.fillStyle = jetGrad;
          ctx.fillRect(this.x - this.width * 0.42, plumeTop, this.width * 0.84, this.plumeHeight - 10);
        }

        // Translucent wavy heat-distortion bands
        ctx.strokeStyle = `rgba(255, 224, 160, ${(0.22 * intensity).toFixed(2)})`;
        ctx.lineWidth = 2;
        for (let strand = -1; strand <= 1; strand += 1) {
          ctx.beginPath();
          for (let py = this.y - 12; py >= plumeTop; py -= 10) {
            const wave = Math.sin(py * 0.09 + elapsedTime * 16 + strand * 1.8) * (5 * intensity);
            const px = this.x + strand * 11 + wave;
            if (py === this.y - 12) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }

      // 2. Steam clouds
      for (let i = 0; i < this.steamParticles.length; i += 1) {
        const sp = this.steamParticles[i];
        const ratio = Math.max(0, sp.life / sp.maxLife);
        ctx.globalAlpha = ratio * (this.state === 'active' ? 0.52 : 0.34);
        ctx.fillStyle = sp.hot ? '#fed7aa' : '#e2e8f0';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Superheated embers
      for (let i = 0; i < this.heatEmbers.length; i += 1) {
        const he = this.heatEmbers[i];
        ctx.globalAlpha = Math.max(0, he.life / he.maxLife);
        ctx.fillStyle = '#ff9e2c';
        ctx.beginPath();
        ctx.arc(he.x, he.y, he.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      if (this.scorchFlashTimer > 0.05) {
        ctx.save();
        ctx.globalAlpha = this.scorchFlashTimer;
        ctx.fillStyle = '#ffb74d';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCORCHED!', this.x, this.y - 64 - (1 - this.scorchFlashTimer) * 14);
        ctx.restore();
      }
    }
  }

  /**
   * Rotate-Driven & Position-Alignable Archimedes Screw Pump.
   * Requires BOTH correct pump positioning (alignment point) and correct rotation before water transfers.
   */
  class ArchimedesPump {
    constructor(config) {
      this.id = config.id;
      this.label = config.label || 'Screw Pump';
      this.x = config.x;
      this.y = config.y;

      // Configurable swivel / positioning alignment parameters
      this.angleDeg = config.initialAngleDeg ?? -56;
      this.minAngleDeg = config.minAngleDeg ?? -70;
      this.maxAngleDeg = config.maxAngleDeg ?? -18;
      this.tiltSpeedDeg = config.tiltSpeedDeg ?? 44;
      this.length = config.length || 185;
      this.barrelRadius = 21;
      this.alignmentTargets = config.alignmentTargets || [];

      // Configurable rotation & lift parameters
      this.requiredDirection = config.requiredDirection === 'CCW' ? 'CCW' : 'CW';
      this.minLiftRpm = config.minLiftRpm ?? 24;
      this.optimalRpmMin = config.optimalRpmMin ?? 42;
      this.optimalRpmMax = config.optimalRpmMax ?? 75;
      this.maxRpm = config.maxRpm ?? 100;
      this.torqueAccel = config.torqueAccel ?? 13.5;
      this.damping = config.damping ?? 3.0;
      this.pitchTurns = config.pitchTurns ?? 4.5;

      // Live rotation & alignment state
      this.rotationAngle = 0;
      this.omega = 0;
      this.rpm = 0;
      this.direction = 'IDLE';
      this.maxOmega = (this.maxRpm * Math.PI * 2) / 60;

      this.isPositionAligned = false;
      this.isRotationAligned = false;
      this.canTransferWater = false;
      this.isWrongDirection = false;
      this.isWrongRoute = false;
      this.isMisalignedWarning = false;
      this.isInterrupted = false;
      this.alignedTarget = null;
      this.activeTargetCistern = null;
      this.nearestTarget = this.alignmentTargets[0] || null;
      this._wasPositionAligned = false;

      // Interaction & drag state
      this.interactionRadius = 90;
      this.isPlayerNear = false;
      this.isSelected = false;
      this.isEngaged = false;
      this.hoveredControl = null;
      this.isDraggingCrank = false;
      this.isDraggingSpout = false;
      this._lastDragAngle = 0;
      this._heldMouseDir = 0;
      this._heldTiltDir = 0;
      this._gearSoundAccum = 0;
      this._intakeCooldown = 0;

      this.intakeBubbles = [];
      this._bubbleSpawnTimer = 0;
    }

    getCrankCenter() {
      return { x: this.x, y: this.y - 34 };
    }

    getBarrelGeometry(overrideAngleDeg) {
      const deg = typeof overrideAngleDeg === 'number' ? overrideAngleDeg : this.angleDeg;
      const rad = (deg * Math.PI) / 180;
      const dirX = Math.cos(rad) >= 0 ? 1 : -1;
      const startX = this.x;
      const startY = this.y - 18;
      const endX = startX + Math.cos(rad) * this.length;
      const endY = startY + Math.sin(rad) * this.length;
      return { startX, startY, endX, endY, rad, dirX };
    }

    getSpoutExit(overrideAngleDeg) {
      const geom = this.getBarrelGeometry(overrideAngleDeg);
      return {
        x: geom.endX + geom.dirX * 19,
        y: geom.endY + 12,
        dirX: geom.dirX
      };
    }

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
      const panelW = 178;
      const panelH = 54;
      const panelX = this.x - panelW * 0.5;
      const panelY = this.y + 8;

      return {
        panel: { x: panelX, y: panelY, w: panelW, h: panelH },
        ccw: { x: panelX + 4, y: panelY + 4, w: 50, h: 21 },
        grip: { x: panelX + 58, y: panelY + 4, w: 62, h: 21 },
        cw: { x: panelX + 124, y: panelY + 4, w: 50, h: 21 },
        tiltLeft: { x: panelX + 4, y: panelY + 29, w: 50, h: 21 },
        alignBadge: { x: panelX + 58, y: panelY + 29, w: 62, h: 21 },
        tiltRight: { x: panelX + 124, y: panelY + 29, w: 50, h: 21 }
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
      if (lenSq <= 0) return false;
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
      if (this._pointInRect(px, py, rects.tiltLeft)) return 'tiltLeft';
      if (this._pointInRect(px, py, rects.tiltRight)) return 'tiltRight';

      const spout = this.getSpoutExit();
      if (Math.hypot(px - spout.x, py - spout.y) <= 22) return 'spout';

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
      if (!this.isDraggingCrank) return;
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

    beginSpoutDrag() {
      this.isDraggingSpout = true;
    }

    updateSpoutDrag(px, py) {
      if (!this.isDraggingSpout) return;
      const { startX, startY } = this.getBarrelGeometry();
      let deg = (Math.atan2(py - startY, px - startX) * 180) / Math.PI;
      if (deg > 90) deg -= 360;
      this.angleDeg = Math.max(this.minAngleDeg, Math.min(this.maxAngleDeg, deg));

      // Gentle magnetic snap within 1.5 degrees of a target alignment point
      for (let i = 0; i < this.alignmentTargets.length; i += 1) {
        const t = this.alignmentTargets[i];
        if (Math.abs(this.angleDeg - t.targetAngleDeg) <= 1.5) {
          this.angleDeg = t.targetAngleDeg;
          break;
        }
      }
    }

    endSpoutDrag() {
      this.isDraggingSpout = false;
    }

    applyWheelImpulse(wheelDelta) {
      if (wheelDelta === 0) return;
      this.omega = Math.max(-this.maxOmega, Math.min(this.maxOmega, this.omega + wheelDelta * 2.4));
    }

    _evaluateAlignment(cisternsById, sfx) {
      let bestMatch = null;
      let nearest = null;
      let nearestDiff = Infinity;

      for (let i = 0; i < this.alignmentTargets.length; i += 1) {
        const target = this.alignmentTargets[i];
        const cistern = cisternsById.get(target.cisternId) || null;
        const diff = Math.abs(this.angleDeg - target.targetAngleDeg);

        // Prefer incomplete targets when choosing nearest guide line
        const priorityPenalty = cistern && cistern.isComplete ? 1000 : 0;
        if (diff + priorityPenalty < nearestDiff) {
          nearestDiff = diff + priorityPenalty;
          nearest = target;
        }

        if (diff <= target.toleranceDeg) {
          if (!bestMatch || diff < Math.abs(this.angleDeg - bestMatch.targetAngleDeg)) {
            bestMatch = target;
          }
        }
      }

      this.nearestTarget = nearest;
      this.alignedTarget = bestMatch;
      this.isPositionAligned = Boolean(bestMatch);
      this.activeTargetCistern = bestMatch ? (cisternsById.get(bestMatch.cisternId) || null) : null;

      if (this.isPositionAligned && !this._wasPositionAligned && sfx) {
        sfx.playAlignmentLock();
      }
      this._wasPositionAligned = this.isPositionAligned;
    }

    update(dt, playerX, playerY, keyboardTorque, keyboardTilt, cisternsById, sfx, isInterruptedByVent = false, resourceState = null) {
      this.isInterrupted = Boolean(isInterruptedByVent);
      const canDrive = !resourceState || resourceState.canDrive;
      const canLift = !resourceState || resourceState.canLift;
      this.isEnergyBlocked = !canDrive;
      this.isPressureBlocked = !canLift;

      // 1. Apply tilt/positioning input (blocked while vent steam interrupts pump)
      const totalTiltDir = this.isInterrupted
        ? 0
        : Math.max(-1, Math.min(1, keyboardTilt + this._heldTiltDir));
      if (!this.isInterrupted && !this.isDraggingSpout && totalTiltDir !== 0) {
        this.angleDeg = Math.max(
          this.minAngleDeg,
          Math.min(this.maxAngleDeg, this.angleDeg + totalTiltDir * this.tiltSpeedDeg * dt)
        );
      }

      // 2. Evaluate position alignment against level alignment points
      this._evaluateAlignment(cisternsById, sfx);

      // 3. Rotational torque & damping (steam lock or depleted battery damps pump)
      const totalTorqueDir = (this.isInterrupted || !canDrive)
        ? 0
        : Math.max(-1, Math.min(1, keyboardTorque + this._heldMouseDir));
      if (this.isInterrupted || !canDrive) {
        this.isDraggingCrank = false;
        if (this.isInterrupted) this.isDraggingSpout = false;
        const stallFactor = Math.max(0, 1 - 10 * dt);
        this.omega *= stallFactor;
        if (Math.abs(this.omega) < 0.1) this.omega = 0;
        this.rotationAngle += this.omega * dt;
      } else if (!this.isDraggingCrank) {
        if (totalTorqueDir !== 0) {
          this.omega += totalTorqueDir * this.torqueAccel * dt;
          this.omega = Math.max(-this.maxOmega, Math.min(this.maxOmega, this.omega));
        } else {
          const dragFactor = Math.max(0, 1 - this.damping * dt);
          this.omega *= dragFactor;
          if (Math.abs(this.omega) < 0.08) this.omega = 0;
        }
        this.rotationAngle += this.omega * dt;
      }

      // 4. Calculate speed & direction
      this.rpm = (Math.abs(this.omega) * 60) / (Math.PI * 2);
      if (Math.abs(this.omega) < 0.15) this.direction = 'IDLE';
      else this.direction = this.omega > 0 ? 'CW' : 'CCW';

      // 5. Require position alignment, unlocked stage route, rotation alignment, no vent interruption, AND sufficient resources
      const directionMatches = this.direction === this.requiredDirection;
      this.isWrongRoute = Boolean(this.activeTargetCistern && this.activeTargetCistern.isSequenceLocked);
      this.isWrongDirection = !this.isInterrupted && this.direction !== 'IDLE' && !directionMatches;
      this.isRotationAligned = !this.isInterrupted && directionMatches && this.rpm >= this.minLiftRpm;
      this.canTransferWater = !this.isInterrupted && !this.isWrongRoute && canLift && this.isPositionAligned && this.isRotationAligned;
      this.isMisalignedWarning = !this.isInterrupted && this.direction !== 'IDLE' && (!this.isPositionAligned || this.isWrongRoute);

      if (this._intakeCooldown > 0) {
        this._intakeCooldown = Math.max(0, this._intakeCooldown - dt);
      }

      if (sfx && Math.abs(this.omega) > 0.3) {
        this._gearSoundAccum += Math.abs(this.omega) * dt;
        const toothStep = Math.PI / 3;
        if (this._gearSoundAccum >= toothStep) {
          this._gearSoundAccum %= toothStep;
          sfx.playGearTick(Math.min(1, this.rpm / this.maxRpm), this.isWrongDirection || !this.isPositionAligned);
        }
      } else {
        this._gearSoundAccum = 0;
      }

      const dist = Math.hypot(playerX - this.x, (playerY - 26) - (this.y - 26));
      this.isPlayerNear = dist <= this.interactionRadius;

      if (this.isWrongDirection || this.isMisalignedWarning) {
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
        if (b.life <= 0) this.intakeBubbles.splice(i, 1);
      }
    }

    renderBack(ctx, elapsedTime, cisternsById, targetVisibility = 1, fogWarning = false) {
      const geom = this.getBarrelGeometry();
      ctx.save();

      if (this.isEngaged || this.isPlayerNear || this.isSelected) {
        const pulse = (this.isEngaged ? 0.38 : this.isSelected ? 0.28 : 0.20) + Math.sin(elapsedTime * 5) * 0.08;
        const haloColor = this.isWrongDirection || this.isMisalignedWarning
          ? `rgba(255, 92, 92, ${pulse.toFixed(3)})`
          : this.canTransferWater
            ? `rgba(82, 214, 129, ${pulse.toFixed(3)})`
            : this.isSelected && !this.isEngaged
              ? `rgba(56, 189, 248, ${pulse.toFixed(3)})`
              : `rgba(255, 209, 102, ${pulse.toFixed(3)})`;
        const halo = ctx.createRadialGradient(this.x, this.y - 30, 8, this.x, this.y - 30, 74);
        halo.addColorStop(0, haloColor);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(this.x, this.y - 30, 74, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.isSelected) {
        ctx.save();
        ctx.strokeStyle = this.isEngaged ? '#7eeaa4' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(this.x, this.y - 26, 36 + Math.sin(elapsedTime * 4.5) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Render visual connections & alignment points behind barrel (dimmed by fog)
      this._renderAlignmentConnectionsAndPoints(ctx, elapsedTime, cisternsById, targetVisibility, fogWarning);
      this._renderSupportTrunnion(ctx);
      this._renderScrewBarrelBack(ctx, geom);
      ctx.restore();
    }

    renderBarrel(ctx) {
      const geom = this.getBarrelGeometry();
      ctx.save();
      this._renderScrewBarrelFront(ctx, geom);
      this._renderIntakeBubbles(ctx);
      ctx.restore();
    }

    renderControls(ctx, elapsedTime, targetVisibility = 1) {
      const geom = this.getBarrelGeometry();
      ctx.save();
      this._renderPedestalAndCrank(ctx);
      this._renderAlignmentGauge(ctx, geom, elapsedTime, targetVisibility);
      this._renderControlBar(ctx);

      if (this.isPlayerNear || this.isEngaged) {
        this._renderInteractionPrompt(ctx, elapsedTime, geom);
      }

      ctx.restore();
    }

    renderFront(ctx, elapsedTime) {
      this.renderBarrel(ctx);
      this.renderControls(ctx, elapsedTime);
    }

    /**
     * Draws alignment points for each target cistern and visual connections from the spout.
     */
    _renderAlignmentConnectionsAndPoints(ctx, elapsedTime, cisternsById, targetVisibility = 1, fogWarning = false) {
      if (targetVisibility <= 0.02) {
        return;
      }
      const currentSpout = this.getSpoutExit();
      const dashOffset = -(elapsedTime * 28);

      for (let i = 0; i < this.alignmentTargets.length; i += 1) {
        const target = this.alignmentTargets[i];
        const cistern = cisternsById.get(target.cisternId);
        const alignPt = this.getSpoutExit(target.targetAngleDeg);
        const isMatched = this.alignedTarget === target;
        const isTargetComplete = cistern && cistern.isComplete;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, targetVisibility));

        // 1. Visual connection line between Alignment Point and Target Cistern mouth
        if (cistern) {
          ctx.strokeStyle = cistern.isSequenceLocked
            ? 'rgba(255, 92, 92, 0.72)'
            : isMatched
              ? 'rgba(82, 214, 129, 0.78)'
              : isTargetComplete
                ? 'rgba(82, 214, 129, 0.25)'
                : 'rgba(255, 183, 77, 0.42)';
          ctx.lineWidth = isMatched ? 2.5 : 1.75;
          ctx.setLineDash([6, 5]);
          ctx.lineDashOffset = dashOffset;
          ctx.beginPath();
          ctx.moveTo(alignPt.x, alignPt.y);
          ctx.lineTo(cistern.getCenterX(), cistern.getMouthY() - 28);
          ctx.stroke();
        }

        // 2. Visual connection from current spout toward active/nearest alignment point
        if (isMatched || this.nearestTarget === target) {
          ctx.strokeStyle = isMatched
            ? 'rgba(82, 214, 129, 0.85)'
            : this.isMisalignedWarning
              ? 'rgba(255, 92, 92, 0.85)'
              : 'rgba(255, 183, 77, 0.55)';
          ctx.lineWidth = isMatched ? 2.5 : 2;
          ctx.setLineDash(isMatched ? [] : [5, 5]);
          ctx.beginPath();
          ctx.moveTo(currentSpout.x, currentSpout.y);
          ctx.lineTo(alignPt.x, alignPt.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // 3. Alignment Point Reticle (◎)
        const pulseR = isMatched ? 15 : 13 + Math.sin(elapsedTime * 4) * 1.5;
        ctx.strokeStyle = isMatched
          ? '#52d681'
          : fogWarning && !isTargetComplete && Math.floor(elapsedTime * 8) % 2 === 0
            ? '#ff7a7a'
            : isTargetComplete
              ? 'rgba(82, 214, 129, 0.4)'
              : this.isMisalignedWarning
                ? '#ff5c5c'
                : '#ffb74d';
        ctx.lineWidth = isMatched ? 2.5 : 1.75;
        ctx.beginPath();
        ctx.arc(alignPt.x, alignPt.y, pulseR, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshair ticks
        ctx.beginPath();
        ctx.moveTo(alignPt.x - pulseR - 4, alignPt.y);
        ctx.lineTo(alignPt.x - pulseR + 4, alignPt.y);
        ctx.moveTo(alignPt.x + pulseR - 4, alignPt.y);
        ctx.lineTo(alignPt.x + pulseR + 4, alignPt.y);
        ctx.moveTo(alignPt.x, alignPt.y - pulseR - 4);
        ctx.lineTo(alignPt.x, alignPt.y - pulseR + 4);
        ctx.moveTo(alignPt.x, alignPt.y + pulseR - 4);
        ctx.lineTo(alignPt.x, alignPt.y + pulseR + 4);
        ctx.stroke();

        if (isMatched) {
          ctx.fillStyle = 'rgba(82, 214, 129, 0.18)';
          ctx.beginPath();
          ctx.arc(alignPt.x, alignPt.y, pulseR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    _renderSupportTrunnion(ctx) {
      ctx.save();
      // Swivel quadrant arc around pivot
      ctx.strokeStyle = 'rgba(139, 94, 52, 0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(
        this.x,
        this.y - 18,
        52,
        (this.minAngleDeg * Math.PI) / 180,
        (this.maxAngleDeg * Math.PI) / 180
      );
      ctx.stroke();

      // Sturdy A-frame trunnion supporting the swivel axle
      ctx.strokeStyle = '#3d2d2b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(this.x - 24, this.y);
      ctx.lineTo(this.x, this.y - 22);
      ctx.lineTo(this.x + 24, this.y);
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
      ctx.strokeStyle = this.isPositionAligned
        ? '#52d681'
        : this.isSelected
          ? '#38bdf8'
          : this.hoveredControl === 'body'
            ? '#ffd166'
            : '#6c4d48';
      ctx.lineWidth = this.isPositionAligned || this.isSelected || this.hoveredControl === 'body' ? 2.4 : 2;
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

      ctx.fillStyle = '#6c5a56';
      ctx.fillRect(-6, -3, len + 12, 6);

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
      const { startX, startY, endX, endY, rad, dirX } = geom;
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

      const turns = this.pitchTurns;
      const samples = 80;
      const amplitude = r - 4;
      ctx.strokeStyle = this.canTransferWater
        ? '#52d681'
        : this.isWrongDirection || this.isMisalignedWarning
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

      ctx.fillStyle = '#8b5e34';
      [14, len * 0.5, len - 14].forEach((bx) => {
        ctx.fillRect(bx - 3, -r - 2, 6, (r + 2) * 2);
      });

      // Top bearing gear
      ctx.save();
      ctx.translate(len + 6, 0);
      ctx.rotate(this.rotationAngle);
      ctx.fillStyle = this.canTransferWater ? '#52d681' : '#8b644a';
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

      // Discharge spout + Draggable Aim Handle at world coordinates
      ctx.save();
      ctx.fillStyle = '#2d201f';
      ctx.strokeStyle = this.isPositionAligned ? '#52d681' : '#ffd166';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(endX - dirX * 8, endY - 12);
      ctx.lineTo(endX + dirX * 22, endY - 2);
      ctx.lineTo(endX + dirX * 20, endY + 16);
      ctx.lineTo(endX - dirX * 6, endY + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Interactive spout aim handle dot
      const spout = this.getSpoutExit();
      ctx.fillStyle = this.isPositionAligned
        ? '#52d681'
        : this.hoveredControl === 'spout' || this.isDraggingSpout
          ? '#ffd166'
          : '#ff9e2c';
      ctx.beginPath();
      ctx.arc(spout.x, spout.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _renderIntakeBubbles(ctx) {
      for (let i = 0; i < this.intakeBubbles.length; i += 1) {
        const b = this.intakeBubbles[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life / b.maxLife) * 0.75;
        ctx.strokeStyle = this.isMisalignedWarning ? '#ff9a9a' : '#bae6fd';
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
        : this.canTransferWater
          ? '#52d681'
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

    _renderAlignmentGauge(ctx, geom, elapsedTime, targetVisibility = 1) {
      const gx = this.x - geom.dirX * 58;
      const gy = this.y - 78;
      const boxW = 98;
      const boxH = 62;
      const isObscured = targetVisibility <= 0.15;

      ctx.save();
      ctx.fillStyle = 'rgba(13, 10, 12, 0.92)';
      ctx.strokeStyle = this.isWrongDirection || this.isMisalignedWarning
        ? '#ff5c5c'
        : this.canTransferWater
          ? '#52d681'
          : this.isPositionAligned
            ? '#38bdf8'
            : '#ffb74d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(gx - boxW * 0.5, gy - boxH * 0.5, boxW, boxH, 8);
      } else {
        ctx.rect(gx - boxW * 0.5, gy - boxH * 0.5, boxW, boxH);
      }
      ctx.fill();
      ctx.stroke();

      // Position & Required Direction Header
      const reqSymbol = this.requiredDirection === 'CW' ? '↻ CW' : '↺ CCW';
      ctx.fillStyle = this.isPositionAligned ? '#52d681' : '#ffb74d';
      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `${this.isPositionAligned ? 'AIM: OK' : 'AIM: ADJ'} • ${reqSymbol}`,
        gx,
        gy - 18
      );

      // Semicircular RPM Alignment Arc
      const arcCx = gx;
      const arcCy = gy + 11;
      const arcR = 17;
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
      ctx.strokeStyle = 'rgba(82, 214, 129, 0.85)';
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
      ctx.strokeStyle = this.isWrongDirection || this.isMisalignedWarning ? '#ff5c5c' : '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(arcCx, arcCy);
      ctx.lineTo(arcCx + Math.cos(needleA) * (arcR - 1), arcCy + Math.sin(needleA) * (arcR - 1));
      ctx.stroke();

      let statusLabel = `${Math.round(this.rpm)} RPM`;
      let statusColor = '#c7b2a6';
      if (this.isInterrupted) {
        statusLabel = Math.floor(elapsedTime * 5) % 2 === 0 ? 'STEAM LOCK!' : 'VENT ACTIVE';
        statusColor = '#ff7a7a';
      } else if (this.isEnergyBlocked) {
        statusLabel = Math.floor(elapsedTime * 5) % 2 === 0 ? 'NO ENERGY!' : 'RECHARGING';
        statusColor = '#ff7a7a';
      } else if (this.isPressureBlocked) {
        statusLabel = Math.floor(elapsedTime * 5) % 2 === 0 ? 'LOW PRESS!' : 'RECOVERING';
        statusColor = '#ffb74d';
      } else if (this.isWrongRoute) {
        statusLabel = Math.floor(elapsedTime * 5) % 2 === 0
          ? 'ROUTE LOCKED!'
          : `DO STAGE ${Math.max(1, (this.activeTargetCistern ? this.activeTargetCistern.stageOrder : 2) - 1)}`;
        statusColor = '#ff6b6b';
      } else if (this.isMisalignedWarning) {
        statusLabel = Math.floor(elapsedTime * 4) % 2 === 0 ? 'MISALIGNED!' : 'AIM PUMP';
        statusColor = '#ff6b6b';
      } else if (this.isWrongDirection) {
        statusLabel = Math.floor(elapsedTime * 4) % 2 === 0 ? 'WRONG DIR' : 'NO LIFT!';
        statusColor = '#ff6b6b';
      } else if (this.canTransferWater) {
        statusLabel = 'TRANSFER ✓';
        statusColor = '#7eeaa4';
      } else if (this.direction !== 'IDLE') {
        statusLabel = 'LOW RPM';
        statusColor = '#ffb74d';
      } else if (!this.isPositionAligned) {
        if (isObscured && this.nearestTarget) {
          const curSpout = this.getSpoutExit();
          const tgtSpout = this.getSpoutExit(this.nearestTarget.targetAngleDeg);
          statusLabel = tgtSpout.y < curSpout.y ? 'HINT ▲ RAISE' : 'HINT ▼ LOWER';
          statusColor = '#ffd166';
        } else {
          statusLabel = 'AIM TO TARGET';
          statusColor = '#ffb74d';
        }
      }

      ctx.fillStyle = statusColor;
      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(statusLabel, gx, gy + 24);

      ctx.restore();
    }

    _renderControlBar(ctx) {
      const rects = this.getControlRects();
      ctx.save();

      ctx.fillStyle = 'rgba(15, 10, 11, 0.94)';
      ctx.strokeStyle = this.isPositionAligned
        ? 'rgba(82, 214, 129, 0.78)'
        : this.isEngaged
          ? 'rgba(56, 189, 248, 0.78)'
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

      const drawBtn = (r, text, hovered, accentColor, textColor) => {
        ctx.fillStyle = hovered
          ? 'rgba(255, 145, 58, 0.36)'
          : accentColor || 'rgba(42, 30, 29, 0.92)';
        ctx.strokeStyle = hovered ? '#ffd166' : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeRect(r.x, r.y, r.w, r.h);

        ctx.fillStyle = textColor || (hovered ? '#fff5dc' : '#f0e4dc');
        ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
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

      drawBtn(
        rects.tiltLeft,
        '◀ AIM',
        this.hoveredControl === 'tiltLeft' || this._heldTiltDir === -1,
        null
      );
      drawBtn(
        rects.alignBadge,
        this.isInterrupted ? 'STEAM LOCK' : this.isPositionAligned ? 'ALIGNED' : 'MISALIGN',
        false,
        this.isInterrupted
          ? 'rgba(255, 92, 92, 0.30)'
          : this.isPositionAligned
            ? 'rgba(82, 214, 129, 0.24)'
            : 'rgba(255, 92, 92, 0.22)',
        this.isInterrupted || !this.isPositionAligned ? '#ff9a9a' : '#7eeaa4'
      );
      drawBtn(
        rects.tiltRight,
        'AIM ▶',
        this.hoveredControl === 'tiltRight' || this._heldTiltDir === 1,
        null
      );

      if (this.isSelected) {
        const tagW = 86;
        const tagX = rects.panel.x + rects.panel.w * 0.5 - tagW * 0.5;
        const tagY = rects.panel.y - 16;
        ctx.fillStyle = this.isEngaged ? 'rgba(20, 46, 30, 0.94)' : 'rgba(12, 30, 48, 0.94)';
        ctx.strokeStyle = this.isEngaged ? '#52d681' : '#38bdf8';
        ctx.lineWidth = 1.25;
        ctx.fillRect(tagX, tagY, tagW, 14);
        ctx.strokeRect(tagX, tagY, tagW, 14);
        ctx.fillStyle = this.isEngaged ? '#7eeaa4' : '#7dd3fc';
        ctx.font = '700 8.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          this.isEngaged ? '★ ACTIVE PUMP' : `★ SELECTED #${this.slotIndex || 1}`,
          tagX + tagW * 0.5,
          tagY + 7.5
        );
      }

      ctx.restore();
    }

    _renderInteractionPrompt(ctx, elapsedTime, geom) {
      const bob = Math.sin(elapsedTime * 5) * 2.5;
      const promptX = this.x;
      const promptY = Math.min(this.y - 122, geom.endY - 30) + bob;
      const label = this.isEngaged
        ? 'W/S: Aim Pump  •  A/D: Rotate  •  [E] Release'
        : '[E] Grip Pump  •  Drag Spout / Crank';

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

      if (this.scorchFlashTimer > 0.05) {
        ctx.save();
        ctx.globalAlpha = this.scorchFlashTimer;
        ctx.fillStyle = '#ffb74d';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCORCHED!', this.x, this.y - 64 - (1 - this.scorchFlashTimer) * 14);
        ctx.restore();
      }
    }
  }

  /**
   * 2D controllable Volcanic Operator character with WASD/Arrow movement,
   * ladder climbing, collisions, and crank/aim animation.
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
      this.hazardInvulnTimer = 0;
      this.scorchStunTimer = 0;
      this.scorchFlashTimer = 0;
    }

    applyHazardKnockback(hazardCenterX) {
      if (this.hazardInvulnTimer > 0) return false;
      const awayDir = this.x >= hazardCenterX ? 1 : -1;
      this.vx = awayDir * 240;
      this.vy = -275;
      this.grounded = false;
      this.onLadder = false;
      this.engagedPump = null;
      this.hazardInvulnTimer = 1.25;
      this.scorchStunTimer = 0.32;
      this.scorchFlashTimer = 1.0;
      return true;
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
      if (this.hazardInvulnTimer > 0) {
        this.hazardInvulnTimer = Math.max(0, this.hazardInvulnTimer - dt);
      }
      if (this.scorchStunTimer > 0) {
        this.scorchStunTimer = Math.max(0, this.scorchStunTimer - dt);
      }
      if (this.scorchFlashTimer > 0) {
        this.scorchFlashTimer = Math.max(0, this.scorchFlashTimer - dt * 1.4);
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

      const controlsLocked = this.scorchStunTimer > 0;
      const moveLeft = !controlsLocked && (input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft'));
      const moveRight = !controlsLocked && (input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight'));
      const moveUp = !controlsLocked && (input.isKeyDown('KeyW') || input.isKeyDown('ArrowUp'));
      const moveDown = !controlsLocked && (input.isKeyDown('KeyS') || input.isKeyDown('ArrowDown'));
      const jumpPressed = !controlsLocked && (input.wasKeyJustPressed('KeyW') || input.wasKeyJustPressed('ArrowUp'));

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
        if (Math.abs(this.vx) < 4) this.vx = 0;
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

      if (this.onLadder) this.walkCycle += Math.abs(this.vy) * dt * 0.06;
      else if (this.grounded) this.walkCycle += Math.abs(this.vx) * dt * 0.055;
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
      if (this.hazardInvulnTimer > 0 && Math.floor(elapsedTime * 16) % 2 === 0) {
        ctx.globalAlpha = 0.55;
      }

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
      if (ctx.roundRect) ctx.roundRect(-10, -39 + idleBreath, 20, 23, 5);
      else ctx.rect(-10, -39 + idleBreath, 20, 23);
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

      if (this.scorchFlashTimer > 0.05) {
        ctx.save();
        ctx.globalAlpha = this.scorchFlashTimer;
        ctx.fillStyle = '#ffb74d';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCORCHED!', this.x, this.y - 64 - (1 - this.scorchFlashTimer) * 14);
        ctx.restore();
      }
    }
  }

  /**
   * Step-by-step interactive tutorial director for Level 1 (The First Rotation).
   * Guides new players through movement, pump alignment, rotation, water lifting, and basalt vents,
   * while highlighting the relevant interactive controls on the canvas.
   */
  class TutorialDirector {
    constructor() {
      this.stepIndex = 0; // 0..4
      this.totalSteps = 5;
      this.completed = false;
      this.steps = [
        {
          id: 'move',
          html: 'Walk right to the pump with <strong>A / D</strong> (or &larr;/&rarr;) and press <strong>E</strong> to grip it — or click <strong>GRIP [E]</strong>.'
        },
        {
          id: 'align',
          html: 'Hold <strong>W / S</strong> (&uarr;/&darr;) or drag the glowing <strong>Spout</strong> onto the target reticle until it turns <strong>green</strong>.'
        },
        {
          id: 'rotate',
          html: 'Aligned! Hold <strong>D / &rarr;</strong> (or drag the <strong>Flywheel Crank</strong> / hold <strong>CW &#8635;</strong>) to spin Clockwise.'
        },
        {
          id: 'lift',
          html: 'Keep spinning <strong>CW &#8635;</strong> to lift water parcels into <strong>Cistern A</strong> (deliver <strong>20 L</strong>).'
        },
        {
          id: 'vent',
          html: 'Watch the <strong>Basalt Vent</strong> cycling on the left! Mind its <strong>&#9888; warning</strong> before steam erupts, and fill <strong>60 L</strong> to finish.'
        }
      ];
    }

    getCurrentStep() {
      return this.steps[Math.min(this.stepIndex, this.steps.length - 1)];
    }

    update(scene) {
      if (!scene || !scene.pumps.length || !scene.cisterns.length) return;
      const pump = scene.pumps[0];
      const cistern = scene.cisterns[0];

      if (this.stepIndex === 0) {
        if (pump.isEngaged || pump.isPositionAligned || pump.rpm > 5 || pump.isDraggingSpout || pump.isDraggingCrank) {
          this.stepIndex = 1;
        }
      }
      if (this.stepIndex === 1 && pump.isPositionAligned) {
        this.stepIndex = 2;
      }
      if (this.stepIndex === 2 && (pump.canTransferWater || scene.parcels.some((p) => p.state === 'screw'))) {
        this.stepIndex = 3;
      }
      if (this.stepIndex === 3 && cistern.deliveredVolume >= 20) {
        this.stepIndex = 4;
        // Unlock basalt vent cycling only after player understands pump & lifting
        scene.vents.forEach((v) => {
          v.tutorialLocked = false;
        });
      }
      if (this.stepIndex === 4 && cistern.isComplete) {
        this.completed = true;
      }
    }

    renderHighlights(ctx, scene, elapsedTime) {
      if (this.completed || !scene.pumps.length) return;
      const pump = scene.pumps[0];
      const cistern = scene.cisterns[0];
      const vent = scene.vents[0];
      const pulse = 0.55 + Math.sin(elapsedTime * 6) * 0.35;

      const drawHighlightRing = (x, y, r, label) => {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 209, 102, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -elapsedTime * 24;
        ctx.beginPath();
        ctx.arc(x, y, r + Math.sin(elapsedTime * 5) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        if (label) {
          ctx.fillStyle = '#ffe6a3';
          ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, x, y - r - 9);
        }
        ctx.restore();
      };

      const drawHighlightBox = (rect, label) => {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 209, 102, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6);
        if (label) {
          ctx.fillStyle = '#ffe6a3';
          ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + rect.h + 13);
        }
        ctx.restore();
      };

      const rects = pump.getControlRects();
      if (this.stepIndex === 0) {
        drawHighlightRing(pump.x, pump.y - 34, 34, 'APPROACH & GRIP [E]');
        drawHighlightBox(rects.grip, 'OR CLICK');
      } else if (this.stepIndex === 1) {
        const spout = pump.getSpoutExit();
        drawHighlightRing(spout.x, spout.y, 18, 'DRAG SPOUT');
        drawHighlightBox(rects.tiltRight, 'AIM ▶');
      } else if (this.stepIndex === 2) {
        const crank = pump.getCrankCenter();
        drawHighlightRing(crank.x, crank.y, 30, 'ROTATE CW ↻');
        drawHighlightBox(rects.cw, 'HOLD CW');
      } else if (this.stepIndex === 3 && cistern) {
        drawHighlightRing(cistern.getCenterX(), cistern.y + cistern.h * 0.5, 44, 'DELIVER 20L');
      } else if (this.stepIndex === 4) {
        if (vent) {
          drawHighlightRing(vent.x, vent.y - 24, 34, 'WATCH VENT');
        }
        if (cistern && !cistern.isComplete) {
          drawHighlightRing(cistern.getCenterX(), cistern.y + cistern.h * 0.5, 42, 'FILL 60L');
        }
      }
    }
  }

  /**
   * Reusable level scene managing platforms, ladders, collisions, player operator,
   * alignment points, multiple pumps, reservoirs, parcels, and multiple target cisterns.
   */
  class LevelScene {
    constructor(levelData, sfx, onAllCisternsFilled, onTimeExpired) {
      this.levelData = levelData;
      this.sfx = sfx;
      this.onAllCisternsFilled = onAllCisternsFilled;
      this.onTimeExpired = onTimeExpired || null;
      this.layout = levelData.layout;
      this.waterPhysics = levelData.waterPhysics;
      this.player = new Player(this.layout.spawn.x, this.layout.spawn.y);

      this.cisterns = (this.layout.cisterns || []).map((cfg) => new UpperCistern(cfg));
      this.cisternsById = new Map();
      this.cisterns.forEach((c) => this.cisternsById.set(c.id, c));

      this.pumps = (this.layout.pumps || []).map((cfg, idx) => {
        const pump = new ArchimedesPump(cfg);
        pump.slotIndex = idx + 1;
        return pump;
      });
      this.vents = (this.layout.vents || []).map((cfg) => new BasaltVent(cfg));
      this.fog = new VolcanicFogSystem(levelData.fogConfig, this.layout.bounds);
      this.resources = new ResourceManager(levelData.resources);
      this.tutorial = levelData.isTutorial ? new TutorialDirector() : null;
      this.chamberTimer = 0;
      this.timeLimitSeconds = levelData.timeLimitSeconds || null;
      this.timeRemaining = this.timeLimitSeconds;
      this.chamberFailed = false;
      this.reservoirs = [];
      this.parcels = [];
      this._parcelIdSeq = 1;
      this.chamberWaterComplete = false;
      this.victoryAnimTimer = 0;
      this._victoryBurstAccum = 0;
      this.shakeTime = 0;
      this.shakeDuration = 0;
      this.shakeMagnitude = 0;

      this.pumps.forEach((pump) => {
        const reservoir = new WaterReservoir(pump, this.waterPhysics.reservoirParcels);
        this.reservoirs.push(reservoir);

        for (let i = 0; i < this.waterPhysics.reservoirParcels; i += 1) {
          this.parcels.push(
            new WaterParcel(
              this._parcelIdSeq++,
              reservoir,
              this.waterPhysics.parcelRadius,
              this.waterPhysics.parcelVolume
            )
          );
        }
      });

      const initialStockVolume = this.parcels.length * this.waterPhysics.parcelVolume;
      this.waterReserveTotal = this.waterPhysics.totalWaterReserve || null;
      this.waterReserveRemaining = this.waterReserveTotal !== null
        ? Math.max(0, this.waterReserveTotal - initialStockVolume)
        : null;

      this.selectedPump = this.pumps[0] || null;
      if (this.selectedPump) this.selectedPump.isSelected = true;
      this.engagedPump = null;
      this.sparks = [];
      this.splashes = [];
    }

    ensureReservoirSupply(reservoir, targetCistern) {
      const remaining = this.parcels.filter(
        (p) => p.reservoir === reservoir && p.state === 'reservoir'
      ).length;
      const minBuffer = this.waterReserveRemaining !== null ? 1 : 4;
      if (remaining < minBuffer && (!targetCistern || !targetCistern.isComplete)) {
        if (this.waterReserveRemaining !== null) {
          if (this.waterReserveRemaining < this.waterPhysics.parcelVolume) {
            return;
          }
          this.waterReserveRemaining = Math.max(0, this.waterReserveRemaining - this.waterPhysics.parcelVolume);
        }
        this.parcels.push(
          new WaterParcel(
            this._parcelIdSeq++,
            reservoir,
            this.waterPhysics.parcelRadius,
            this.waterPhysics.parcelVolume
          )
        );
      }
    }

    getTotalWaterProgress() {
      let delivered = 0;
      let target = 0;
      let completedCisterns = 0;
      for (let i = 0; i < this.cisterns.length; i += 1) {
        delivered += this.cisterns[i].deliveredVolume;
        target += this.cisterns[i].targetVolume;
        if (this.cisterns[i].isComplete) completedCisterns += 1;
      }
      return {
        delivered: Math.round(delivered),
        target: Math.round(target),
        completedCisterns,
        totalCisterns: this.cisterns.length
      };
    }

    getVentHazardStatus() {
      let activeCount = 0;
      let warningCount = 0;
      let minCountdown = Infinity;

      for (let i = 0; i < this.vents.length; i += 1) {
        const v = this.vents[i];
        if (v.state === 'active') activeCount += 1;
        else if (v.state === 'warning') {
          warningCount += 1;
          minCountdown = Math.min(minCountdown, v.timeUntilActive);
        }
      }

      return {
        activeCount,
        warningCount,
        minCountdown: Number.isFinite(minCountdown) ? minCountdown : 0
      };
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
        if (this.sparks.length >= 52) break;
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

    triggerScreenShake(magnitude = 5, duration = 0.25) {
      if (magnitude >= this.shakeMagnitude || this.shakeTime <= 0) {
        this.shakeMagnitude = magnitude;
        this.shakeDuration = duration;
        this.shakeTime = duration;
      }
    }

    spawnWaterSplash(x, y, count = 6, color = '#bae6fd') {
      for (let i = 0; i < count; i += 1) {
        if (this.splashes.length >= 52) break;
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 38 + Math.random() * 75;
        this.splashes.push({
          x: x + (Math.random() - 0.5) * 8,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          radius: 1.8 + Math.random() * 2.2,
          color,
          life: 0.32 + Math.random() * 0.25,
          maxLife: 0.57
        });
      }
    }

    update(dt, input, canvasEl, elapsedTime) {
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        if (this.shakeTime === 0) this.shakeMagnitude = 0;
      }
      if (this.chamberFailed) return;
      if (this.chamberWaterComplete && this.levelData.isGrandFinale) {
        this.victoryAnimTimer += dt;
        this._victoryBurstAccum += dt;
        if (this._victoryBurstAccum >= 0.18) {
          this._victoryBurstAccum = 0;
          const master = this.cisterns.find((c) => c.isMaster) || this.cisterns[this.cisterns.length - 1];
          if (master) {
            this.spawnWaterSplash(master.getCenterX(), master.getMouthY() + 10, 8, '#ffd166');
            this._spawnInteractionSparks(master.getCenterX() + (Math.random() - 0.5) * 70, master.getMouthY() - 10);
          }
        }
      }
      if (!this.chamberWaterComplete) {
        this.chamberTimer += dt;
        if (this.timeRemaining !== null) {
          this.timeRemaining = Math.max(0, this.timeRemaining - dt);
          if (this.timeRemaining <= 0) {
            this.chamberFailed = true;
            if (this.onTimeExpired) {
              this.onTimeExpired(this.levelData.id);
            }
            return;
          }
        }
      }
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

      if (this.pumps.length > 1) {
        let nextSlotIndex = -1;
        if (input.wasKeyJustPressed('Digit1')) nextSlotIndex = 0;
        else if (input.wasKeyJustPressed('Digit2')) nextSlotIndex = 1;
        else if (input.wasKeyJustPressed('Digit3')) nextSlotIndex = 2;
        else if (input.wasKeyJustPressed('Digit4')) nextSlotIndex = 3;
        else if (input.wasKeyJustPressed('Tab')) {
          const curIdx = this.pumps.indexOf(this.selectedPump);
          nextSlotIndex = (curIdx + 1) % this.pumps.length;
        }
        if (nextSlotIndex >= 0 && nextSlotIndex < this.pumps.length) {
          const chosen = this.pumps[nextSlotIndex];
          if (this.engagedPump && this.engagedPump !== chosen) {
            this._setEngagedPump(null);
          }
          this._selectPump(chosen);
          if (this.sfx) this.sfx.playClick();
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
          } else if (hit === 'tiltLeft') {
            pump._heldTiltDir = -1;
          } else if (hit === 'tiltRight') {
            pump._heldTiltDir = 1;
          } else if (hit === 'crank') {
            pump.beginCrankDrag(input.pointer.x, input.pointer.y);
          } else if (hit === 'spout') {
            pump.beginSpoutDrag();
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
        if (pump.isDraggingSpout) {
          if (input.pointer.pressed) pump.updateSpoutDrag(input.pointer.x, input.pointer.y);
          else pump.endSpoutDrag();
        }

        if (!input.pointer.pressed || input.pointer.justReleased) {
          pump._heldMouseDir = 0;
          pump._heldTiltDir = 0;
        }

        if (hit && input.pointer.wheelDelta !== 0) {
          this._selectPump(pump);
          pump.applyWheelImpulse(-input.pointer.wheelDelta);
        }
      }

      if (canvasEl) {
        const anyDragging = this.pumps.some((p) => p.isDraggingCrank || p.isDraggingSpout);
        canvasEl.style.cursor = anyDragging ? 'grabbing' : hoverFound ? 'pointer' : 'default';
      }

      const keyCCW = input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft');
      const keyCW = input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight');
      const keyTiltNeg = input.isKeyDown('KeyW') || input.isKeyDown('ArrowUp');
      const keyTiltPos = input.isKeyDown('KeyS') || input.isKeyDown('ArrowDown');
      const keyboardTorque = (keyCW ? 1 : 0) - (keyCCW ? 1 : 0);
      const keyboardTilt = (keyTiltPos ? 1 : 0) - (keyTiltNeg ? 1 : 0);

      for (let i = 0; i < this.cisterns.length; i += 1) {
        this.cisterns[i].evaluateSequenceLock(this.cisternsById);
        this.cisterns[i].isTargeted = false;
      }

      const activeVentCount = this.vents.filter((v) => v.state === 'active').length;
      let activeRechargeZone = null;
      const zones = this.layout.rechargeZones || [];
      for (let i = 0; i < zones.length; i += 1) {
        const z = zones[i];
        if (
          this.player.x >= z.x &&
          this.player.x <= z.x + z.w &&
          Math.abs(this.player.y - z.y) <= 26
        ) {
          activeRechargeZone = z;
          break;
        }
      }
      this.resources.update(dt, this.pumps, activeVentCount, activeRechargeZone);
      if (!this.chamberWaterComplete && this.resources.isOverpressureRuptured) {
        this.chamberFailed = true;
        this.triggerScreenShake(9, 0.55);
        if (this.onTimeExpired) {
          this.onTimeExpired(this.levelData.id, 'overpressure');
        }
        return;
      }
      const resourceState = {
        canDrive: this.resources.canDrivePumps(),
        canLift: this.resources.canLiftWater()
      };

      for (let i = 0; i < this.pumps.length; i += 1) {
        const pump = this.pumps[i];
        const interrupted = this.vents.some((v) => v.affectsPump(pump));
        const torque = this.engagedPump === pump ? keyboardTorque : 0;
        const tilt = this.engagedPump === pump ? keyboardTilt : 0;
        pump.update(dt, this.player.x, this.player.y, torque, tilt, this.cisternsById, this.sfx, interrupted, resourceState);

        if (pump.activeTargetCistern) {
          pump.activeTargetCistern.isTargeted = true;
        }

        // Scoop water ONLY when pump is BOTH positioned at an alignment point AND rotated properly
        if (pump.canTransferWater && pump.activeTargetCistern && pump._intakeCooldown <= 0) {
          const screwEntryBlocked = this.parcels.some(
            (p) => p.pump === pump && p.state === 'screw' && p.screwProgress < 0.22
          );
          if (!screwEntryBlocked) {
            const candidate = this.parcels.find(
              (p) => p.pump === pump && p.state === 'reservoir'
            );
            if (candidate) {
              candidate.enterScrew(pump.activeTargetCistern);
              this.spawnWaterSplash(pump.x, this.reservoirs[i].surfaceY, 3, '#7dd3fc');
              const rpmRatio = pump.rpm / Math.max(1, pump.maxRpm);
              pump._intakeCooldown = Math.max(0.24, 0.56 - rpmRatio * 0.28);
            }
          }
        }
      }

      // Update basalt vents and test hazard collisions with player & airborne water parcels
      const playerBox = this.player.getAABB();
      for (let i = 0; i < this.vents.length; i += 1) {
        const vent = this.vents[i];
        vent.update(dt, elapsedTime, this.sfx);
        if (vent.justErupted) {
          this.triggerScreenShake(3.8, 0.24);
        }

        const hazardBox = vent.getHazardBounds();
        if (!hazardBox) continue;

        const hitsPlayer =
          playerBox.right > hazardBox.left &&
          playerBox.left < hazardBox.right &&
          playerBox.bottom > hazardBox.top &&
          playerBox.top < hazardBox.bottom;

        if (hitsPlayer && this.player.applyHazardKnockback(vent.x)) {
          if (this.engagedPump) {
            this._setEngagedPump(null);
          }
          this.triggerScreenShake(6.5, 0.34);
          this.spawnWaterSplash(this.player.x, this.player.y - 24, 6, '#ffb74d');
          if (this.sfx) this.sfx.playPlayerScorch();
        }

        // Active steam jet deflects airborne water parcels back to reservoir
        for (let pIdx = 0; pIdx < this.parcels.length; pIdx += 1) {
          const parcel = this.parcels[pIdx];
          if (parcel.state !== 'airborne') continue;
          const hitsParcel =
            parcel.x + parcel.radius > hazardBox.left &&
            parcel.x - parcel.radius < hazardBox.right &&
            parcel.y + parcel.radius > hazardBox.top &&
            parcel.y - parcel.radius < hazardBox.bottom;
          if (hitsParcel) {
            this.spawnWaterSplash(parcel.x, parcel.y, 4, '#e2e8f0');
            parcel._placeInReservoir();
          }
        }
      }

      for (let i = 0; i < this.cisterns.length; i += 1) {
        this.cisterns[i].update(dt);
      }

      for (let i = 0; i < this.parcels.length; i += 1) {
        this.parcels[i].update(dt, this.waterPhysics, elapsedTime, this);
      }

      this._resolveParcelCollisions();

      if (!this.chamberWaterComplete && this.cisterns.length > 0 && this.cisterns.every((c) => c.isComplete)) {
        this.chamberWaterComplete = true;
        if (this.levelData.isGrandFinale) {
          this.triggerScreenShake(7.5, 0.65);
        }
        if (this.onAllCisternsFilled) {
          this.onAllCisternsFilled(this.levelData.id);
        }
      } else if (!this.chamberWaterComplete && this.waterReserveRemaining !== null) {
        let needed = 0;
        for (let i = 0; i < this.cisterns.length; i += 1) {
          if (!this.cisterns[i].isComplete) {
            needed += Math.max(0, this.cisterns[i].targetVolume - this.cisterns[i].deliveredVolume);
          }
        }
        let inPlay = this.waterReserveRemaining;
        for (let i = 0; i < this.parcels.length; i += 1) {
          if (this.parcels[i].state !== 'delivered') {
            inPlay += this.parcels[i].volume;
          }
        }
        if (needed > 0 && inPlay < needed) {
          this.chamberFailed = true;
          if (this.onTimeExpired) {
            this.onTimeExpired(this.levelData.id, 'reserve_exhausted');
          }
          return;
        }
      }

      if (this.fog) {
        this.fog.update(dt, elapsedTime);
      }

      if (this.tutorial) {
        this.tutorial.update(this);
      }

      for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
        const s = this.sparks[i];
        s.vy += 320 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks[i] = this.sparks[this.sparks.length - 1];
          this.sparks.pop();
        }
      }

      for (let i = this.splashes.length - 1; i >= 0; i -= 1) {
        const sp = this.splashes[i];
        sp.vy += 420 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        if (sp.life <= 0) {
          this.splashes[i] = this.splashes[this.splashes.length - 1];
          this.splashes.pop();
        }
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
      const fogWarning = this.fog ? this.fog.isWarning : false;

      if (this.layout.laneLabels && this.layout.laneLabels.length > 0) {
        ctx.save();
        ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < this.layout.laneLabels.length; i += 1) {
          const tag = this.layout.laneLabels[i];
          ctx.fillStyle = 'rgba(20, 12, 10, 0.72)';
          ctx.strokeStyle = 'rgba(255, 138, 61, 0.28)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(tag.x - 98, tag.y - 12, 196, 24, 6);
          } else {
            ctx.rect(tag.x - 98, tag.y - 12, 196, 24);
          }
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffbe82';
          ctx.fillText(tag.text, tag.x, tag.y);
        }
        ctx.restore();
      }

      this._renderChannelPipes(ctx, elapsedTime);
      this._renderPlatforms(ctx);
      this._renderLadders(ctx);
      this._renderRechargeZones(ctx, elapsedTime);

      if (this.levelData.isPressureChamber) {
        this._renderPressureVesselFrame(ctx, elapsedTime);
      }

      for (let i = 0; i < this.vents.length; i += 1) {
        this.vents[i].renderBase(ctx, elapsedTime);
      }

      for (let i = 0; i < this.pumps.length; i += 1) {
        const p = this.pumps[i];
        const pumpVis = this.fog ? this.fog.getTargetVisibility(p.x) : 1;
        p.renderBack(ctx, elapsedTime, this.cisternsById, pumpVis, fogWarning);
      }
      for (let i = 0; i < this.cisterns.length; i += 1) {
        const c = this.cisterns[i];
        const cisternVis = this.fog ? this.fog.getTargetVisibility(c.x + c.w * 0.5) : 1;
        c.render(ctx, elapsedTime, cisternVis, fogWarning);
      }

      for (let i = 0; i < this.reservoirs.length; i += 1) {
        const res = this.reservoirs[i];
        const count = this.parcels.filter((p) => p.reservoir === res && p.state === 'reservoir').length;
        res.render(ctx, elapsedTime, count);
      }
      for (let i = 0; i < this.parcels.length; i += 1) {
        this.parcels[i].render(ctx);
      }

      for (let i = 0; i < this.pumps.length; i += 1) {
        this.pumps[i].renderBarrel(ctx);
      }

      for (let i = 0; i < this.vents.length; i += 1) {
        this.vents[i].renderPlume(ctx, elapsedTime);
      }

      // Drifting Volcanic Fog Layer (obscures targets/environment while controls stay accessible above)
      if (this.fog) {
        this.fog.render(ctx, elapsedTime, this.player);
      }

      // Essential player controls & operator remain accessible above heavy fog
      for (let i = 0; i < this.pumps.length; i += 1) {
        const p = this.pumps[i];
        const pumpVis = this.fog ? this.fog.getTargetVisibility(p.x) : 1;
        p.renderControls(ctx, elapsedTime, pumpVis);
      }

      // Subtle directional beacon hints when fog makes targets obscured/invisible
      if (this.fog && this.fog.currentDensity > 0.35 && this.cisterns.length > 0) {
        let nearestIncomplete = null;
        let nearestDist = Infinity;
        for (let i = 0; i < this.cisterns.length; i += 1) {
          const c = this.cisterns[i];
          if (c.isComplete) continue;
          const vis = this.fog.getTargetVisibility(c.getCenterX());
          if (vis > 0.25) continue;
          const d = Math.hypot(c.getCenterX() - this.player.x, c.getMouthY() - this.player.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearestIncomplete = c;
          }
        }
        if (nearestIncomplete) {
          const dx = nearestIncomplete.getCenterX() - this.player.x;
          const dy = nearestIncomplete.getMouthY() - (this.player.y - 26);
          const dirArrow = Math.abs(dx) > 48 ? (dx > 0 ? '▶' : '◀') : (dy < 0 ? '▲' : '▼');
          const tagY = this.player.y - 68 + Math.sin(elapsedTime * 5) * 2;
          ctx.save();
          ctx.globalAlpha = 0.72 + Math.sin(elapsedTime * 6) * 0.2;
          ctx.fillStyle = 'rgba(20, 14, 16, 0.85)';
          ctx.strokeStyle = 'rgba(255, 209, 102, 0.65)';
          ctx.lineWidth = 1.25;
          ctx.fillRect(this.player.x - 48, tagY - 10, 96, 18);
          ctx.strokeRect(this.player.x - 48, tagY - 10, 96, 18);
          ctx.fillStyle = '#ffd166';
          ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            `${dirArrow} ${nearestIncomplete.label.replace(' Cistern', '')}`,
            this.player.x,
            tagY - 0.5
          );
          ctx.restore();
        }
      }

      this.player.render(ctx, elapsedTime);

      if (this.tutorial) {
        this.tutorial.renderHighlights(ctx, this, elapsedTime);
      }

      this._renderSplashes(ctx);

      if (this.chamberWaterComplete && this.levelData.isGrandFinale) {
        this._renderGrandVictoryOverlay(ctx, elapsedTime);
      }
      this._renderSparks(ctx);
    }

    _renderChannelPipes(ctx, elapsedTime) {
      const pipes = this.layout.channelPipes || [];
      if (pipes.length === 0) return;

      for (let i = 0; i < pipes.length; i += 1) {
        const pipe = pipes[i];
        const fromCistern = this.cisternsById.get(pipe.fromId);
        const toCistern = this.cisternsById.get(pipe.toId);
        const isFlowOpen = fromCistern && fromCistern.isComplete;
        const isAttemptingWrong = toCistern && toCistern.isSequenceLocked && toCistern.isTargeted;
        const pts = pipe.points || [];
        if (pts.length < 2) continue;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Outer basalt conduit casing
        ctx.strokeStyle = 'rgba(28, 22, 22, 0.9)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let p = 1; p < pts.length; p += 1) ctx.lineTo(pts[p][0], pts[p][1]);
        ctx.stroke();

        // Inner water / route state flow line
        ctx.strokeStyle = isFlowOpen
          ? '#38bdf8'
          : isAttemptingWrong
            ? '#ff5c5c'
            : 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = isFlowOpen ? 4 : 3;
        if (isFlowOpen || isAttemptingWrong) {
          ctx.setLineDash([8, 6]);
          ctx.lineDashOffset = -(elapsedTime * (isFlowOpen ? 36 : 22));
        }
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let p = 1; p < pts.length; p += 1) ctx.lineTo(pts[p][0], pts[p][1]);
        ctx.stroke();
        ctx.restore();
      }
    }

    _renderRechargeZones(ctx, elapsedTime) {
      const zones = this.layout.rechargeZones || [];
      if (zones.length === 0) return;

      for (let i = 0; i < zones.length; i += 1) {
        const z = zones[i];
        const isCharging = this.resources && this.resources.activeRechargeZone === z;
        const pulse = (isCharging ? 0.85 : 0.45) + Math.sin(elapsedTime * (isCharging ? 9 : 3.5)) * 0.14;
        const zoneTop = z.y - 44;

        ctx.save();
        const padGrad = ctx.createLinearGradient(0, z.y, 0, zoneTop);
        padGrad.addColorStop(0, isCharging ? 'rgba(74, 222, 128, 0.36)' : 'rgba(56, 189, 248, 0.22)');
        padGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = padGrad;
        ctx.fillRect(z.x, zoneTop, z.w, 44);

        ctx.fillStyle = isCharging ? '#166534' : '#0f3042';
        ctx.strokeStyle = isCharging ? '#4ade80' : `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.fillRect(z.x, z.y - 7, z.w, 7);
        ctx.strokeRect(z.x, z.y - 7, z.w, 7);

        ctx.fillStyle = isCharging ? '#bbf7d0' : '#bae6fd';
        ctx.font = '700 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          isCharging ? `⚡ CHARGING + RELIEF` : `⚡ ${z.label || 'SAFE PAD'}`,
          z.x + z.w * 0.5,
          z.y - 13
        );
        ctx.restore();
      }
    }

    _renderPressureVesselFrame(ctx, elapsedTime) {
      const b = this.layout.bounds;
      const res = this.resources;
      const isOver = res && res.isOverpressureCritical;
      const isHigh = res && res.isHighPressure;
      const isLow = res && res.isLowPressure;

      ctx.save();
      ctx.strokeStyle = isOver
        ? '#ff3b3b'
        : isHigh
          ? '#ff7828'
          : isLow
            ? '#fbbf24'
            : 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = isOver ? 4 : isHigh || isLow ? 3 : 2;
      ctx.strokeRect(b.left, b.top, b.right - b.left, b.bottom - b.top);

      if (isOver && res) {
        const rem = Math.max(0, res.overpressureTimeout - res.overpressureTimer);
        const alpha = 0.65 + Math.sin(elapsedTime * 16) * 0.3;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(65, 10, 10, 0.92)';
        ctx.strokeStyle = '#ff5c5c';
        ctx.lineWidth = 2;
        ctx.fillRect(640 - 155, b.top + 8, 310, 28);
        ctx.strokeRect(640 - 155, b.top + 8, 310, 28);
        ctx.fillStyle = '#ffd1d1';
        ctx.font = '700 11.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`⚠ OVERPRESSURE RUPTURE IN ${rem.toFixed(1)}s! STOP OVER-REV!`, 640, b.top + 22);
      }
      ctx.restore();
    }

    _renderGrandVictoryOverlay(ctx, elapsedTime) {
      const master = this.cisterns.find((c) => c.isMaster) || this.cisterns[this.cisterns.length - 1];
      if (!master) return;

      const cx = master.getCenterX();
      const cy = master.getMouthY() + master.h * 0.5;
      const t = this.victoryAnimTimer;
      const ringRadius = (t * 240) % 420;
      const ringAlpha = Math.max(0, 1 - ringRadius / 420) * 0.72;

      ctx.save();
      ctx.strokeStyle = `rgba(255, 209, 102, ${ringAlpha.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      const secondRing = ((t + 0.8) * 240) % 420;
      const secondAlpha = Math.max(0, 1 - secondRing / 420) * 0.55;
      ctx.strokeStyle = `rgba(82, 214, 129, ${secondAlpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, secondRing, 0, Math.PI * 2);
      ctx.stroke();

      const bannerAlpha = Math.min(1, t * 2.2);
      ctx.globalAlpha = bannerAlpha;
      ctx.fillStyle = 'rgba(18, 12, 8, 0.90)';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.fillRect(640 - 245, 58, 490, 36);
      ctx.strokeRect(640 - 245, 58, 490, 36);

      ctx.fillStyle = Math.floor(elapsedTime * 6) % 2 === 0 ? '#ffd166' : '#7eeaa4';
      ctx.font = '800 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★ GRAND ARCHIMEDES MASTER CISTERN EQUILIBRIUM ★', 640, 76);
      ctx.restore();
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
        ctx.fillStyle = sp.color || '#bae6fd';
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

      if (this.scorchFlashTimer > 0.05) {
        ctx.save();
        ctx.globalAlpha = this.scorchFlashTimer;
        ctx.fillStyle = '#ffb74d';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCORCHED!', this.x, this.y - 64 - (1 - this.scorchFlashTimer) * 14);
        ctx.restore();
      }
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
      this._completionModalTimer = null;
      this._lastTutorialStepRendered = -1;
      this.transitionAlpha = 0;
    }

    _triggerSceneTransition() {
      if (this.storage && this.storage.settings.reducedMotion) {
        this.transitionAlpha = 0;
      } else {
        this.transitionAlpha = 0.72;
      }
    }

    init() {
      try {
        this._cacheUIElements();
        if (this.ui.loadingBar) this.ui.loadingBar.style.width = '40%';
        if (this.ui.loadingStatus) this.ui.loadingStatus.textContent = 'Building 8 volcanic chambers...';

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
        if (this.ui.loadingBar) this.ui.loadingBar.style.width = '78%';
        if (this.ui.loadingStatus) this.ui.loadingStatus.textContent = 'Initializing fluid & vent telemetry...';

        this._buildLevelSelector();
        this._buildLevelGrid();
        this._bindUIEvents();
        this._applySettingsToUIAndEngine();

        this._handleResize();
        window.addEventListener('resize', this._boundResize);
        if (typeof ResizeObserver === 'function' && this.container) {
          this._resizeObserver = new ResizeObserver(() => {
            if (this._resizeRafId) cancelAnimationFrame(this._resizeRafId);
            this._resizeRafId = requestAnimationFrame(this._boundResize);
          });
          this._resizeObserver.observe(this.container);
        }

        this.selectLevel(this.storage.getHighestUnlockedLevel());
        this.enterMenu('main-menu', false);
        this.isInitialized = true;

        if (this.ui.loadingBar) this.ui.loadingBar.style.width = '100%';
        if (this.ui.loadingStatus) this.ui.loadingStatus.textContent = 'Chambers Ready!';
        if (this.ui.loadingOverlay) {
          const fadeMs = this.storage.settings.reducedMotion ? 0 : 280;
          setTimeout(() => {
            if (this.ui.loadingOverlay) this.ui.loadingOverlay.classList.add('is-hidden');
          }, fadeMs);
        }
      } catch (error) {
        if (this.ui.loadingOverlay) this.ui.loadingOverlay.classList.add('is-hidden');
        this.handleError(error, 'Initialization');
      }
    }

    start() {
      if (!this.isInitialized || this.hasFatalError || this.isRunning) return;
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
      if (this.hasFatalError) return;
      if (playSound) this.sfx.playClick();
      this.mode = 'menu';
      this._triggerSceneTransition();
      this.setPaused(false);
      this._hideCompletionModal();
      this._hideFailedModal();
      this._hideTutorialBanner();
      if (this.canvas) this.canvas.style.cursor = 'default';
      document.body.classList.remove('mode-playing');
      document.body.classList.add('mode-menu');
      this._setStatus('Menu', 'status-ready');
      this._refreshProgressDisplays();
      this.showMenuScreen(screenName, false);
      this._handleResize();
    }

    showMenuScreen(screenName, playSound = true) {
      if (!this.menuScreens[screenName]) return;
      if (playSound) this.sfx.playClick();
      if (this._screenTransitionTimer !== null) {
        clearTimeout(this._screenTransitionTimer);
        this._screenTransitionTimer = null;
      }

      this.activeMenuScreen = screenName;
      if (screenName === 'level-select') this._refreshLevelGrid();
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
            window.requestAnimationFrame(() => el.classList.add('is-active'));
          });
        } else if (!el.hidden) {
          el.classList.remove('is-active');
          outgoing.push(el);
        }
      });

      const hideDelay = this.storage.settings.reducedMotion ? 0 : 220;
      this._screenTransitionTimer = setTimeout(() => {
        outgoing.forEach((el) => {
          if (el !== this.menuScreens[this.activeMenuScreen]) el.hidden = true;
        });
        this._screenTransitionTimer = null;
      }, hideDelay);
    }

    playFromMenu() {
      this.startLevel(this.storage.getHighestUnlockedLevel());
    }

    startLevel(levelNumber) {
      if (this.hasFatalError) return false;
      if (!this.storage.isUnlocked(levelNumber)) {
        this.sfx.playLocked();
        return false;
      }

      this.sfx.playClick();
      this.selectLevel(levelNumber);
      this.mode = 'playing';
      this._triggerSceneTransition();
      this.isPaused = false;
      this.elapsedTime = 0;
      this.lastTimestamp = performance.now();

      document.body.classList.remove('mode-menu');
      document.body.classList.add('mode-playing');

      if (this.ui.pauseOverlay) this.ui.pauseOverlay.classList.add('hidden');
      this._hideCompletionModal();
      this._hideFailedModal();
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
      const perf = this._calculateLevelScore(levelId);
      const elapsedSec = this.scene ? this.scene.chamberTimer : 60;
      this.storage.recordLevelResult(levelId, perf.score, elapsedSec);
      const isGrandFinale = Boolean(this.levels[levelId - 1] && this.levels[levelId - 1].isGrandFinale);
      this.sfx.playComplete(isGrandFinale);
      this._refreshProgressDisplays();

      if (this._completionModalTimer !== null) {
        clearTimeout(this._completionModalTimer);
      }
      const delayMs = isGrandFinale ? 2200 : 550;
      this._completionModalTimer = setTimeout(() => {
        this._completionModalTimer = null;
        if (this.mode === 'playing' && this.scene && this.scene.levelData.id === levelId) {
          this._showCompletionModal(levelId);
        }
      }, delayMs);
    }

    _calculateLevelScore(levelId) {
      const level = this.levels[levelId - 1];
      const progress = this.scene ? this.scene.getTotalWaterProgress() : { delivered: 100 };
      const res = this.scene ? this.scene.resources : null;
      const timeLeft = this.scene && this.scene.timeRemaining !== null
        ? Math.max(0, Math.round(this.scene.timeRemaining))
        : 30;
      const pressurePts = res ? res.getPressurePercent() * 12 : 600;
      const energyPts = res ? res.getEnergyPercent() * 12 : 600;
      const finaleBonus = level && level.isGrandFinale ? 2000 : levelId * 150;
      const score = Math.round(progress.delivered * 10 + timeLeft * 40 + pressurePts + energyPts + finaleBonus);
      return { score };
    }

    _calculateFinalePerformance() {
      const perf = this._calculateLevelScore(this.config.totalLevels);
      const totalScore = perf.score;

      let rating = 'C • VOLCANO SURVIVOR';
      if (totalScore >= 10000) rating = 'S • GRAND ARCHIMEDES';
      else if (totalScore >= 8500) rating = 'A • MASTER ENGINEER';
      else if (totalScore >= 7000) rating = 'B • CHAMBER ADEPT';

      return { totalScore, rating };
    }

    _showCompletionModal(levelId) {
      const overlay = this.ui.levelCompleteOverlay;
      if (!overlay) return;
      const level = this.levels[levelId - 1];
      const isFinale = levelId === this.config.totalLevels;
      const progress = this.scene ? this.scene.getTotalWaterProgress() : { delivered: 0, target: 0 };
      const totalSec = this.scene ? Math.floor(this.scene.chamberTimer) : 0;
      const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const secs = String(totalSec % 60).padStart(2, '0');

      if (this.ui.completeCard) {
        this.ui.completeCard.classList.toggle('is-grand-finale', isFinale);
      }
      if (this.ui.completeTitle && level) {
        this.ui.completeTitle.textContent = isFinale
          ? 'MAGMA ARCHIMEDES CONQUERED!'
          : `Level ${level.id}: ${level.name} Complete!`;
      }
      if (this.ui.completeSubtitle) {
        this.ui.completeSubtitle.textContent = isFinale
          ? 'You mastered every screw pump, vent surge, fog shroud, pressure vessel, and the Grand Master Cistern!'
          : `Chamber ${levelId + 1} (${this.levels[levelId].name}) is now unlocked!`;
      }
      if (this.ui.completeWater) {
        this.ui.completeWater.textContent = `${progress.delivered} / ${progress.target} L`;
      }
      if (this.ui.completeTime) {
        this.ui.completeTime.textContent = `${mins}:${secs}`;
      }
      if (this.ui.completeFinaleStats) {
        this.ui.completeFinaleStats.classList.toggle('hidden', !isFinale);
        if (isFinale) {
          const perf = this._calculateFinalePerformance();
          if (this.ui.completeScore) {
            this.ui.completeScore.textContent = `${perf.totalScore.toLocaleString()} PTS`;
          }
          if (this.ui.completeRating) {
            this.ui.completeRating.textContent = perf.rating;
          }
        }
      }
      if (this.ui.btnNextLevel) {
        this.ui.btnNextLevel.classList.toggle('hidden', isFinale);
        if (!isFinale) {
          this.ui.btnNextLevel.textContent = `Continue to Level ${levelId + 1} →`;
        }
      }
      if (this.ui.btnCompleteReplayAll) {
        this.ui.btnCompleteReplayAll.classList.toggle('hidden', !isFinale);
      }
      if (this.ui.btnCompleteRestart) {
        this.ui.btnCompleteRestart.textContent = isFinale ? 'Replay Level 8' : 'Restart Level';
      }

      overlay.classList.remove('hidden');
    }

    _hideCompletionModal() {
      if (this._completionModalTimer !== null) {
        clearTimeout(this._completionModalTimer);
        this._completionModalTimer = null;
      }
      if (this.ui.levelCompleteOverlay) {
        this.ui.levelCompleteOverlay.classList.add('hidden');
      }
    }

    _handleChamberTimeExpired(levelId, reason = 'timeout') {
      this.sfx.playFailure();
      if (this.scene) this.scene.triggerScreenShake(7.5, 0.45);
      this._setStatus(
        reason === 'reserve_exhausted'
          ? 'No Water'
          : reason === 'overpressure'
            ? 'Rupture'
            : 'Time Expired',
        'dir-wrong'
      );
      const level = this.levels[levelId - 1];
      if (this.ui.failedTitle && level) {
        this.ui.failedTitle.textContent = reason === 'reserve_exhausted'
          ? `Level ${level.id}: Water Reserve Exhausted`
          : reason === 'overpressure'
            ? `Level ${level.id}: Chamber Overpressure Rupture`
            : `Level ${level.id}: Time Expired`;
      }
      if (this.ui.failedSubtitle && this.scene) {
        const progress = this.scene.getTotalWaterProgress();
        this.ui.failedSubtitle.textContent = reason === 'reserve_exhausted'
          ? `Only ${progress.completedCisterns}/${progress.totalCisterns} cisterns reached their minimum (${progress.delivered}/${progress.target} L) before underground water ran dry. Distribute parcels carefully!`
          : reason === 'overpressure'
            ? `Chamber pressure stayed critical (>97%) past alarm! Avoid spinning pumps above optimal RPM or recover pressure on a Safe Charge Pad.`
            : `Delivered ${progress.delivered}/${progress.target} L (${progress.completedCisterns}/${progress.totalCisterns} cisterns). Balance all pumps before time runs out!`;
      }
      if (this.ui.levelFailedOverlay) {
        this.ui.levelFailedOverlay.classList.remove('hidden');
      }
    }

    _hideFailedModal() {
      if (this.ui.levelFailedOverlay) {
        this.ui.levelFailedOverlay.classList.add('hidden');
      }
    }

    _hideTutorialBanner() {
      this._lastTutorialStepRendered = -1;
      if (this.ui.tutorialBanner) {
        this.ui.tutorialBanner.classList.add('hidden');
      }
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
      this._hideCompletionModal();
      this._hideFailedModal();
      this._lastTutorialStepRendered = -1;
      this.scene = new LevelScene(
        this.levels[index],
        this.sfx,
        (completedId) => this._handleChamberWaterComplete(completedId),
        (failedId, reason) => this._handleChamberTimeExpired(failedId, reason)
      );
      this._updateLevelUI();
      this._updatePumpAndWaterHud();
      this._triggerSceneTransition();
      return true;
    }

    completeCurrentLevel() {
      if (this.hasFatalError || this.mode !== 'playing') return;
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
      if (this.hasFatalError) return;
      this.sfx.playClick();
      this.elapsedTime = 0;
      this._hideCompletionModal();
      this._hideFailedModal();
      this._lastTutorialStepRendered = -1;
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
        (completedId) => this._handleChamberWaterComplete(completedId),
        (failedId, reason) => this._handleChamberTimeExpired(failedId, reason)
      );
      this._updatePumpAndWaterHud();
      this._triggerSceneTransition();
      if (this.isPaused) this.setPaused(false);
    }

    setPaused(paused) {
      if (this.hasFatalError) return;
      if (this.mode !== 'playing' && paused !== false) return;

      const prevPaused = this.isPaused;
      this.isPaused = typeof paused === 'boolean' ? paused : !this.isPaused;
      if (this.isPaused !== prevPaused && this.mode === 'playing') {
        this.sfx.playClick();
      }
      if (!this.isPaused) this.lastTimestamp = performance.now();

      if (this.ui.pauseOverlay) this.ui.pauseOverlay.classList.toggle('hidden', !this.isPaused);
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
      if (this.hasFatalError) return;
      if (this.mode === 'playing' && this.isPaused) {
        if (this.input) this.input.endFrame();
        return;
      }

      this.elapsedTime += deltaTime;
      if (this.transitionAlpha > 0) {
        this.transitionAlpha = Math.max(0, this.transitionAlpha - deltaTime * 2.8);
      }
      if (this.environment) this.environment.update(deltaTime, this.elapsedTime);

      if (this.mode === 'playing' && this.scene && this.input) {
        this.scene.update(deltaTime, this.input, this.canvas, this.elapsedTime);
        this._updatePumpAndWaterHud();
      }

      if (this.input) this.input.endFrame();
    }

    render() {
      if (!this.ctx || this.hasFatalError) return;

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
        let shakeX = 0;
        let shakeY = 0;
        if (
          this.scene &&
          this.scene.shakeTime > 0 &&
          (!this.storage || !this.storage.settings.reducedMotion)
        ) {
          const decay = this.scene.shakeTime / Math.max(0.01, this.scene.shakeDuration);
          const mag = this.scene.shakeMagnitude * decay;
          shakeX = (Math.random() - 0.5) * 2 * mag;
          shakeY = (Math.random() - 0.5) * 2 * mag;
        }
        ctx.setTransform(scaleX, 0, 0, scaleY, shakeX * scaleX, shakeY * scaleY);

        if (this.environment) {
          this.environment.render(ctx, this.elapsedTime, levelData, { showGrid: true });
        }
        if (this.scene) {
          this.scene.render(ctx, this.elapsedTime);
        }

        this._renderChamberBanner(ctx, logicalWidth, levelData);
        this._renderPointerReticle(ctx);
      }

      if (this.transitionAlpha > 0.005) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = `rgba(11, 7, 8, ${this.transitionAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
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
      if (this.input) this.input.detach();
    }

    handleError(error, context = 'Runtime') {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[Magma Archimedes :: ${context}]`, error);

      this.hasFatalError = true;
      this.stop();
      this._setStatus('Error', 'status-error');

      const errorMessageEl = this.ui.errorMessage || document.getElementById('error-message');
      const errorBannerEl = this.ui.errorBanner || document.getElementById('error-banner');

      if (errorMessageEl) errorMessageEl.textContent = `${context} failure: ${message}`;
      if (errorBannerEl) errorBannerEl.classList.remove('hidden');
    }

    _gameLoop(timestamp) {
      if (!this.isRunning || this.hasFatalError) return;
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
      if (rawDt <= 0) return;
      this.fpsAccumulator += rawDt;
      this.fpsFrames += 1;

      if (this.fpsAccumulator >= 0.5) {
        this.currentFps = Math.round(this.fpsFrames / this.fpsAccumulator);
        this.fpsAccumulator = 0;
        this.fpsFrames = 0;
        if (this.ui.hudFps) this.ui.hudFps.textContent = String(this.currentFps);
      }
    }

    _updatePumpAndWaterHud() {
      const currentLevel = this.levels[this.currentLevelIndex];
      if (this.ui.hudLevelName && currentLevel) {
        this.ui.hudLevelName.textContent = currentLevel.name;
      }

      if (this.ui.hudTimer && this.scene) {
        const displaySec = this.scene.timeRemaining !== null
          ? Math.ceil(this.scene.timeRemaining)
          : Math.floor(this.scene.chamberTimer);
        const mins = String(Math.floor(displaySec / 60)).padStart(2, '0');
        const secs = String(displaySec % 60).padStart(2, '0');
        this.ui.hudTimer.textContent = `${mins}:${secs}`;
        if (this.scene.timeRemaining !== null) {
          this.ui.hudTimer.className = `telemetry-value ${
            this.scene.timeRemaining <= 15
              ? 'dir-wrong'
              : this.scene.timeRemaining <= 30
                ? 'dir-low'
                : ''
          }`;
        } else {
          this.ui.hudTimer.className = 'telemetry-value';
        }
      }

      const pump = this.scene ? (this.scene.engagedPump || this.scene.selectedPump) : null;
      if (!pump) {
        if (this.ui.hudPumpName) this.ui.hudPumpName.textContent = '--';
        if (this.ui.hudPumpDir) {
          this.ui.hudPumpDir.textContent = 'IDLE';
          this.ui.hudPumpDir.className = 'telemetry-value dir-idle';
        }
        if (this.ui.hudPumpRpm) this.ui.hudPumpRpm.textContent = '0 RPM';
        if (this.ui.hudAlign) {
          this.ui.hudAlign.textContent = '--';
          this.ui.hudAlign.className = 'telemetry-value dir-idle';
        }
      } else {
        if (this.ui.hudPumpName) this.ui.hudPumpName.textContent = pump.label;
        if (this.ui.hudPumpDir) {
          let dirText = 'IDLE';
          let dirClass = 'dir-idle';
          if (pump.direction === 'CW') dirText = 'CW ↻';
          else if (pump.direction === 'CCW') dirText = 'CCW ↺';

          if (pump.isWrongDirection) dirClass = 'dir-wrong';
          else if (pump.canTransferWater) dirClass = 'status-ready';
          else if (pump.isRotationAligned) dirClass = 'dir-aligned';
          else if (pump.direction !== 'IDLE') dirClass = 'dir-low';

          this.ui.hudPumpDir.textContent = dirText;
          this.ui.hudPumpDir.className = `telemetry-value ${dirClass}`;
        }
        if (this.ui.hudPumpRpm) this.ui.hudPumpRpm.textContent = `${Math.round(pump.rpm)} RPM`;
        if (this.ui.hudAlign) {
          if (pump.isInterrupted) {
            this.ui.hudAlign.textContent = 'Steam Lock';
            this.ui.hudAlign.className = 'telemetry-value dir-wrong';
          } else {
            this.ui.hudAlign.textContent = pump.isPositionAligned ? 'OK ✓' : 'Adjust';
            this.ui.hudAlign.className = `telemetry-value ${
              pump.isPositionAligned
                ? 'status-ready'
                : pump.isMisalignedWarning
                  ? 'dir-wrong'
                  : 'dir-low'
            }`;
          }
        }
      }

      // Water delivered, required target & objective completion
      if (this.scene) {
        const progress = this.scene.getTotalWaterProgress();
        const waterPct = progress.target > 0
          ? Math.min(100, (progress.delivered / progress.target) * 100)
          : 0;

        if (this.ui.hudWaterDelivered) this.ui.hudWaterDelivered.textContent = String(progress.delivered);
        if (this.ui.hudWaterTarget) this.ui.hudWaterTarget.textContent = String(progress.target);
        if (this.ui.hudWaterBar) {
          this.ui.hudWaterBar.style.width = `${waterPct.toFixed(1)}%`;
          this.ui.hudWaterBar.classList.toggle('is-complete', this.scene.chamberWaterComplete);
        }

        if (this.ui.hudCisternLanes) {
          if (this.scene.cisterns.length > 1 || this.scene.waterReserveRemaining !== null) {
            const laneEntries = this.scene.cisterns.map((c) => {
              const shortLabel = c.label.replace(' Cistern', '');
              const vol = Math.round(c.deliveredVolume);
              return {
                done: c.isComplete,
                text: `${shortLabel}: ${vol}/${c.targetVolume}L${c.isComplete ? ' ✓' : ''}`
              };
            });
            if (this.scene.waterReserveRemaining !== null) {
              const resRem = Math.round(this.scene.waterReserveRemaining);
              laneEntries.push({
                done: false,
                text: `Reserve: ${resRem}L`
              });
            }
            const lanesKey = laneEntries.map((e) => `${e.done ? 1 : 0}:${e.text}`).join('|');
            if (lanesKey !== this._lastCisternLanesKey) {
              this._lastCisternLanesKey = lanesKey;
              this.ui.hudCisternLanes.innerHTML = '';
              for (let i = 0; i < laneEntries.length; i += 1) {
                const entry = laneEntries[i];
                const pill = document.createElement('span');
                pill.className = `cistern-lane-pill${entry.done ? ' is-done' : ''}`;
                pill.textContent = entry.text;
                this.ui.hudCisternLanes.appendChild(pill);
              }
            }
          } else if (this._lastCisternLanesKey !== '') {
            this._lastCisternLanesKey = '';
            this.ui.hudCisternLanes.innerHTML = '';
          }
        }

        if (this.ui.hudObjective) {
          if (this.scene.chamberWaterComplete) {
            this.ui.hudObjective.textContent = 'Completed ✓';
            this.ui.hudObjective.className = 'telemetry-value status-ready';
          } else {
            const hasStages = this.scene.cisterns.some((c) => c.stageOrder > 1);
            if (hasStages) {
              const activeStages = this.scene.cisterns.filter((c) => !c.isSequenceLocked && !c.isComplete);
              const curStage = activeStages.length > 0 ? Math.min(...activeStages.map((c) => c.stageOrder)) : 3;
              this.ui.hudObjective.textContent = `Stage ${curStage}/3 • ${progress.completedCisterns}/${progress.totalCisterns}`;
            } else {
              this.ui.hudObjective.textContent = `${progress.completedCisterns}/${progress.totalCisterns} Cisterns`;
            }
            this.ui.hudObjective.className = 'telemetry-value dir-aligned';
          }
        }

        // Pressure gauge + low-pressure / high-pressure warning states
        if (this.scene.resources) {
          const res = this.scene.resources;
          const pPct = res.getPressurePercent();
          const ePct = res.getEnergyPercent();

          if (this.ui.hudPressure) {
            if (res.isOverpressureCritical) {
              const rem = Math.max(0, res.overpressureTimeout - res.overpressureTimer);
              this.ui.hudPressure.textContent = `${pPct}% RUPTURE ${rem.toFixed(1)}s!`;
              this.ui.hudPressure.className = 'telemetry-value dir-wrong';
            } else if (res.isHighPressure) {
              this.ui.hudPressure.textContent = `${pPct}% HIGH!`;
              this.ui.hudPressure.className = 'telemetry-value dir-low';
            } else if (res.isPressureCritical) {
              this.ui.hudPressure.textContent = `${pPct}% LOW!`;
              this.ui.hudPressure.className = 'telemetry-value dir-wrong';
            } else if (res.isLowPressure) {
              this.ui.hudPressure.textContent = `${pPct}% Low`;
              this.ui.hudPressure.className = 'telemetry-value dir-low';
            } else {
              this.ui.hudPressure.textContent = res.enableHighPressure ? `${pPct}% Safe` : `${pPct}%`;
              this.ui.hudPressure.className = 'telemetry-value status-ready';
            }
          }
          if (this.ui.hudPressureBar) {
            this.ui.hudPressureBar.style.width = `${pPct}%`;
          }
          if (this.ui.hudPressureCard) {
            this.ui.hudPressureCard.classList.toggle('is-warning', (res.isLowPressure && !res.isPressureCritical) || (res.isHighPressure && !res.isOverpressureCritical));
            this.ui.hudPressureCard.classList.toggle('is-high', res.isHighPressure && !res.isOverpressureCritical);
            this.ui.hudPressureCard.classList.toggle('is-critical', res.isPressureCritical || res.isOverpressureCritical);
          }

          // Energy / battery resource + strict cap & safe recharge readout
          if (this.ui.hudEnergy) {
            const capTag = `${Math.round(res.energy)}/${res.maxEnergy}`;
            if (res.isEnergyDepleted) {
              this.ui.hudEnergy.textContent = res.requireSafeRechargeZone ? '0 • SAFE PAD!' : 'DEPLETED!';
              this.ui.hudEnergy.className = 'telemetry-value dir-wrong';
            } else if (res.activeRechargeZone) {
              this.ui.hudEnergy.textContent = `${capTag} ⚡+`;
              this.ui.hudEnergy.className = 'telemetry-value status-ready';
            } else {
              this.ui.hudEnergy.textContent = res.requireSafeRechargeZone ? `${capTag}` : `${ePct}%`;
              this.ui.hudEnergy.className = `telemetry-value ${res.isLowEnergy ? 'dir-low' : ''}`;
            }
          }
          if (this.ui.hudEnergyBar) {
            this.ui.hudEnergyBar.style.width = `${ePct}%`;
          }
          if (this.ui.hudEnergyCard) {
            this.ui.hudEnergyCard.classList.toggle('is-warning', res.isLowEnergy && !res.isEnergyDepleted);
            this.ui.hudEnergyCard.classList.toggle('is-critical', res.isEnergyDepleted);
          }
        }

        if (this.ui.hudPumpLanes) {
          const pumpEntries = this.scene.pumps.map((p, idx) => {
            let cls = '';
            let statusText = 'IDLE';
            if (p.isInterrupted) {
              cls = 'is-locked';
              statusText = 'STEAM LOCK';
            } else if (p.isWrongRoute) {
              cls = 'is-locked';
              statusText = 'ROUTE LOCKED';
            } else if (p.isWrongDirection) {
              cls = 'is-locked';
              statusText = 'WRONG DIR';
            } else if (p.canTransferWater) {
              cls = 'is-transfer';
              statusText = `${Math.round(p.rpm)} RPM LIFT`;
            } else if (!p.isPositionAligned) {
              cls = 'is-warn';
              statusText = 'ADJUST';
            } else if (p.direction !== 'IDLE') {
              cls = 'is-warn';
              statusText = `${Math.round(p.rpm)} RPM`;
            } else {
              statusText = 'READY';
            }
            if (p.isSelected) {
              cls = `${cls} is-selected`.trim();
            }
            const shortPumpName = p.label.replace(' Screw', '');
            return {
              index: idx,
              cls,
              text: `#${idx + 1} ${shortPumpName} [${p.requiredDirection}] • ${statusText}`
            };
          });
          const pumpKey = pumpEntries.map((e) => `${e.index}:${e.cls}:${e.text}`).join('|');
          if (pumpKey !== this._lastPumpLanesKey) {
            this._lastPumpLanesKey = pumpKey;
            this.ui.hudPumpLanes.innerHTML = '';
            for (let i = 0; i < pumpEntries.length; i += 1) {
              const entry = pumpEntries[i];
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = `pump-lane-pill ${entry.cls}`.trim();
              btn.textContent = entry.text;
              btn.addEventListener('click', () => {
                if (this.scene && this.scene.pumps[entry.index]) {
                  this.scene._selectPump(this.scene.pumps[entry.index]);
                  this.sfx.playClick();
                }
              });
              this.ui.hudPumpLanes.appendChild(btn);
            }
          }
        }
        if (this.ui.hudVents) {
          const vStat = this.scene.getVentHazardStatus();
          if (vStat.activeCount > 0) {
            this.ui.hudVents.textContent = `Erupting (${vStat.activeCount})`;
            this.ui.hudVents.className = 'telemetry-value dir-wrong';
          } else if (vStat.warningCount > 0) {
            this.ui.hudVents.textContent = `⚠ ${vStat.minCountdown.toFixed(1)}s`;
            this.ui.hudVents.className = 'telemetry-value dir-low';
          } else {
            this.ui.hudVents.textContent = 'Safe';
            this.ui.hudVents.className = 'telemetry-value status-ready';
          }
        }

        // Fog intensity meter HUD indicator
        if (this.ui.hudFog && this.scene.fog) {
          const fog = this.scene.fog;
          const fogPct = Math.round(fog.currentDensity * 100);
          if (this.ui.hudFogBar) {
            this.ui.hudFogBar.style.width = `${fogPct}%`;
          }
          if (this.ui.hudFogCard) {
            this.ui.hudFogCard.classList.toggle('is-warning', fog.isWarning || (fog.currentDensity > 0.25 && !fog.isTargetsInvisible));
            this.ui.hudFogCard.classList.toggle('is-critical', fog.isTargetsInvisible);
          }
          if (fog.isWarning) {
            this.ui.hudFog.textContent = `Warn ${fog.timeUntilThick.toFixed(1)}s`;
            this.ui.hudFog.className = 'telemetry-value dir-low';
          } else if (fog.isTargetsInvisible) {
            this.ui.hudFog.textContent = `${fogPct}% • HIDDEN (${fog.timeUntilClear.toFixed(1)}s)`;
            this.ui.hudFog.className = 'telemetry-value dir-wrong';
          } else if (fog.currentDensity > 0.1) {
            this.ui.hudFog.textContent = `${fogPct}%`;
            this.ui.hudFog.className = `telemetry-value ${fogPct >= 55 ? 'dir-wrong' : 'dir-low'}`;
          } else {
            this.ui.hudFog.textContent = '0% Clear';
            this.ui.hudFog.className = 'telemetry-value status-ready';
          }
        }

        // Level 1 Tutorial Banner updates
        this._updateTutorialBanner();
      }
    }

    _updateTutorialBanner() {
      const banner = this.ui.tutorialBanner;
      if (!banner) return;

      const tut = this.scene ? this.scene.tutorial : null;
      if (!tut || this.mode !== 'playing' || this.scene.chamberWaterComplete) {
        banner.classList.add('hidden');
        return;
      }

      banner.classList.remove('hidden');
      if (this._lastTutorialStepRendered === tut.stepIndex) {
        return;
      }
      this._lastTutorialStepRendered = tut.stepIndex;

      if (this.ui.tutorialStepBadge) {
        this.ui.tutorialStepBadge.textContent = `TUTORIAL • STEP ${tut.stepIndex + 1} / ${tut.totalSteps}`;
      }
      if (this.ui.tutorialDots) {
        let dotsHtml = '';
        for (let i = 0; i < tut.totalSteps; i += 1) {
          const cls = i < tut.stepIndex ? 'is-done' : i === tut.stepIndex ? 'is-current' : '';
          dotsHtml += `<span class="tutorial-dot ${cls}"></span>`;
        }
        this.ui.tutorialDots.innerHTML = dotsHtml;
      }
      if (this.ui.tutorialText) {
        this.ui.tutorialText.innerHTML = tut.getCurrentStep().html;
      }
    }

    _handleResize() {
      if (!this.canvas || !this.container) return;
      try {
        const rect = this.container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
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

      const bannerW = 640;
      const bannerH = 30;
      const bannerX = (width - bannerW) * 0.5;
      const bannerY = 10;
      const engaged = this.scene ? this.scene.engagedPump : null;
      const waterDone = this.scene && this.scene.chamberWaterComplete;

      ctx.fillStyle = 'rgba(14, 9, 10, 0.78)';
      ctx.strokeStyle = waterDone
        ? 'rgba(82, 214, 129, 0.72)'
        : engaged && engaged.isMisalignedWarning
          ? 'rgba(255, 92, 92, 0.75)'
          : engaged
            ? 'rgba(56, 189, 248, 0.55)'
            : 'rgba(255, 130, 56, 0.35)';
      ctx.lineWidth = 1.25;
      this._drawRoundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = waterDone
        ? '#7eeaa4'
        : engaged && engaged.isMisalignedWarning
          ? '#ff9a9a'
          : engaged
            ? '#7dd3fc'
            : 'rgba(255, 200, 145, 0.85)';
      ctx.font = '600 11.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      const hintText = waterDone
        ? `Chamber ${levelData.id} Complete ✓  •  Select Next Chamber Below`
        : engaged
          ? `Gripping ${engaged.label}  •  W/S: Aim  •  A/D: Rotate  •  [E] Release`
          : 'WASD/Arrows: Move  •  [E] Grip Pump  •  Drag Spout to Target Point';
      ctx.fillText(hintText, width * 0.5, bannerY + 15);

      ctx.restore();
    }

    _renderPointerReticle(ctx) {
      if (!this.input || !this.input.pointer.inside) return;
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
        hudLevelName: document.getElementById('hud-level-name'),
        hudTimer: document.getElementById('hud-timer'),
        hudObjective: document.getElementById('hud-objective'),
        hudWaterDelivered: document.getElementById('hud-water-delivered'),
        hudWaterTarget: document.getElementById('hud-water-target'),
        hudWaterBar: document.getElementById('hud-water-bar'),
        hudCisternLanes: document.getElementById('hud-cistern-lanes'),
        hudPressure: document.getElementById('hud-pressure'),
        hudPressureBar: document.getElementById('hud-pressure-bar'),
        hudPressureCard: document.getElementById('hud-pressure-card'),
        hudEnergy: document.getElementById('hud-energy'),
        hudEnergyBar: document.getElementById('hud-energy-bar'),
        hudEnergyCard: document.getElementById('hud-energy-card'),
        hudPumpName: document.getElementById('hud-pump-name'),
        hudPumpDir: document.getElementById('hud-pump-dir'),
        hudPumpRpm: document.getElementById('hud-pump-rpm'),
        hudAlign: document.getElementById('hud-align'),
        hudVents: document.getElementById('hud-vents'),
        hudFog: document.getElementById('hud-fog'),
        hudFogBar: document.getElementById('hud-fog-bar'),
        hudFogCard: document.getElementById('hud-fog-card'),
        hudPumpLanes: document.getElementById('hud-pump-lanes'),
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
        tutorialBanner: document.getElementById('tutorial-banner'),
        tutorialStepBadge: document.getElementById('tutorial-step-badge'),
        tutorialDots: document.getElementById('tutorial-dots'),
        tutorialText: document.getElementById('tutorial-text'),
        levelCompleteOverlay: document.getElementById('level-complete-overlay'),
        completeCard: document.querySelector('#level-complete-overlay .complete-card'),
        completeTitle: document.getElementById('complete-title'),
        completeSubtitle: document.getElementById('complete-subtitle'),
        completeWater: document.getElementById('complete-water'),
        completeTime: document.getElementById('complete-time'),
        completeFinaleStats: document.getElementById('complete-finale-stats'),
        completeScore: document.getElementById('complete-score'),
        completeRating: document.getElementById('complete-rating'),
        btnNextLevel: document.getElementById('btn-next-level'),
        btnCompleteReplayAll: document.getElementById('btn-complete-replay-all'),
        btnCompleteRestart: document.getElementById('btn-complete-restart'),
        btnCompleteMenu: document.getElementById('btn-complete-menu'),
        levelFailedOverlay: document.getElementById('level-failed-overlay'),
        failedTitle: document.getElementById('failed-title'),
        failedSubtitle: document.getElementById('failed-subtitle'),
        btnFailedRestart: document.getElementById('btn-failed-restart'),
        btnFailedMenu: document.getElementById('btn-failed-menu'),
        pauseOverlay: document.getElementById('pause-overlay'),
        errorBanner: document.getElementById('error-banner'),
        errorMessage: document.getElementById('error-message'),
        levelSelector: document.getElementById('level-selector'),
        levelGrid: document.getElementById('level-grid'),
        menuProgressSummary: document.getElementById('menu-progress-summary'),
        loadingOverlay: document.getElementById('loading-overlay'),
        loadingBar: document.getElementById('loading-bar'),
        loadingStatus: document.getElementById('loading-status'),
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
          if (this.selectLevel(level.id)) this.sfx.playClick();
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
        card.addEventListener('click', () => this.startLevel(level.id));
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
          const bestScore = this.storage.getBestScore(levelId);
          card.classList.add('state-completed');
          card.disabled = false;
          card.setAttribute('aria-disabled', 'false');
          card.title = `Chamber ${levelId}: Completed (${bestScore ? bestScore.toLocaleString() + ' PTS' : 'Cleared'}) — Click to replay`;
          if (badge) badge.textContent = bestScore > 0 ? `✓ ${bestScore.toLocaleString()} PTS` : '✓ Completed';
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
      const totalBestScore = this.storage.getTotalHighScore();
      if (this.ui.menuProgressSummary) {
        const scoreSuffix = totalBestScore > 0 ? ` • Best Total: ${totalBestScore.toLocaleString()} PTS` : '';
        this.ui.menuProgressSummary.textContent = `${completedCount} of ${this.config.totalLevels} Chambers Completed${scoreSuffix}`;
      }
      if (this.ui.btnPlayGame) {
        const label = completedCount > 0 && completedCount < this.config.totalLevels
          ? `Continue (Chamber ${this.storage.getHighestUnlockedLevel()})`
          : 'Play Game';
        const spans = this.ui.btnPlayGame.querySelectorAll('span');
        if (spans.length >= 2) spans[1].textContent = label;
      }
      this._refreshLevelGrid();
      this._updateLevelUI();
    }

    _updateLevelUI() {
      const currentLevel = this.levels[this.currentLevelIndex];
      if (this.ui.hudLevel) this.ui.hudLevel.textContent = `${currentLevel.id} / ${this.config.totalLevels}`;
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
      if (this.ui.fpsPill) this.ui.fpsPill.classList.toggle('is-hidden', !s.showFps);
      document.body.classList.toggle('reduced-motion', s.reducedMotion);
    }

    _bindUIEvents() {
      if (this.ui.btnPlayGame) this.ui.btnPlayGame.addEventListener('click', () => this.playFromMenu());
      if (this.ui.btnLevelSelect) this.ui.btnLevelSelect.addEventListener('click', () => this.showMenuScreen('level-select'));
      if (this.ui.btnHowToPlay) this.ui.btnHowToPlay.addEventListener('click', () => this.showMenuScreen('how-to-play'));
      if (this.ui.btnSettings) this.ui.btnSettings.addEventListener('click', () => this.showMenuScreen('settings'));
      if (this.ui.btnCredits) this.ui.btnCredits.addEventListener('click', () => this.showMenuScreen('credits'));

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

      if (this.ui.btnMenu) this.ui.btnMenu.addEventListener('click', () => this.enterMenu('main-menu'));
      if (this.ui.btnPause) this.ui.btnPause.addEventListener('click', () => this.setPaused());
      if (this.ui.btnResume) this.ui.btnResume.addEventListener('click', () => this.setPaused(false));
      if (this.ui.btnPauseMenu) this.ui.btnPauseMenu.addEventListener('click', () => this.enterMenu('main-menu'));
      if (this.ui.btnReset) this.ui.btnReset.addEventListener('click', () => this.reset());
      if (this.ui.btnCompleteLevel) this.ui.btnCompleteLevel.addEventListener('click', () => this.completeCurrentLevel());
      if (this.ui.btnNextLevel) {
        this.ui.btnNextLevel.addEventListener('click', () => {
          const currentId = this.levels[this.currentLevelIndex].id;
          if (currentId < this.config.totalLevels) {
            this.startLevel(currentId + 1);
          } else {
            this.enterMenu('main-menu');
          }
        });
      }
      if (this.ui.btnCompleteReplayAll) {
        this.ui.btnCompleteReplayAll.addEventListener('click', () => this.startLevel(1));
      }
      if (this.ui.btnCompleteRestart) {
        this.ui.btnCompleteRestart.addEventListener('click', () => this.reset());
      }
      if (this.ui.btnCompleteMenu) {
        this.ui.btnCompleteMenu.addEventListener('click', () => this.enterMenu('main-menu'));
      }
      if (this.ui.btnFailedRestart) {
        this.ui.btnFailedRestart.addEventListener('click', () => this.reset());
      }
      if (this.ui.btnFailedMenu) {
        this.ui.btnFailedMenu.addEventListener('click', () => this.enterMenu('main-menu'));
      }
      if (this.ui.btnReload) this.ui.btnReload.addEventListener('click', () => window.location.reload());

      window.addEventListener('keydown', (event) => {
        const hasEndModal =
          (this.ui.levelCompleteOverlay && !this.ui.levelCompleteOverlay.classList.contains('hidden')) ||
          (this.ui.levelFailedOverlay && !this.ui.levelFailedOverlay.classList.contains('hidden'));

        if (event.code === 'Escape') {
          if (this.mode === 'menu' && this.activeMenuScreen !== 'main-menu') {
            this.showMenuScreen('main-menu');
          } else if (this.mode === 'playing' && !hasEndModal) {
            this.setPaused();
          }
          return;
        }

        if (this.mode !== 'playing') return;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.code)) {
          event.preventDefault();
        }
        if (event.code === 'Space' && !hasEndModal && (event.target === document.body || event.target === this.canvas)) {
          event.preventDefault();
          this.setPaused();
        } else if (event.code === 'KeyP' && !hasEndModal) {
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
    BasaltVent,
    VolcanicFogSystem,
    ResourceManager,
    TutorialDirector,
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
      const msg = event && typeof event.message === 'string' ? event.message : '';
      if (msg.includes('ResizeObserver loop')) {
        return;
      }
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
