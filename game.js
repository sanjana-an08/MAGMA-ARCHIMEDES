/**
 * Magma Archimedes — Core Engine Foundation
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
    emberCount: 42,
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
   * Scalable 8-level chamber manifest.
   * Each entry defines chamber metadata and physical parameters for future gameplay.
   */
  const LEVEL_MANIFEST = Object.freeze([
    {
      id: 1,
      name: 'Basalt Threshold',
      subtitle: 'Introduction to Magma Displacement',
      magmaDensity: 2.6,
      magmaBaseHeight: 0.72,
      ambientTempC: 940,
      tint: '#ff6d24'
    },
    {
      id: 2,
      name: 'Obsidian Locks',
      subtitle: 'Counterweight & Equilibrium',
      magmaDensity: 2.75,
      magmaBaseHeight: 0.70,
      ambientTempC: 985,
      tint: '#ff7a29'
    },
    {
      id: 3,
      name: 'Pumice Caldera',
      subtitle: 'Low-Density Buoyancy Channels',
      magmaDensity: 2.5,
      magmaBaseHeight: 0.68,
      ambientTempC: 1020,
      tint: '#ff8a33'
    },
    {
      id: 4,
      name: 'Sulfur Sluice',
      subtitle: 'Thermal Uplift & Pressure Gates',
      magmaDensity: 2.9,
      magmaBaseHeight: 0.69,
      ambientTempC: 1080,
      tint: '#ff9d2e'
    },
    {
      id: 5,
      name: 'Andesite Vault',
      subtitle: 'Submerged Lever Mechanics',
      magmaDensity: 3.05,
      magmaBaseHeight: 0.67,
      ambientTempC: 1125,
      tint: '#ff5722'
    },
    {
      id: 6,
      name: 'Pyroclast Conduit',
      subtitle: 'Multi-Chamber Fluid Transfer',
      magmaDensity: 3.15,
      magmaBaseHeight: 0.66,
      ambientTempC: 1170,
      tint: '#f4511e'
    },
    {
      id: 7,
      name: 'Tectonic Crucible',
      subtitle: 'High-Viscosity Mantle Currents',
      magmaDensity: 3.3,
      magmaBaseHeight: 0.65,
      ambientTempC: 1210,
      tint: '#ff3d1f'
    },
    {
      id: 8,
      name: 'Archimedes Core',
      subtitle: 'Grand Mantle Equilibrium',
      magmaDensity: 3.5,
      magmaBaseHeight: 0.64,
      ambientTempC: 1265,
      tint: '#ffb300'
    }
  ]);

  /**
   * Lightweight asset registry & loader for future level sprites and audio.
   */
  class AssetManager {
    constructor() {
      this.images = new Map();
      this.failedAssets = [];
    }

    /**
     * Preloads an image asset safely without crashing the engine if missing.
     * @param {string} key
     * @param {string} src
     * @returns {Promise<HTMLImageElement|null>}
     */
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
   * Tracks keyboard and normalized pointer input within logical canvas coordinates.
   */
  class InputManager {
    constructor(canvas, logicalWidth, logicalHeight) {
      this.canvas = canvas;
      this.logicalWidth = logicalWidth;
      this.logicalHeight = logicalHeight;
      this.keys = new Set();
      this.pointer = {
        x: logicalWidth * 0.5,
        y: logicalHeight * 0.5,
        inside: false,
        pressed: false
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

    _handleKeyDown(event) {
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
   * Renders the ambient volcanic chamber, basalt walls, magma pool, and rising embers.
   */
  class VolcanicEnvironment {
    constructor(width, height, emberCount) {
      this.width = width;
      this.height = height;
      this.embers = [];
      this._initEmbers(emberCount);
    }

    _initEmbers(count) {
      this.embers = [];
      for (let i = 0; i < count; i += 1) {
        this.embers.push(this._createEmber(true));
      }
    }

    _createEmber(randomY) {
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : this.height * (0.68 + Math.random() * 0.25),
        radius: 1.2 + Math.random() * 2.6,
        speedY: 18 + Math.random() * 38,
        driftPhase: Math.random() * Math.PI * 2,
        driftAmplitude: 8 + Math.random() * 18,
        alpha: 0.25 + Math.random() * 0.65
      };
    }

    update(dt, elapsedTime) {
      for (let i = 0; i < this.embers.length; i += 1) {
        const ember = this.embers[i];
        ember.y -= ember.speedY * dt;
        ember.x += Math.sin(elapsedTime * 1.4 + ember.driftPhase) * ember.driftAmplitude * dt;

        if (ember.y < -10) {
          this.embers[i] = this._createEmber(false);
        }
      }
    }

    render(ctx, elapsedTime, levelData) {
      const { width, height } = this;
      const palette = GAME_CONFIG.palette;

      // 1. Deep volcanic cavern gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, palette.skyTop);
      bgGrad.addColorStop(0.55, '#190d0e');
      bgGrad.addColorStop(1, palette.skyBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Ambient magma underglow
      const magmaY = height * levelData.magmaBaseHeight;
      const glowGrad = ctx.createRadialGradient(
        width * 0.5,
        magmaY + 40,
        40,
        width * 0.5,
        magmaY,
        width * 0.65
      );
      glowGrad.addColorStop(0, 'rgba(255, 110, 32, 0.28)');
      glowGrad.addColorStop(0.55, 'rgba(201, 42, 42, 0.12)');
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // 3. Subtle Archimedes calibration grid
      this._renderCalibrationGrid(ctx, width, height, palette.gridLine);

      // 4. Layered basalt cavern walls & ceiling arches
      this._renderCavernSilhouettes(ctx, width, height, palette);

      // 5. Rising volcanic embers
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

      // 6. Animated molten magma reservoir
      this._renderMagmaReservoir(ctx, width, height, magmaY, elapsedTime, levelData);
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

      // Depth gauge markings along right edge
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

      // Left basalt pillar
      ctx.fillStyle = palette.basaltDark;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(155, 0);
      ctx.lineTo(115, 165);
      ctx.lineTo(132, 340);
      ctx.lineTo(88, 520);
      ctx.lineTo(118, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Right basalt pillar
      ctx.beginPath();
      ctx.moveTo(width, 0);
      ctx.lineTo(width - 155, 0);
      ctx.lineTo(width - 110, 190);
      ctx.lineTo(width - 138, 370);
      ctx.lineTo(width - 92, 540);
      ctx.lineTo(width - 122, height);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Subtle rim highlight on rock edges
      ctx.strokeStyle = palette.basaltEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(155, 0);
      ctx.lineTo(115, 165);
      ctx.lineTo(132, 340);
      ctx.lineTo(88, 520);
      ctx.lineTo(118, height);
      ctx.moveTo(width - 155, 0);
      ctx.lineTo(width - 110, 190);
      ctx.lineTo(width - 138, 370);
      ctx.lineTo(width - 92, 540);
      ctx.lineTo(width - 122, height);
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

      // Back convection layer
      buildWavePath(1.4, 7, -6);
      ctx.fillStyle = 'rgba(180, 42, 20, 0.65)';
      ctx.fill();

      // Main molten body
      buildWavePath(0, 9, 0);
      const magmaGrad = ctx.createLinearGradient(0, baseLineY - 12, 0, height);
      magmaGrad.addColorStop(0, levelData.tint || GAME_CONFIG.palette.magmaSurface);
      magmaGrad.addColorStop(0.22, GAME_CONFIG.palette.magmaGlow);
      magmaGrad.addColorStop(0.75, GAME_CONFIG.palette.magmaDeep);
      magmaGrad.addColorStop(1, '#3b0907');
      ctx.fillStyle = magmaGrad;
      ctx.fill();

      // Glowing crust line along wave crest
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
   * Main Game class managing initialization, update, render, and the requestAnimationFrame loop.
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
      this.environment = null;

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
      this._boundLoop = this._gameLoop.bind(this);
      this._boundResize = this._handleResize.bind(this);
      this._resizeObserver = null;
    }

    /**
     * Initializes DOM references, rendering context, input listeners, and level state.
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
        this._buildLevelSelector();
        this._bindUIEvents();

        this.input = new InputManager(
          this.canvas,
          this.config.logicalWidth,
          this.config.logicalHeight
        );
        this.input.attach();

        this.environment = new VolcanicEnvironment(
          this.config.logicalWidth,
          this.config.logicalHeight,
          this.config.emberCount
        );

        // Register optional local emblem asset without blocking startup
        this.assets.loadImage('emblem', 'assets/images/volcano-emblem.svg');

        this._handleResize();
        window.addEventListener('resize', this._boundResize);
        if (typeof ResizeObserver === 'function' && this.container) {
          this._resizeObserver = new ResizeObserver(this._boundResize);
          this._resizeObserver.observe(this.container);
        }

        this.selectLevel(1);
        this.isInitialized = true;
        this._setStatus('Active', 'status-ready');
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
     * Switches between the 8 chamber foundations.
     * @param {number} levelNumber 1-based level index (1..8)
     */
    selectLevel(levelNumber) {
      const index = levelNumber - 1;
      if (index < 0 || index >= this.levels.length) {
        console.warn(`[Game] Ignored out-of-range level selection: ${levelNumber}`);
        return;
      }
      this.currentLevelIndex = index;
      this._updateLevelUI();
    }

    /**
     * Resets the current chamber's simulation state.
     */
    reset() {
      if (this.hasFatalError) {
        return;
      }
      this.elapsedTime = 0;
      if (this.environment) {
        this.environment = new VolcanicEnvironment(
          this.config.logicalWidth,
          this.config.logicalHeight,
          this.config.emberCount
        );
      }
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

      this._setStatus(
        this.isPaused ? 'Paused' : 'Active',
        this.isPaused ? 'status-paused' : 'status-ready'
      );
    }

    /**
     * Core frame update method.
     * @param {number} deltaTime Seconds elapsed since previous frame.
     */
    update(deltaTime) {
      if (this.isPaused || this.hasFatalError) {
        return;
      }

      this.elapsedTime += deltaTime;
      if (this.environment) {
        this.environment.update(deltaTime, this.elapsedTime);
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
      // Scale logical 1280x720 coordinate space cleanly to the physical backing store
      const scaleX = this.canvas.width / logicalWidth;
      const scaleY = this.canvas.height / logicalHeight;
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

      if (this.environment) {
        this.environment.render(ctx, this.elapsedTime, levelData);
      }

      this._renderFoundationOverlay(ctx, logicalWidth, logicalHeight, levelData);
      this._renderPointerReticle(ctx);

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

    _renderFoundationOverlay(ctx, width, height, levelData) {
      ctx.save();

      // Center chamber plaque showing scalable 8-level architecture status
      const cardW = 540;
      const cardH = 164;
      const cardX = (width - cardW) * 0.5;
      const cardY = height * 0.24;

      ctx.fillStyle = 'rgba(14, 9, 10, 0.78)';
      ctx.strokeStyle = 'rgba(255, 130, 56, 0.45)';
      ctx.lineWidth = 1.5;
      this._drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = GAME_CONFIG.palette.accentGold;
      ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(
        `CHAMBER ${levelData.id} OF ${this.config.totalLevels}  •  FOUNDATION READY`,
        width * 0.5,
        cardY + 36
      );

      ctx.fillStyle = GAME_CONFIG.palette.textPrimary;
      ctx.font = '700 30px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(levelData.name, width * 0.5, cardY + 78);

      ctx.fillStyle = GAME_CONFIG.palette.textSecondary;
      ctx.font = '500 16px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(levelData.subtitle, width * 0.5, cardY + 108);

      ctx.fillStyle = 'rgba(255, 200, 145, 0.75)';
      ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(
        `Magma Density: ${levelData.magmaDensity.toFixed(2)} g/cm³   |   Temp: ${levelData.ambientTempC} °C`,
        width * 0.5,
        cardY + 138
      );

      ctx.restore();
    }

    _renderPointerReticle(ctx) {
      if (!this.input || !this.input.pointer.inside) {
        return;
      }
      const { x, y, pressed } = this.input.pointer;
      ctx.save();
      ctx.strokeStyle = pressed ? GAME_CONFIG.palette.magmaCore : 'rgba(255, 190, 120, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, pressed ? 10 : 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = GAME_CONFIG.palette.magmaSurface;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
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
        btnPause: document.getElementById('btn-pause'),
        btnResume: document.getElementById('btn-resume'),
        btnReset: document.getElementById('btn-reset'),
        btnReload: document.getElementById('btn-reload'),
        pauseOverlay: document.getElementById('pause-overlay'),
        errorBanner: document.getElementById('error-banner'),
        errorMessage: document.getElementById('error-message'),
        levelSelector: document.getElementById('level-selector')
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
        button.title = `Chamber ${level.id}: ${level.name}`;
        button.dataset.levelId = String(level.id);
        button.addEventListener('click', () => this.selectLevel(level.id));
        this.ui.levelSelector.appendChild(button);
      });
    }

    _updateLevelUI() {
      const currentLevel = this.levels[this.currentLevelIndex];
      if (this.ui.hudLevel) {
        this.ui.hudLevel.textContent = `${currentLevel.id} / ${this.config.totalLevels}`;
      }
      if (this.ui.levelSelector) {
        const buttons = this.ui.levelSelector.querySelectorAll('.level-btn');
        buttons.forEach((btn) => {
          const isActive = Number(btn.dataset.levelId) === currentLevel.id;
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-current', isActive ? 'true' : 'false');
        });
      }
    }

    _bindUIEvents() {
      if (this.ui.btnPause) {
        this.ui.btnPause.addEventListener('click', () => this.setPaused());
      }
      if (this.ui.btnResume) {
        this.ui.btnResume.addEventListener('click', () => this.setPaused(false));
      }
      if (this.ui.btnReset) {
        this.ui.btnReset.addEventListener('click', () => this.reset());
      }
      if (this.ui.btnReload) {
        this.ui.btnReload.addEventListener('click', () => window.location.reload());
      }

      window.addEventListener('keydown', (event) => {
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
