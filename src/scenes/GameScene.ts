import Phaser from 'phaser';
import { SoundManager } from '../audio';
import { generateProblem, getDifficultyLevel } from '../math/equations';
import {
  registerAutoSave,
  setTouchGamepad,
  storageGet,
  storageSet,
} from '../platform';
import type {
  Direction,
  GameStateSnapshot,
  GridPos,
  HazardEntity,
  MathProblem,
  ScreenState,
  TokenEntity,
} from '../types';

const GRID_COLS = 19; // x from -9 to +9
const GRID_ROWS = 13; // y from +6 to -6
const ORIGIN_COL = 9;
const ORIGIN_ROW = 6;
const MAX_LIVES = 3;
const MIN_SNAKE_LEN = 2;

const DIR_DELTAS: Record<Direction, { dc: number; dr: number; angle: number }> = {
  right: { dc: 1, dr: 0, angle: 0 },
  down: { dc: 0, dr: 1, angle: Math.PI / 2 },
  left: { dc: -1, dr: 0, angle: Math.PI },
  up: { dc: 0, dr: -1, angle: -Math.PI / 2 },
};

const OPPOSITE_DIR: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

interface BoardLayout {
  width: number;
  height: number;
  hudHeight: number;
  cellSize: number;
  boardX: number;
  boardY: number;
  boardW: number;
  boardH: number;
}

export class GameScene extends Phaser.Scene {
  private soundMgr!: SoundManager;
  private layout!: BoardLayout;

  // Game state
  private screen: ScreenState = 'title';
  private paused = false;
  private score = 0;
  private highScore = 0;
  private lives = MAX_LIVES;
  private streak = 0;
  private bestStreak = 0;
  private equationsSolved = 0;
  private level: 1 | 2 | 3 = 1;
  private gameOverReason = '';
  private currentProblem!: MathProblem;

  // Snake state
  private snake: GridPos[] = [];
  private prevSnake: GridPos[] = [];
  private direction: Direction = 'right';
  private dirQueue: Direction[] = [];
  private pendingGrowth = 0;
  private stepAccum = 0;
  private hurtFlashTimer = 0;
  private invulnTimer = 0;

  // Demo snake for live title background
  private demoPath: GridPos[] = [];
  private demoStepAccum = 0;

  // Entities
  private snakeHeadSprite?: Phaser.GameObjects.Image;
  private snakeBodySprites: Phaser.GameObjects.Image[] = [];
  private tokens: TokenEntity[] = [];
  private hazards: HazardEntity[] = [];
  private nextEntityId = 1;

  // Background & coordinate plane layers
  private roomBg?: Phaser.GameObjects.Image;
  private frameGfx?: Phaser.GameObjects.Graphics;
  private chalkboardTile?: Phaser.GameObjects.TileSprite;
  private axisGfx?: Phaser.GameObjects.Graphics;
  private axisLabels: Phaser.GameObjects.Text[] = [];

  // HUD objects
  private hudContainer?: Phaser.GameObjects.Container;
  private hudBgGfx?: Phaser.GameObjects.Graphics;
  private scoreText?: Phaser.GameObjects.Text;
  private bestText?: Phaser.GameObjects.Text;
  private streakBadge?: Phaser.GameObjects.Text;
  private solBadgeText?: Phaser.GameObjects.Text;
  private equationText?: Phaser.GameObjects.Text;
  private heartIcons: Phaser.GameObjects.Image[] = [];
  private muteBtnContainer?: Phaser.GameObjects.Container;
  private muteBtnBg?: Phaser.GameObjects.Graphics;
  private muteBtnText?: Phaser.GameObjects.Text;

  // Toast feedback
  private toastContainer?: Phaser.GameObjects.Container;
  private toastBg?: Phaser.GameObjects.Graphics;
  private toastText?: Phaser.GameObjects.Text;
  private toastTimer = 0;

  // Overlays
  private titleOverlay?: Phaser.GameObjects.Container;
  private gameOverOverlay?: Phaser.GameObjects.Container;

  // Input & swipe
  private swipeStart: { x: number; y: number } | null = null;
  private lastGamepadDir: Direction | null = null;
  private unsubscribeAutoSave?: () => void;

  // Particles
  private activePopups: Array<{
    obj: Phaser.GameObjects.GameObject & {
      x: number;
      y: number;
      alpha: number;
      scale: number;
      rotation?: number;
    };
    vx: number;
    vy: number;
    vr: number;
    life: number;
    maxLife: number;
    gravity: number;
  }> = [];

  constructor() {
    super({ key: 'GameScene' });
  }

  public preload(): void {
    this.load.image('classroom_bg', 'assets/backgrounds/classroom_bg.png');
    this.load.image('chalkboard_tile', 'assets/backgrounds/chalkboard_tile.png');
    this.load.image('snake_head', 'assets/sprites/snake_head.png');
    this.load.image('snake_body', 'assets/sprites/snake_body.png');
    this.load.image('token_positive', 'assets/sprites/token_positive.png');
    this.load.image('token_negative', 'assets/sprites/token_negative.png');
    this.load.image('token_zero', 'assets/sprites/token_zero.png');
    this.load.image('hazard_minus', 'assets/sprites/hazard_minus.png');
    this.load.image('heart_icon', 'assets/sprites/heart_icon.png');
    this.load.image('star_particle', 'assets/sprites/star_particle.png');

    this.load.audio('bgm_classroom', 'assets/audio/bgm_classroom.mp3');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
    this.load.audio('sfx_wrong', 'assets/audio/sfx_wrong.wav');
    this.load.audio('sfx_hazard', 'assets/audio/sfx_hazard.wav');
    this.load.audio('sfx_gameover', 'assets/audio/sfx_gameover.wav');
    this.load.audio('sfx_turn', 'assets/audio/sfx_turn.wav');
  }

  public create(): void {
    // Reset per-run flags cleanly on scene create/restart
    this.screen = 'title';
    this.paused = false;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.streak = 0;
    this.bestStreak = 0;
    this.equationsSolved = 0;
    this.level = 1;
    this.gameOverReason = '';
    this.dirQueue = [];
    this.pendingGrowth = 0;
    this.stepAccum = 0;
    this.hurtFlashTimer = 0;
    this.invulnTimer = 0;
    this.toastTimer = 0;
    this.tokens = [];
    this.hazards = [];
    this.snakeHeadSprite = undefined;
    this.snakeBodySprites = [];
    this.activePopups = [];
    this.axisLabels = [];
    this.heartIcons = [];
    this.titleOverlay = undefined;
    this.gameOverOverlay = undefined;

    this.soundMgr = new SoundManager(this);
    this.currentProblem = generateProblem(0);

    // Compute initial responsive layout
    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    // Build visual layers
    this.createBoardLayers();
    this.createHud();
    this.createToast();
    this.initDemoSnake();
    this.createTitleOverlay();

    // Setup inputs
    this.bindInputs();

    // Responsive resize handler
    this.scale.on('resize', this.onResize, this);

    // Hydrate persisted high score & mute preference without blocking startup
    void this.hydrateStorage();

    this.unsubscribeAutoSave = registerAutoSave(() => ({
      high_score: Math.max(this.highScore, this.score),
      muted: this.soundMgr.isMuted(),
    }));

    // Register window.game handle for deterministic testing & tooling
    this.registerWindowHandle();

    // Clean teardown on scene shutdown
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
      this.unsubscribeAutoSave?.();
      setTouchGamepad(false);
      this.soundMgr.destroy();
    });
  }

  private async hydrateStorage(): Promise<void> {
    const savedHigh = await storageGet<number>('high_score', 0);
    if (Number.isFinite(savedHigh) && savedHigh > this.highScore) {
      this.highScore = savedHigh;
      this.refreshHud();
    }
    const savedMuted = await storageGet<boolean>('muted', false);
    if (typeof savedMuted === 'boolean') {
      this.soundMgr.setMuted(savedMuted);
      this.refreshMuteButton();
    }
  }

  private computeLayout(width: number, height: number): BoardLayout {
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

  private cellToWorld(col: number, row: number): { x: number; y: number } {
    return {
      x: this.layout.boardX + (col + 0.5) * this.layout.cellSize,
      y: this.layout.boardY + (row + 0.5) * this.layout.cellSize,
    };
  }

  // -------------------------------------------------------------------------
  // Board & 4-Quadrant Coordinate Plane (SOL 6.MG.3)
  // -------------------------------------------------------------------------

  private createBoardLayers(): void {
    const { width, height, boardX, boardY, boardW, boardH } = this.layout;

    this.roomBg = this.add
      .image(width / 2, height / 2, 'classroom_bg')
      .setDepth(0)
      .setAlpha(0.32);
    this.fitCoverImage(this.roomBg, width, height);

    this.frameGfx = this.add.graphics().setDepth(1);
    this.chalkboardTile = this.add
      .tileSprite(boardX, boardY, boardW, boardH, 'chalkboard_tile')
      .setOrigin(0, 0)
      .setDepth(2);

    this.axisGfx = this.add.graphics().setDepth(3);
    this.redrawBoardFrameAndAxes();
  }

  private fitCoverImage(
    img: Phaser.GameObjects.Image,
    targetW: number,
    targetH: number
  ): void {
    const scale = Math.max(targetW / img.width, targetH / img.height);
    img.setPosition(targetW / 2, targetH / 2).setScale(scale);
  }

  private redrawBoardFrameAndAxes(): void {
    const { boardX, boardY, boardW, boardH, cellSize } = this.layout;

    // Destroy old axis labels
    for (const lbl of this.axisLabels) lbl.destroy();
    this.axisLabels = [];

    if (this.chalkboardTile) {
      this.chalkboardTile
        .setPosition(boardX, boardY)
        .setSize(boardW, boardH)
        .setTileScale(cellSize / 128, cellSize / 128);
    }

    // Wooden chalkboard frame + chalk tray
    if (this.frameGfx) {
      this.frameGfx.clear();
      const border = Math.max(8, Math.round(cellSize * 0.28));
      // Outer drop shadow
      this.frameGfx.fillStyle(0x0b1a13, 0.55);
      this.frameGfx.fillRoundedRect(
        boardX - border + 4,
        boardY - border + 5,
        boardW + border * 2,
        boardH + border * 2,
        14
      );
      // Warm honey-oak wood frame
      this.frameGfx.fillStyle(0x8d572a, 1);
      this.frameGfx.fillRoundedRect(
        boardX - border,
        boardY - border,
        boardW + border * 2,
        boardH + border * 2,
        12
      );
      // Inner bevel highlight
      this.frameGfx.lineStyle(2, 0xc98a4b, 0.85);
      this.frameGfx.strokeRoundedRect(
        boardX - border + 2,
        boardY - border + 2,
        boardW + border * 2 - 4,
        boardH + border * 2 - 4,
        10
      );
      // Dark inner rim
      this.frameGfx.lineStyle(2, 0x3b2210, 0.9);
      this.frameGfx.strokeRect(boardX - 1, boardY - 1, boardW + 2, boardH + 2);
    }

    // Coordinate Plane Grid, Axes, Origin & Quadrants I–IV (SOL 6.MG.3)
    if (this.axisGfx) {
      this.axisGfx.clear();

      // Subtle chalk cell grid lines
      this.axisGfx.lineStyle(1, 0xffffff, 0.08);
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

      // Main X and Y axes passing through center of origin cell (ORIGIN_COL, ORIGIN_ROW)
      const originPos = this.cellToWorld(ORIGIN_COL, ORIGIN_ROW);
      this.axisGfx.lineStyle(2, 0xf2f7e8, 0.42);
      // X-axis
      this.axisGfx.beginPath();
      this.axisGfx.moveTo(boardX + 6, originPos.y);
      this.axisGfx.lineTo(boardX + boardW - 6, originPos.y);
      this.axisGfx.strokePath();
      // Y-axis
      this.axisGfx.beginPath();
      this.axisGfx.moveTo(originPos.x, boardY + 6);
      this.axisGfx.lineTo(originPos.x, boardY + boardH - 6);
      this.axisGfx.strokePath();

      // Axis arrowheads
      const arrow = Math.max(5, Math.round(cellSize * 0.16));
      this.axisGfx.fillStyle(0xf2f7e8, 0.55);
      // +X arrow
      this.axisGfx.fillTriangle(
        boardX + boardW - 3,
        originPos.y,
        boardX + boardW - 3 - arrow,
        originPos.y - arrow * 0.65,
        boardX + boardW - 3 - arrow,
        originPos.y + arrow * 0.65
      );
      // -X arrow
      this.axisGfx.fillTriangle(
        boardX + 3,
        originPos.y,
        boardX + 3 + arrow,
        originPos.y - arrow * 0.65,
        boardX + 3 + arrow,
        originPos.y + arrow * 0.65
      );
      // +Y arrow
      this.axisGfx.fillTriangle(
        originPos.x,
        boardY + 3,
        originPos.x - arrow * 0.65,
        boardY + 3 + arrow,
        originPos.x + arrow * 0.65,
        boardY + 3 + arrow
      );
      // -Y arrow
      this.axisGfx.fillTriangle(
        originPos.x,
        boardY + boardH - 3,
        originPos.x - arrow * 0.65,
        boardY + boardH - 3 - arrow,
        originPos.x + arrow * 0.65,
        boardY + boardH - 3 - arrow
      );

      // Origin dot
      this.axisGfx.fillStyle(0xffe066, 0.65);
      this.axisGfx.fillCircle(originPos.x, originPos.y, Math.max(3, cellSize * 0.1));

      // Subtle quadrant watermarks I, II, III, IV
      const quadFontSize = Math.max(18, Math.round(cellSize * 0.85));
      const quadStyle: Phaser.Types.GameObjects.Text.TextStyle = {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${quadFontSize}px`,
        color: '#e8f5e9',
      };
      const quadDefs: Array<{ label: string; col: number; row: number }> = [
        { label: 'I', col: ORIGIN_COL + 5, row: ORIGIN_ROW - 3.5 },
        { label: 'II', col: ORIGIN_COL - 5, row: ORIGIN_ROW - 3.5 },
        { label: 'III', col: ORIGIN_COL - 5, row: ORIGIN_ROW + 3.5 },
        { label: 'IV', col: ORIGIN_COL + 5, row: ORIGIN_ROW + 3.5 },
      ];
      for (const q of quadDefs) {
        const pos = this.cellToWorld(q.col, q.row);
        const t = this.add
          .text(pos.x, pos.y, q.label, quadStyle)
          .setOrigin(0.5)
          .setAlpha(0.14)
          .setDepth(3);
        this.axisLabels.push(t);
      }

      // Subtle axis labels (x, y, and tick numbers every 2 units)
      const tickSize = Math.max(10, Math.round(cellSize * 0.27));
      const tickStyle: Phaser.Types.GameObjects.Text.TextStyle = {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: `${tickSize}px`,
        color: '#e3f2e6',
      };

      const xLbl = this.add
        .text(boardX + boardW - 10, originPos.y - tickSize * 0.9, 'x', {
          ...tickStyle,
          fontStyle: 'bold',
        })
        .setOrigin(1, 0.5)
        .setAlpha(0.62)
        .setDepth(3);
      const yLbl = this.add
        .text(originPos.x + tickSize * 0.8, boardY + 10, 'y', {
          ...tickStyle,
          fontStyle: 'bold',
        })
        .setOrigin(0, 0)
        .setAlpha(0.62)
        .setDepth(3);
      this.axisLabels.push(xLbl, yLbl);

      if (cellSize >= 24) {
        for (let dx = -8; dx <= 8; dx += 2) {
          if (dx === 0) continue;
          const p = this.cellToWorld(ORIGIN_COL + dx, ORIGIN_ROW);
          const t = this.add
            .text(p.x, p.y + cellSize * 0.34, String(dx), tickStyle)
            .setOrigin(0.5, 0)
            .setAlpha(0.36)
            .setDepth(3);
          this.axisLabels.push(t);
        }
        for (let dy = -4; dy <= 4; dy += 2) {
          if (dy === 0) continue;
          const p = this.cellToWorld(ORIGIN_COL, ORIGIN_ROW - dy);
          const t = this.add
            .text(p.x + cellSize * 0.32, p.y, String(dy), tickStyle)
            .setOrigin(0, 0.5)
            .setAlpha(0.36)
            .setDepth(3);
          this.axisLabels.push(t);
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // Top Chalkboard HUD (non-overlapping 3-track layout)
  // -------------------------------------------------------------------------

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.hudBgGfx = this.add.graphics();
    this.hudContainer.add(this.hudBgGfx);

    this.scoreText = this.add.text(0, 0, 'SCORE 0', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '24px',
      color: '#ffe066',
      stroke: '#10241b',
      strokeThickness: 4,
    });

    this.bestText = this.add.text(0, 0, 'BEST 0', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#c8e6d0',
    });

    this.streakBadge = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#ffae42',
        stroke: '#10241b',
        strokeThickness: 3,
      })
      .setVisible(false);

    this.solBadgeText = this.add
      .text(0, 0, 'VA SOL 6.CE.2', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#a8e6cf',
        backgroundColor: '#163829',
        padding: { x: 8, y: 2 },
      })
      .setOrigin(0.5, 0.5);

    this.equationText = this.add
      .text(0, 0, '-4 + 7 = ?', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '34px',
        color: '#ffffff',
        stroke: '#0d2218',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5);

    this.hudContainer.add([
      this.scoreText,
      this.bestText,
      this.streakBadge,
      this.solBadgeText,
      this.equationText,
    ]);

    this.heartIcons = [];
    for (let i = 0; i < MAX_LIVES; i++) {
      const h = this.add.image(0, 0, 'heart_icon').setOrigin(0.5);
      this.heartIcons.push(h);
      this.hudContainer.add(h);
    }

    // Tactile Mute Button
    this.muteBtnContainer = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '14px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
    this.muteBtnContainer.setInteractive(
      new Phaser.Geom.Rectangle(-38, -18, 76, 36),
      Phaser.Geom.Rectangle.Contains
    );
    this.muteBtnContainer.input!.cursor = 'pointer';
    this.muteBtnContainer.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.soundMgr.unlockAndStartBgm();
      const nowMuted = this.soundMgr.toggleMute();
      void storageSet('muted', nowMuted);
      if (!nowMuted) this.soundMgr.playSfx('sfx_click', 0.45);
      this.refreshMuteButton();
    });
    this.hudContainer.add(this.muteBtnContainer);

    this.hudContainer.setScrollFactor(0, 0, true);
    this.layoutHud();
    this.refreshHud();
    this.refreshMuteButton();
  }

  private layoutHud(): void {
    const { width, hudHeight } = this.layout;
    const compact = width < 760;
    const safeX = compact ? 12 : 20;

    if (this.hudBgGfx) {
      this.hudBgGfx.clear();
      // Chalkboard top bar
      this.hudBgGfx.fillStyle(0x163829, 0.96);
      this.hudBgGfx.fillRect(0, 0, width, hudHeight);
      // Warm wooden trim underline
      this.hudBgGfx.fillStyle(0x8d572a, 1);
      this.hudBgGfx.fillRect(0, hudHeight - 5, width, 5);
      this.hudBgGfx.fillStyle(0xc98a4b, 0.9);
      this.hudBgGfx.fillRect(0, hudHeight - 5, width, 2);

      // Center equation chalk frame
      const eqBoxW = Math.min(compact ? width * 0.48 : 520, width * 0.52);
      const eqBoxH = hudHeight - 16;
      const eqBoxX = (width - eqBoxW) / 2;
      const eqBoxY = 6;
      this.hudBgGfx.fillStyle(0x1f4b37, 1);
      this.hudBgGfx.fillRoundedRect(eqBoxX, eqBoxY, eqBoxW, eqBoxH, 10);
      this.hudBgGfx.lineStyle(2, 0x8fd3a8, 0.5);
      this.hudBgGfx.strokeRoundedRect(eqBoxX, eqBoxY, eqBoxW, eqBoxH, 10);
    }

    // Left track: Score, Best, Streak
    const scoreFont = compact ? 18 : 24;
    const subFont = compact ? 12 : 14;
    this.scoreText
      ?.setFontSize(`${scoreFont}px`)
      .setPosition(safeX, Math.round(hudHeight * 0.14));
    this.bestText
      ?.setFontSize(`${subFont}px`)
      .setPosition(safeX, Math.round(hudHeight * 0.56));
    this.streakBadge
      ?.setFontSize(`${compact ? 12 : 15}px`)
      .setPosition(
        safeX + (compact ? 68 : 84),
        Math.round(hudHeight * 0.55)
      );

    // Center track: SOL tag + Equation (guaranteed non-overlapping on compact/mobile viewports)
    const shortHud = hudHeight < 84;
    this.solBadgeText
      ?.setFontSize(`${shortHud || compact ? 10 : 12}px`)
      .setPosition(width / 2, shortHud ? 13 : 16);
    this.equationText?.setPosition(
      width / 2,
      Math.round(hudHeight * (shortHud ? 0.62 : 0.58))
    );
    this.fitEquationText();

    // Right track: Mute button + Hearts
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
      this.heartIcons[i]
        .setPosition(hx, muteY)
        .setDisplaySize(heartSize, heartSize);
    }
  }

  private fitEquationText(): void {
    if (!this.equationText) return;
    const { width, hudHeight } = this.layout;
    const compact = width < 760;
    const shortHud = hudHeight < 84;
    const maxBoxW = Math.min(compact ? width * 0.45 : 492, width * 0.49);
    const maxEqH = shortHud ? 28 : 42;
    let size = shortHud ? 22 : compact ? 24 : 34;
    this.equationText.setFontSize(`${size}px`);
    while (
      (this.equationText.width > maxBoxW || this.equationText.height > maxEqH) &&
      size > 13
    ) {
      size -= 2;
      this.equationText.setFontSize(`${size}px`);
    }
  }

  private refreshMuteButton(): void {
    if (!this.muteBtnBg || !this.muteBtnText) return;
    const compact = this.layout.width < 760;
    const w = compact ? 62 : 76;
    const h = compact ? 30 : 34;
    const muted = this.soundMgr.isMuted();
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(muted ? 0x6b3a3a : 0x2d7a4f, 1);
    this.muteBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.muteBtnBg.lineStyle(2, muted ? 0xe08e8e : 0x9be5b8, 0.9);
    this.muteBtnBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.muteBtnText.setText(muted ? 'MUTED' : 'SOUND');
  }

  private refreshHud(): void {
    this.scoreText?.setText(`SCORE ${this.score}`);
    this.bestText?.setText(`BEST ${Math.max(this.highScore, this.score)}`);
    if (this.streak >= 2) {
      this.streakBadge?.setText(`STREAK ×${this.streak}`).setVisible(true);
    } else {
      this.streakBadge?.setVisible(false);
    }
    if (this.currentProblem) {
      this.solBadgeText?.setText(
        this.screen === 'title'
          ? 'VIRGINIA GRADE 6 MATH SOLs'
          : `VA SOL ${this.currentProblem.sol}  •  LVL ${this.level}`
      );
      this.equationText?.setText(
        this.screen === 'title' ? 'READY TO SOLVE?' : this.currentProblem.prompt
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

  private createToast(): void {
    this.toastContainer = this.add.container(0, 0).setDepth(35).setVisible(false);
    this.toastBg = this.add.graphics();
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#fff8e1',
      })
      .setOrigin(0.5);
    this.toastContainer.add([this.toastBg, this.toastText]);
    this.toastContainer.setScrollFactor(0, 0, true);
  }

  private showToast(message: string, colorHex = 0xc63f3f, duration = 2.6): void {
    if (!this.toastContainer || !this.toastBg || !this.toastText) return;
    const compact = this.layout.width < 700;
    this.toastText.setFontSize(compact ? '13px' : '16px').setText(message);
    const padX = 18;
    const padY = 8;
    const w = Math.min(this.layout.width - 28, this.toastText.width + padX * 2);
    const h = this.toastText.height + padY * 2;

    this.toastBg.clear();
    this.toastBg.fillStyle(colorHex, 0.94);
    this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.toastBg.lineStyle(2, 0xffffff, 0.75);
    this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

    this.toastContainer
      .setPosition(this.layout.width / 2, this.layout.boardY + h / 2 + 8)
      .setAlpha(1)
      .setVisible(true);
    this.toastTimer = duration;
  }

  // -------------------------------------------------------------------------
  // Title & Game Over Overlays (In-Canvas Chalkboard Aesthetic)
  // -------------------------------------------------------------------------

  private createTitleOverlay(): void {
    this.destroyTitleOverlay();
    const { width, height, hudHeight } = this.layout;
    const cx = width / 2;
    const cy = hudHeight + (height - hudHeight) / 2;
    const compact = width < 720 || height < 480;

    const cardW = Math.min(width - 32, compact ? 440 : 580);
    const cardH = Math.min(height - hudHeight - 28, compact ? 250 : 300);

    const container = this.add.container(cx, cy).setDepth(40);
    const bg = this.add.graphics();
    // Soft backdrop dim
    bg.fillStyle(0x0c1f17, 0.42);
    bg.fillRect(-cx, -cy, width, height);
    // Wooden chalkboard plaque
    bg.fillStyle(0x8d572a, 1);
    bg.fillRoundedRect(-cardW / 2 - 8, -cardH / 2 - 8, cardW + 16, cardH + 16, 18);
    bg.fillStyle(0x1b4532, 0.98);
    bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
    bg.lineStyle(2, 0x9ce3b8, 0.55);
    bg.strokeRoundedRect(-cardW / 2 + 4, -cardH / 2 + 4, cardW - 8, cardH - 8, 10);

    const titleTxt = this.add
      .text(0, -cardH * 0.28, 'INTEGER SLITHER', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '38px' : '52px',
        color: '#ffe066',
        stroke: '#0e241a',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    const solTxt = this.add
      .text(0, -cardH * 0.08, 'Grade 6 Math  •  VA SOLs 6.CE.2 • 6.NS.2 • 6.MG.3', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#a8e6cf',
      })
      .setOrigin(0.5);

    const instrTxt = this.add
      .text(
        0,
        cardH * 0.08,
        "Eat the integer that solves the equation! Avoid drifting '-' hazards.",
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '14px' : '17px',
          color: '#ffffff',
          align: 'center',
          wordWrap: { width: cardW - 44 },
        }
      )
      .setOrigin(0.5);

    const btnW = compact ? 180 : 210;
    const btnH = compact ? 48 : 56;
    const btnY = cardH * 0.3;
    const playBtn = this.createChalkButton(0, btnY, btnW, btnH, 'PLAY', 0x2ecc71, () => {
      this.startGame();
    });

    container.add([bg, titleTxt, solTxt, instrTxt, playBtn]);
    container.setScrollFactor(0, 0, true);
    this.titleOverlay = container;
  }

  private destroyTitleOverlay(): void {
    if (this.titleOverlay) {
      this.titleOverlay.destroy(true);
      this.titleOverlay = undefined;
    }
  }

  private createGameOverOverlay(): void {
    this.destroyGameOverOverlay();
    const { width, height, hudHeight } = this.layout;
    const cx = width / 2;
    const cy = hudHeight + (height - hudHeight) / 2;
    const compact = width < 720 || height < 480;

    const cardW = Math.min(width - 32, compact ? 420 : 500);
    const cardH = Math.min(height - hudHeight - 28, compact ? 270 : 320);

    const container = this.add.container(cx, cy).setDepth(45);
    const bg = this.add.graphics();
    bg.fillStyle(0x0b1a13, 0.55);
    bg.fillRect(-cx, -cy, width, height);
    bg.fillStyle(0x8d572a, 1);
    bg.fillRoundedRect(-cardW / 2 - 8, -cardH / 2 - 8, cardW + 16, cardH + 16, 18);
    bg.fillStyle(0x1b4532, 0.98);
    bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
    bg.lineStyle(2, 0xffe066, 0.65);
    bg.strokeRoundedRect(-cardW / 2 + 4, -cardH / 2 + 4, cardW - 8, cardH - 8, 10);

    const heading = this.add
      .text(0, -cardH * 0.34, 'GAME OVER', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '34px' : '44px',
        color: '#ff7675',
        stroke: '#0e241a',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const reasonTxt = this.add
      .text(0, -cardH * 0.17, this.gameOverReason, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '14px' : '16px',
        color: '#ffeaa7',
      })
      .setOrigin(0.5);

    const statsTxt = this.add
      .text(
        0,
        cardH * 0.04,
        `Final Score: ${this.score}   •   Best: ${this.highScore}\nEquations Solved: ${this.equationsSolved}   •   Best Streak: ${this.bestStreak}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '15px' : '18px',
          color: '#ffffff',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const btnW = compact ? 190 : 220;
    const btnH = compact ? 48 : 54;
    const retryBtn = this.createChalkButton(
      0,
      cardH * 0.31,
      btnW,
      btnH,
      'PLAY AGAIN',
      0x2ecc71,
      () => {
        this.startGame();
      }
    );

    container.add([bg, heading, reasonTxt, statsTxt, retryBtn]);
    container.setScrollFactor(0, 0, true);
    this.gameOverOverlay = container;
  }

  private destroyGameOverOverlay(): void {
    if (this.gameOverOverlay) {
      this.gameOverOverlay.destroy(true);
      this.gameOverOverlay = undefined;
    }
  }

  private createChalkButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const btn = this.add.container(x, y);
    const g = this.add.graphics();
    const drawBtn = (color: number, pressed = false) => {
      g.clear();
      // Drop shadow
      g.fillStyle(0x0d2218, 0.7);
      g.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 5), w, h, 14);
      // Button body
      g.fillStyle(color, 1);
      g.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 0), w, h, 14);
      g.lineStyle(3, 0xffffff, 0.9);
      g.strokeRoundedRect(-w / 2 + 1, -h / 2 + (pressed ? 3 : 1), w - 2, h - 2, 13);
    };
    drawBtn(fillColor);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        stroke: '#103b22',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    btn.add([g, txt]);
    btn.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains
    );
    btn.input!.cursor = 'pointer';
    btn.on('pointerover', () => {
      drawBtn(0x3ee082);
      btn.setScale(1.04);
    });
    btn.on('pointerout', () => {
      drawBtn(fillColor);
      btn.setScale(1.0);
    });
    btn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      drawBtn(0x27ae60, true);
      this.soundMgr.unlockAndStartBgm();
      this.soundMgr.playSfx('sfx_click', 0.55);
      onClick();
    });
    return btn;
  }

  // -------------------------------------------------------------------------
  // Live Demo Snake on Title Screen
  // -------------------------------------------------------------------------

  private initDemoSnake(): void {
    this.demoPath = [
      { col: ORIGIN_COL, row: ORIGIN_ROW },
      { col: ORIGIN_COL - 1, row: ORIGIN_ROW },
      { col: ORIGIN_COL - 2, row: ORIGIN_ROW },
      { col: ORIGIN_COL - 3, row: ORIGIN_ROW },
    ];
    this.snake = this.demoPath.map((p) => ({ ...p }));
    this.prevSnake = this.demoPath.map((p) => ({ ...p }));
    this.direction = 'right';
    this.syncSnakeSprites(1);
  }

  private stepDemoSnake(): void {
    this.prevSnake = this.snake.map((p) => ({ ...p }));
    const head = this.snake[0];
    // Orbit neatly around the center of the coordinate plane
    const minC = ORIGIN_COL - 5;
    const maxC = ORIGIN_COL + 5;
    const minR = ORIGIN_ROW - 3;
    const maxR = ORIGIN_ROW + 3;
    if (this.direction === 'right' && head.col >= maxC) this.direction = 'down';
    else if (this.direction === 'down' && head.row >= maxR) this.direction = 'left';
    else if (this.direction === 'left' && head.col <= minC) this.direction = 'up';
    else if (this.direction === 'up' && head.row <= minR) this.direction = 'right';

    const d = DIR_DELTAS[this.direction];
    const nextHead = { col: head.col + d.dc, row: head.row + d.dr };
    this.snake.unshift(nextHead);
    this.snake.pop();
  }

  // -------------------------------------------------------------------------
  // Core Gameplay Start, Entities, Spawning & Collision
  // -------------------------------------------------------------------------

  public startGame(): void {
    this.soundMgr.unlockAndStartBgm();
    this.destroyTitleOverlay();
    this.destroyGameOverOverlay();
    this.clearTokens();
    this.clearHazards();

    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.streak = 0;
    this.bestStreak = 0;
    this.equationsSolved = 0;
    this.level = 1;
    this.gameOverReason = '';
    this.dirQueue = [];
    this.pendingGrowth = 0;
    this.stepAccum = 0;
    this.hurtFlashTimer = 0;
    this.invulnTimer = 0;
    this.toastTimer = 0;
    this.toastContainer?.setVisible(false);

    // Start snake centered near origin facing right
    this.direction = 'right';
    this.snake = [
      { col: ORIGIN_COL - 2, row: ORIGIN_ROW },
      { col: ORIGIN_COL - 3, row: ORIGIN_ROW },
      { col: ORIGIN_COL - 4, row: ORIGIN_ROW },
    ];
    this.prevSnake = this.snake.map((p) => ({ ...p }));
    this.syncSnakeSprites(1);

    // Spawn initial equation + tokens + first drifting minus hazard
    this.currentProblem = generateProblem(0);
    this.spawnTokensForProblem(this.currentProblem);
    this.ensureHazardCount(1);

    this.refreshHud();
    setTouchGamepad(true);
  }

  private getStepInterval(): number {
    // Relaxed educational pacing: ~2.6 cells/sec at Level 1, gently ramping up to ~4.2 cells/sec
    const speed = Math.min(4.2, 2.6 + this.equationsSolved * 0.08);
    return 1 / speed;
  }

  private isCellOccupied(
    col: number,
    row: number,
    avoidSnakeFront = false
  ): boolean {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return true;
    for (const seg of this.snake) {
      if (seg.col === col && seg.row === row) return true;
    }
    if (avoidSnakeFront && this.snake.length > 0) {
      const head = this.snake[0];
      const d = DIR_DELTAS[this.direction];
      // Don't drop a token or hazard right in front of the snake's nose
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

  private findFreeCell(avoidSnakeFront = true, preferEdge = false): GridPos {
    for (let attempt = 0; attempt < 200; attempt++) {
      let col: number;
      let row: number;
      if (preferEdge && attempt < 80) {
        const edge = attempt % 4;
        if (edge === 0) {
          col = Phaser.Math.Between(1, GRID_COLS - 2);
          row = 1;
        } else if (edge === 1) {
          col = Phaser.Math.Between(1, GRID_COLS - 2);
          row = GRID_ROWS - 2;
        } else if (edge === 2) {
          col = 1;
          row = Phaser.Math.Between(1, GRID_ROWS - 2);
        } else {
          col = GRID_COLS - 2;
          row = Phaser.Math.Between(1, GRID_ROWS - 2);
        }
      } else {
        col = Phaser.Math.Between(1, GRID_COLS - 2);
        row = Phaser.Math.Between(1, GRID_ROWS - 2);
      }
      if (!this.isCellOccupied(col, row, avoidSnakeFront)) {
        return { col, row };
      }
    }
    // Fallback linear scan
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (!this.isCellOccupied(c, r, false)) return { col: c, row: r };
      }
    }
    return { col: ORIGIN_COL, row: ORIGIN_ROW };
  }

  private clearTokens(): void {
    for (const t of this.tokens) {
      t.container.destroy(true);
    }
    this.tokens = [];
  }

  private spawnTokensForProblem(problem: MathProblem): void {
    this.clearTokens();
    const choices: Array<{ label: string; isCorrect: boolean }> = [
      { label: problem.answer, isCorrect: true },
      ...problem.distractors.map((d) => ({ label: d, isCorrect: false })),
    ];
    Phaser.Utils.Array.Shuffle(choices);

    for (const choice of choices) {
      const cell = this.findFreeCell(true, false);
      const parsed = Number(choice.label);
      const numericValue = Number.isFinite(parsed) ? parsed : null;

      let textureKey = 'token_zero';
      if (numericValue !== null) {
        if (numericValue > 0) textureKey = 'token_positive';
        else if (numericValue < 0) textureKey = 'token_negative';
      }

      const pos = this.cellToWorld(cell.col, cell.row);
      const container = this.add.container(pos.x, pos.y).setDepth(12);
      const badge = this.add.image(0, 0, textureKey).setOrigin(0.5);
      const fontSize = Math.max(14, Math.round(this.layout.cellSize * 0.44));
      const text = this.add
        .text(0, 0, choice.label, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: `${fontSize}px`,
          color: '#ffffff',
          stroke: '#16261d',
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      container.add([badge, text]);
      const tokenSize = this.layout.cellSize * 0.96;
      badge.setDisplaySize(tokenSize, tokenSize);

      // Gentle pop-in scale
      container.setScale(0.2);
      this.tweens.add({
        targets: container,
        scale: 1,
        duration: 220,
        ease: 'Back.easeOut',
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
        bobPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  private clearHazards(): void {
    for (const h of this.hazards) {
      h.sprite.destroy();
    }
    this.hazards = [];
  }

  private ensureHazardCount(targetCount: number): void {
    while (this.hazards.length < targetCount) {
      const cell = this.findFreeCell(true, true);
      const dirs = [
        { dc: 1, dr: 0 },
        { dc: -1, dr: 0 },
        { dc: 0, dr: 1 },
        { dc: 0, dr: -1 },
      ];
      const chosen = Phaser.Utils.Array.GetRandom(dirs);
      const pos = this.cellToWorld(cell.col, cell.row);
      const sprite = this.add
        .image(pos.x, pos.y, 'hazard_minus')
        .setOrigin(0.5)
        .setDepth(14);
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
        spinSpeed: (Math.random() < 0.5 ? 1 : -1) * 0.9,
      });
    }
  }

  private relocateHazard(h: HazardEntity): void {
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

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.08);
    this.pollHardwareGamepad();
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    // Update celebratory particles & popups in all states
    this.updateParticles(dt);

    // Update toast timer
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastContainer?.setVisible(false);
      } else if (this.toastTimer < 0.4 && this.toastContainer) {
        this.toastContainer.setAlpha(this.toastTimer / 0.4);
      }
    }

    if (this.screen === 'title') {
      this.demoStepAccum += dt;
      const demoInterval = 0.36;
      while (this.demoStepAccum >= demoInterval) {
        this.demoStepAccum -= demoInterval;
        this.stepDemoSnake();
      }
      this.syncSnakeSprites(this.demoStepAccum / demoInterval);
      return;
    }

    if (this.screen !== 'playing') return;

    // Timers
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.hurtFlashTimer > 0) {
      this.hurtFlashTimer = Math.max(0, this.hurtFlashTimer - dt);
      if (this.hurtFlashTimer === 0 && this.snakeHeadSprite) {
        this.snakeHeadSprite
          .clearTint()
          .setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    // Gentle floating bob on integer tokens
    for (const t of this.tokens) {
      t.bobPhase += dt * 3.2;
      const base = this.cellToWorld(t.col, t.row);
      t.container.setPosition(base.x, base.y + Math.sin(t.bobPhase) * 2.5);
    }

    // Drifting '-' hazards move slowly across the grid
    const hazardStepInterval = this.getStepInterval() * 3.2;
    for (const h of this.hazards) {
      h.moveAccum += dt;
      if (h.moveAccum >= hazardStepInterval) {
        h.moveAccum -= hazardStepInterval;
        this.stepHazard(h);
      }
      const alpha = Phaser.Math.Clamp(h.moveAccum / hazardStepInterval, 0, 1);
      const p0 = this.cellToWorld(h.prevCol, h.prevRow);
      const p1 = this.cellToWorld(h.col, h.row);
      h.sprite.setPosition(
        Phaser.Math.Linear(p0.x, p1.x, alpha),
        Phaser.Math.Linear(p0.y, p1.y, alpha)
      );
      h.sprite.rotation = Math.sin(this.time.now * 0.003 * h.spinSpeed) * 0.14;
    }

    // Snake grid movement
    const stepInterval = this.getStepInterval();
    this.stepAccum += dt;
    while (this.stepAccum >= stepInterval && this.screen === 'playing') {
      this.stepAccum -= stepInterval;
      this.stepSnake();
    }

    if (this.screen === 'playing') {
      const interp = Phaser.Math.Clamp(this.stepAccum / stepInterval, 0, 1);
      this.syncSnakeSprites(interp);
    }
  }

  private stepHazard(h: HazardEntity): void {
    h.prevCol = h.col;
    h.prevRow = h.row;
    let nextC = h.col + h.dCol;
    let nextR = h.row + h.dRow;

    const blockedByWall =
      nextC < 0 || nextC >= GRID_COLS || nextR < 0 || nextR >= GRID_ROWS;
    const blockedByToken = this.tokens.some(
      (t) => t.col === nextC && t.row === nextR
    );

    if (blockedByWall || blockedByToken) {
      h.dCol = -h.dCol;
      h.dRow = -h.dRow;
      nextC = h.col + h.dCol;
      nextR = h.row + h.dRow;
    }

    if (
      nextC >= 0 &&
      nextC < GRID_COLS &&
      nextR >= 0 &&
      nextR < GRID_ROWS &&
      !this.tokens.some((t) => t.col === nextC && t.row === nextR)
    ) {
      h.col = nextC;
      h.row = nextR;
    }

    // Check if hazard drifted directly onto snake
    if (this.invulnTimer <= 0) {
      const hitSnake = this.snake.some(
        (seg) => seg.col === h.col && seg.row === h.row
      );
      if (hitSnake) {
        this.handleHazardHit(h);
      }
    }
  }

  private stepSnake(): void {
    if (this.dirQueue.length > 0) {
      const next = this.dirQueue.shift()!;
      if (next !== OPPOSITE_DIR[this.direction]) {
        if (next !== this.direction) {
          this.soundMgr.playSfx('sfx_turn', 0.2);
        }
        this.direction = next;
      }
    }

    this.prevSnake = this.snake.map((p) => ({ ...p }));
    const head = this.snake[0];
    const d = DIR_DELTAS[this.direction];
    const nextCol = head.col + d.dc;
    const nextRow = head.row + d.dr;

    // Wall collision
    if (
      nextCol < 0 ||
      nextCol >= GRID_COLS ||
      nextRow < 0 ||
      nextRow >= GRID_ROWS
    ) {
      this.triggerGameOver('Hit the chalkboard wall!');
      return;
    }

    // Self collision (ignore last tail segment if we are not growing this tick)
    const checkLen =
      this.pendingGrowth > 0 ? this.snake.length : this.snake.length - 1;
    for (let i = 0; i < checkLen; i++) {
      if (this.snake[i].col === nextCol && this.snake[i].row === nextRow) {
        this.triggerGameOver('Ran into your own tail!');
        return;
      }
    }

    // Advance snake
    this.snake.unshift({ col: nextCol, row: nextRow });
    if (this.pendingGrowth > 0) {
      this.pendingGrowth--;
      this.prevSnake.push({ ...this.prevSnake[this.prevSnake.length - 1] });
    } else {
      this.snake.pop();
    }

    // Check integer token collision
    const tokenIdx = this.tokens.findIndex(
      (t) => t.col === nextCol && t.row === nextRow
    );
    if (tokenIdx !== -1) {
      const token = this.tokens[tokenIdx];
      this.handleTokenEaten(token, tokenIdx);
      if (this.screen !== 'playing') return;
    }

    // Check drifting '-' hazard collision
    if (this.invulnTimer <= 0) {
      const hitHazard = this.hazards.find(
        (h) => h.col === nextCol && h.row === nextRow
      );
      if (hitHazard) {
        this.handleHazardHit(hitHazard);
      }
    }
  }

  private handleTokenEaten(token: TokenEntity, index: number): void {
    const pos = this.cellToWorld(token.col, token.row);

    if (token.isCorrect) {
      this.streak++;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      this.equationsSolved++;
      const gained = 100 + (this.streak - 1) * 25;
      this.score += gained;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        void storageSet('high_score', this.highScore);
      }
      this.pendingGrowth += 1;

      this.soundMgr.playCorrectBleep(this.streak);
      this.spawnCelebrationBurst(pos.x, pos.y, `+${gained}`);

      // Difficulty progression
      this.level = getDifficultyLevel(this.equationsSolved);
      const desiredHazards = this.level === 1 ? 1 : this.level === 2 ? 2 : 3;
      this.ensureHazardCount(desiredHazards);

      // Next equation
      this.currentProblem = generateProblem(
        this.equationsSolved,
        this.currentProblem.sol
      );
      this.spawnTokensForProblem(this.currentProblem);
      this.refreshHud();
    } else {
      // Wrong integer token: clear feedback, streak reset, cost 1 heart, keep equation + show hint
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.soundMgr.playSfx('sfx_wrong', 0.6);
      this.flashSnakeHurt();
      this.cameras.main.shake(180, 0.006);

      // Remove eaten wrong token
      token.container.destroy(true);
      this.tokens.splice(index, 1);

      this.spawnFloatingText(pos.x, pos.y, 'Oops!', '#ff7675');
      this.showToast(`Try again!  ${this.currentProblem.hint}`, 0xb83b3b, 3.0);
      this.refreshHud();

      if (this.lives <= 0) {
        this.triggerGameOver(
          `Out of hearts! Answer: ${this.currentProblem.answer}`
        );
      }
    }
  }

  private handleHazardHit(hazard: HazardEntity): void {
    const pos = this.cellToWorld(hazard.col, hazard.row);
    this.soundMgr.playSfx('sfx_hazard', 0.65);
    this.flashSnakeHurt();
    this.invulnTimer = 0.9;
    this.cameras.main.shake(200, 0.008);
    this.relocateHazard(hazard);

    if (this.snake.length > MIN_SNAKE_LEN) {
      this.snake.pop();
      this.prevSnake.pop();
      this.spawnFloatingText(pos.x, pos.y, '-1 Length!', '#ff7675');
      this.showToast("Watch out! Drifting '-' hazards shrink your snake!", 0xc05621, 2.1);
    } else {
      this.lives = Math.max(0, this.lives - 1);
      this.spawnFloatingText(pos.x, pos.y, '-1 Heart!', '#ff7675');
      this.refreshHud();
      if (this.lives <= 0) {
        this.triggerGameOver("Shrunk by a drifting '-' hazard!");
      }
    }
  }

  private flashSnakeHurt(): void {
    this.hurtFlashTimer = 0.25;
    if (this.snakeHeadSprite) {
      this.snakeHeadSprite
        .setTint(0xff5252)
        .setTintMode(Phaser.TintModes.FILL);
    }
  }

  private triggerGameOver(reason: string): void {
    this.screen = 'gameover';
    this.gameOverReason = reason;
    setTouchGamepad(false);
    this.soundMgr.playSfx('sfx_gameover', 0.65);
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
    void storageSet('high_score', this.highScore);
    this.refreshHud();
    this.createGameOverOverlay();
  }

  // -------------------------------------------------------------------------
  // Snake Rendering with Smooth Interpolation
  // -------------------------------------------------------------------------

  private syncSnakeSprites(interp: number): void {
    if (this.snake.length === 0) return;

    if (!this.snakeHeadSprite) {
      this.snakeHeadSprite = this.add
        .image(0, 0, 'snake_head')
        .setOrigin(0.5)
        .setDepth(20);
    }

    const neededBody = Math.max(0, this.snake.length - 1);
    while (this.snakeBodySprites.length < neededBody) {
      const seg = this.add
        .image(0, 0, 'snake_body')
        .setOrigin(0.5)
        .setDepth(18);
      this.snakeBodySprites.push(seg);
    }
    while (this.snakeBodySprites.length > neededBody) {
      this.snakeBodySprites.pop()?.destroy();
    }

    const { cellSize } = this.layout;
    const headScale = (cellSize * 1.06) / 256;
    const bodyBaseSize = cellSize * 0.88;

    const blinkAlpha =
      this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0
        ? 0.45
        : 1;

    // Position head
    const curHead = this.cellToWorld(this.snake[0].col, this.snake[0].row);
    const prevHeadCell = this.prevSnake[0] ?? this.snake[0];
    const prevHead = this.cellToWorld(prevHeadCell.col, prevHeadCell.row);
    this.snakeHeadSprite
      .setPosition(
        Phaser.Math.Linear(prevHead.x, curHead.x, interp),
        Phaser.Math.Linear(prevHead.y, curHead.y, interp)
      )
      .setScale(headScale)
      .setRotation(DIR_DELTAS[this.direction].angle)
      .setAlpha(blinkAlpha);

    // Position body segments with gentle taper toward the tail
    for (let i = 1; i < this.snake.length; i++) {
      const sprite = this.snakeBodySprites[i - 1];
      const cur = this.cellToWorld(this.snake[i].col, this.snake[i].row);
      const prevCell = this.prevSnake[i] ?? this.snake[i];
      const prev = this.cellToWorld(prevCell.col, prevCell.row);
      const x = Phaser.Math.Linear(prev.x, cur.x, interp);
      const y = Phaser.Math.Linear(prev.y, cur.y, interp);

      const ahead = this.snake[i - 1];
      const angle = Math.atan2(
        ahead.row - this.snake[i].row,
        ahead.col - this.snake[i].col
      );
      const taper = 1 - Math.min(0.28, (i / Math.max(4, this.snake.length)) * 0.28);
      const segSize = bodyBaseSize * taper;
      sprite
        .setPosition(x, y)
        .setDisplaySize(segSize, segSize)
        .setRotation(angle)
        .setDepth(19 - Math.min(8, i * 0.05))
        .setAlpha(blinkAlpha);
    }
  }

  // -------------------------------------------------------------------------
  // Bright Star & Math Symbol Particle Bursts
  // -------------------------------------------------------------------------

  private spawnCelebrationBurst(x: number, y: number, scoreLabel: string): void {
    // Golden star sprites bursting outward
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.35;
      const speed = 75 + Math.random() * 110;
      const star = this.add
        .image(x, y, 'star_particle')
        .setDepth(26)
        .setScale(0.11 + Math.random() * 0.06);
      this.activePopups.push({
        obj: star,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        vr: (Math.random() - 0.5) * 7,
        life: 0.65,
        maxLife: 0.65,
        gravity: 120,
      });
    }

    // Colorful math symbols (+, -, ×, ÷, =, |x|)
    const symbols = ['+', '−', '×', '÷', '=', '★'];
    const colors = ['#ffe066', '#74b9ff', '#55efc4', '#ff9ff3', '#ffffff'];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 + 0.25;
      const speed = 55 + Math.random() * 75;
      const sym = this.add
        .text(x, y, symbols[i % symbols.length], {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '22px',
          color: colors[i % colors.length],
          stroke: '#10241b',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(27);
      this.activePopups.push({
        obj: sym,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        vr: (Math.random() - 0.5) * 3,
        life: 0.72,
        maxLife: 0.72,
        gravity: 90,
      });
    }

    this.spawnFloatingText(x, y - 10, scoreLabel, '#ffe066');
  }

  private spawnFloatingText(
    x: number,
    y: number,
    label: string,
    color: string
  ): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color,
        stroke: '#10241b',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(28);
    this.activePopups.push({
      obj: txt,
      vx: 0,
      vy: -55,
      vr: 0,
      life: 0.85,
      maxLife: 0.85,
      gravity: 0,
    });
  }

  private updateParticles(dt: number): void {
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
      if (typeof p.obj.rotation === 'number') {
        p.obj.rotation += p.vr * dt;
      }
      p.obj.alpha = Phaser.Math.Clamp(p.life / p.maxLife, 0, 1);
    }
  }

  // -------------------------------------------------------------------------
  // Inputs: Keyboard (Arrows + WASD), Touch Swipe, Hardware Gamepad
  // -------------------------------------------------------------------------

  private bindInputs(): void {
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const code = event.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        event.preventDefault();
      }

      if (this.screen !== 'playing') {
        if (code === 'Enter' || code === 'Space') {
          this.startGame();
        }
        return;
      }

      if (code === 'ArrowUp' || code === 'KeyW') this.queueDirection('up');
      else if (code === 'ArrowDown' || code === 'KeyS') this.queueDirection('down');
      else if (code === 'ArrowLeft' || code === 'KeyA') this.queueDirection('left');
      else if (code === 'ArrowRight' || code === 'KeyD') this.queueDirection('right');
      else if (code === 'KeyM') {
        const nowMuted = this.soundMgr.toggleMute();
        void storageSet('muted', nowMuted);
        this.refreshMuteButton();
      }
    });

    // Touch swipe steering on the playfield
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.soundMgr.unlockAndStartBgm();
      if (this.screen === 'playing') {
        this.swipeStart = { x: p.x, y: p.y };
      }
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.swipeStart || !p.isDown || this.screen !== 'playing') return;
      const dx = p.x - this.swipeStart.x;
      const dy = p.y - this.swipeStart.y;
      if (Math.hypot(dx, dy) >= 24) {
        if (Math.abs(dx) > Math.abs(dy)) {
          this.queueDirection(dx > 0 ? 'right' : 'left');
        } else {
          this.queueDirection(dy > 0 ? 'down' : 'up');
        }
        this.swipeStart = { x: p.x, y: p.y };
      }
    });
    this.input.on('pointerup', () => {
      this.swipeStart = null;
    });
  }

  public queueDirection(dir: Direction): void {
    const lastPlanned =
      this.dirQueue.length > 0
        ? this.dirQueue[this.dirQueue.length - 1]
        : this.direction;
    if (dir === lastPlanned || dir === OPPOSITE_DIR[lastPlanned]) return;
    if (this.dirQueue.length < 2) {
      this.dirQueue.push(dir);
    }
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (!pad) continue;
      if (this.screen !== 'playing') {
        if (pad.buttons[0]?.pressed || pad.buttons[9]?.pressed) {
          this.startGame();
        }
        return;
      }
      let dir: Direction | null = null;
      if (pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.5) dir = 'up';
      else if (pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.5) dir = 'down';
      else if (pad.buttons[14]?.pressed || (pad.axes[0] ?? 0) < -0.5) dir = 'left';
      else if (pad.buttons[15]?.pressed || (pad.axes[0] ?? 0) > 0.5) dir = 'right';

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

  private onResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene || !this.scene.isActive()) return;
    this.layout = this.computeLayout(gameSize.width, gameSize.height);

    if (this.roomBg) {
      this.fitCoverImage(this.roomBg, this.layout.width, this.layout.height);
    }
    this.redrawBoardFrameAndAxes();
    this.layoutHud();

    // Rescale & reposition active tokens
    const tokenSize = this.layout.cellSize * 0.96;
    const tokenFont = Math.max(14, Math.round(this.layout.cellSize * 0.44));
    for (const t of this.tokens) {
      const pos = this.cellToWorld(t.col, t.row);
      t.container.setPosition(pos.x, pos.y);
      t.badge.setDisplaySize(tokenSize, tokenSize);
      t.text.setFontSize(`${tokenFont}px`);
    }

    // Rescale & reposition hazards
    const hazSize = this.layout.cellSize * 0.92;
    for (const h of this.hazards) {
      const pos = this.cellToWorld(h.col, h.row);
      h.sprite.setPosition(pos.x, pos.y).setDisplaySize(hazSize, hazSize);
    }

    this.syncSnakeSprites(1);

    if (this.screen === 'title') {
      this.createTitleOverlay();
    } else if (this.screen === 'gameover') {
      this.createGameOverOverlay();
    }
  }

  // -------------------------------------------------------------------------
  // window.game Debug & Deterministic Playtest Bridge
  // -------------------------------------------------------------------------

  private getStateSnapshot(): GameStateSnapshot {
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
      currentEquation: this.currentProblem?.prompt ?? '',
      currentAnswer: this.currentProblem?.answer ?? '',
      currentSol: this.currentProblem?.sol ?? '6.CE.2',
      player: {
        col: head.col,
        row: head.row,
        x: head.col - ORIGIN_COL,
        y: ORIGIN_ROW - head.row,
        length: this.snake.length,
        direction: this.direction,
      },
    };
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameStateSnapshot {
        return scene.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds / 0.016));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(stepDt);
        }
      },
      pause(): void {
        scene.paused = true;
      },
      resume(): void {
        scene.paused = false;
      },
      startGame(): void {
        scene.startGame();
      },
      setDirection(dir: Direction): void {
        scene.queueDirection(dir);
      },
    };
  }
}
