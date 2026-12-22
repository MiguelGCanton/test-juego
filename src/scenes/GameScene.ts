import Phaser from 'phaser';
import {
  GAME_HEIGHT, GAME_WIDTH, HUD_HEIGHT, SCENE_KEYS, TILE_SIZE, UI_COLORS, WATER_SPEED_MULTIPLIER,
} from '../config/constants';
import { getInput, getRoster, getSound, refreshFeaturesSnapshot } from '../core/services';
import { resolveLevelFeatures } from '../config/levelFeatures';
import { getDecayConfig } from '../config/decay';
import { getMovingStageConfig } from '../config/movingStage';
import { DecaySystem, type DecaySlot } from '../items/DecaySystem';
import { SpillSpreadPlanner } from '../events/SpillSpreadPlanner';
import { AutoGateDirector } from '../world/AutoGateDirector';
import { getConveyorVelocity } from '../world/ConveyorBelt';
import { MovingPlatform } from '../world/MovingPlatform';
import { Fridge } from '../world/Fridge';
import { TrashBin } from '../world/TrashBin';
import { THEME_PALETTES } from '../core/TextureFactory';
import type { DecaySpec, LevelTheme } from '../levels/types';
import { NpcDirector } from '../npcs/NpcDirector';
import { applyCellChanges, cellToWorld, parseLayout, worldToCell, type GridPos, type ParsedLevel } from '../levels/LevelLoader';
import { LEVEL_1 } from '../levels/nivel1';
import { getLevelById } from '../levels/types';
import { Player } from '../players/Player';
import { getCellKey, getFacingCell, type Interactable } from '../world/Interactable';
import { Dispenser } from '../world/Dispenser';
import { Counter } from '../world/Counter';
import { ProcessStation } from '../world/ProcessStation';
import { Bed } from '../world/Bed';
import { TriageDesk } from '../world/TriageDesk';
import { Stretcher } from '../world/Stretcher';
import { XRayStation } from '../world/XRayStation';
import { Autoclave } from '../world/Autoclave';
import { SurgeryTable } from '../world/SurgeryTable';
import { ElectricPanel } from '../world/ElectricPanel';
import { DefibrillatorStation } from '../world/DefibrillatorStation';
import { Spill } from '../world/Spill';
import { StationView } from '../world/StationView';
import { EventDirector, type EventType } from '../events/EventDirector';
import { CodeBlueManager } from '../events/CodeBlueManager';
import { PatientSpawner } from '../patients/PatientSpawner';
import { getOrderSteps } from '../patients/OrderSteps';
import { PatientView } from '../patients/PatientView';
import { ScoreTracker } from '../core/Scoring';
import { CONFIG } from '../config/AppConfig';
import { ComboTracker } from '../core/ComboTracker';
import { EndlessDirector } from '../core/EndlessDirector';
import { getInteractHint } from '../core/InteractHint';
import { shakeCamera, spawnConfetti, spawnFloatingText } from '../core/PartyJuice';
import { MutatorDirector } from '../events/MutatorDirector';
import { WindDirector } from '../events/WindDirector';
import { Item } from '../items/Item';
import { ThrownItem } from '../items/ThrownItem';
import { PowerUpState, type PowerUpKind } from '../players/PowerUpState';
import { PanicButton } from '../world/PanicButton';
import { PneumaticTube } from '../world/PneumaticTube';
import { PowerUpDispenser } from '../world/PowerUpDispenser';
import { TeleporterSystem } from '../world/TeleporterSystem';
import { MapPhaseDirector, type MapPhaseEvent } from '../world/MapPhaseDirector';
import {
  DisposalStation,
  getDisposalLabel,
  getDisposalModeForTheme,
  type DisposalMode,
} from '../world/DisposalStation';
import { CorpseManager } from '../survivors/Corpse';
import { SurvivorProgression } from '../survivors/SurvivorProgression';
import { getUpgradeById, type UpgradeId } from '../survivors/UpgradeCatalog';

/**
 * ESCENA DE JUEGO.
 * Orquesta la física, el mapa, los jugadores, estaciones interactivas, camilla, rayos X, autoclave, cirugía, emergencias, triaje, pacientes, pausa y HUD.
 */
export class GameScene extends Phaser.Scene {
  private levelId = '';
  public parsedLevel!: ParsedLevel;
  public obstacles!: Phaser.Physics.Arcade.StaticGroup;
  public players = new Map<string, Player>();
  public interactables = new Map<string, Interactable>();
  public stationViews = new Map<string, StationView>();
  public processStations: ProcessStation[] = [];
  public beds: Bed[] = [];
  public triageDesks: TriageDesk[] = [];
  public xRayStations: XRayStation[] = [];
  public autoclaves: Autoclave[] = [];
  public surgeryTables: SurgeryTable[] = [];
  public electricPanels: ElectricPanel[] = [];
  public defibrillators: DefibrillatorStation[] = [];
  public stretcher!: Stretcher;

  public eventDirector!: EventDirector;
  public spills = new Map<string, { spill: Spill; sprite: Phaser.GameObjects.Image; ownerTag?: string }>();
  public counters: Counter[] = [];
  public fridges: Fridge[] = [];
  public trashBins: TrashBin[] = [];
  private npcDirector: NpcDirector | null = null;
  private effectiveDecay: DecaySpec | null = null;
  private decaySystem: DecaySystem | null = null;
  private spillPlanner: SpillSpreadPlanner | null = null;
  private effectiveMovingStage = { conveyors: false, platforms: false, gates: false };
  private effectiveOrderCards = false;
  private effectiveCrazy = { throw: false, powerups: false, mutators: false };
  private effectiveTeleporters = false;
  private effectiveCombo = false;
  private effectiveMods = { endless: false, practice: false, gadgets: false, wind: false };
  private powerUpDispensers: PowerUpDispenser[] = [];
  private pneumaticTubes: PneumaticTube[] = [];
  private panicButtons: PanicButton[] = [];
  private playerPowerUps = new Map<string, PowerUpState>();
  private grabHoldTimers = new Map<string, number>();
  private thrownItems: { logic: ThrownItem; sprite: Phaser.GameObjects.Image }[] = [];
  private floorItems: { item: Item; sprite: Phaser.GameObjects.Image }[] = [];
  private mutatorDirector: MutatorDirector | null = null;
  private teleporterSystem: TeleporterSystem | null = null;
  private comboTracker: ComboTracker | null = null;
  private endlessDirector: EndlessDirector | null = null;
  private windDirector: WindDirector | null = null;
  private movingPlatforms: { logic: MovingPlatform; tiles: Phaser.GameObjects.Image[] }[] = [];
  private autoGateDirector: AutoGateDirector | null = null;
  private gateWallBodies = new Map<string, Phaser.Physics.Arcade.Sprite>();
  private voidRespawnTimers = new Map<string, number>();
  public codeBlueManager = new CodeBlueManager();
  private blackoutGraphics!: Phaser.GameObjects.Graphics;

  public spawner!: PatientSpawner;
  public patientViews = new Map<string, PatientView>();
  public scoreTracker = new ScoreTracker();
  public remainingSec = 180;
  public isLevelFinished = false;
  public isPaused = false;

  private targetHighlights!: Phaser.GameObjects.Graphics;
  private pauseContainer!: Phaser.GameObjects.Container;
  private pauseOptions = ['REANUDAR', 'REINTENTAR', 'SALIR AL MENÚ'];
  private pauseOptionLabels: Phaser.GameObjects.Text[] = [];
  private pauseSelectedIndex = 0;
  private prevPauseY = new Map<string, number>();
  private mapPhaseDirector?: MapPhaseDirector;
  private mapGrid: string[][] = [];
  private levelWidth = GAME_WIDTH;
  private mapSprites = new Map<string, Phaser.GameObjects.Image>();
  private mapWallSprites = new Map<string, Phaser.Physics.Arcade.Sprite>();
  private disconnectBannerText!: Phaser.GameObjects.Text;
  private tutorialContainer!: Phaser.GameObjects.Container;
  private tutorialText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;

  // Modo Vampire Survivors: progresión, mejoras y cadáveres persistentes
  private survivorProgression = new SurvivorProgression(35);
  private corpseManager = new CorpseManager();
  private corpseViews = new Map<string, { sprite: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text }>();
  private disposalStations: DisposalStation[] = [];
  private isUpgradeDraftOpen = false;
  private currentTheme: LevelTheme = 'hospital';
  private unsubDisconnect?: () => void;

  constructor() {
    super(SCENE_KEYS.Game);
  }

  init(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? 'nivel-1';
  }

  create(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    this.players.clear();
    this.interactables.clear();
    this.stationViews.clear();
    this.processStations = [];
    this.counters = [];
    this.fridges = [];
    this.trashBins = [];
    this.beds = [];
    this.triageDesks = [];
    this.npcDirector?.destroy();
    this.npcDirector = null;
    this.decaySystem = null;
    this.spillPlanner = null;
    this.effectiveDecay = null;
    this.movingPlatforms = [];
    this.autoGateDirector = null;
    this.gateWallBodies.clear();
    this.voidRespawnTimers.clear();
    this.powerUpDispensers = [];
    this.pneumaticTubes = [];
    this.panicButtons = [];
    this.playerPowerUps.clear();
    this.grabHoldTimers.clear();
    this.thrownItems = [];
    this.floorItems = [];
    this.mutatorDirector = null;
    this.teleporterSystem = null;
    this.comboTracker = null;
    this.endlessDirector = null;
    this.windDirector = null;
    this.patientViews.clear();
    this.corpseViews.forEach((v) => {
      v.sprite.destroy();
      v.label.destroy();
    });
    this.corpseViews.clear();
    this.corpseManager = new CorpseManager();
    this.survivorProgression = new SurvivorProgression(35);
    this.disposalStations = [];
    this.isUpgradeDraftOpen = false;
    this.scoreTracker.reset();
    this.isLevelFinished = false;
    this.isPaused = false;

    const levelData = getLevelById(this.levelId) ?? LEVEL_1;
    const theme: LevelTheme = levelData.theme ?? 'hospital';
    this.currentTheme = theme;
    this.cameras.main.setBackgroundColor(THEME_PALETTES[theme].background);
    this.parsedLevel = parseLayout(levelData);
    this.mapGrid = this.parsedLevel.grid.map((row) => [...row]);
    const levelCols = this.mapGrid[0]?.length ?? 20;
    const levelRows = this.mapGrid.length;
    this.levelWidth = levelCols * TILE_SIZE;
    this.physics.world.setBounds(0, HUD_HEIGHT, this.levelWidth, levelRows * TILE_SIZE);
    if (this.levelWidth > GAME_WIDTH) {
      // Vista global completa estilo Overcooked / PlateUp / Moving Out debajo del HUD
      this.cameras.main.setViewport(0, HUD_HEIGHT, GAME_WIDTH, GAME_HEIGHT - HUD_HEIGHT);
      this.cameras.main.setZoom(GAME_WIDTH / this.levelWidth);
      this.cameras.main.centerOn(this.levelWidth / 2, HUD_HEIGHT + (levelRows * TILE_SIZE) / 2);
    } else {
      this.cameras.main.setViewport(0, 0, GAME_WIDTH, GAME_HEIGHT);
      this.cameras.main.setZoom(1);
      this.cameras.main.setBounds(0, 0, this.levelWidth, GAME_HEIGHT);
      this.cameras.main.setScroll(0, 0);
    }
    this.mapPhaseDirector = new MapPhaseDirector(levelData.mapPhases ?? []);
    this.remainingSec = levelData.durationSec;
    const rosterCount = Math.max(1, getRoster(this).players.length);
    this.spawner = new PatientSpawner(levelData, rosterCount);

    const flags = refreshFeaturesSnapshot(this);
    const resolvedFeatures = resolveLevelFeatures(levelData, flags, rosterCount);
    this.effectiveDecay = resolvedFeatures.decay;
    this.effectiveMovingStage = resolvedFeatures.movingStage;
    this.effectiveOrderCards = resolvedFeatures.orderCards;
    this.effectiveCrazy = resolvedFeatures.crazy;
    this.effectiveTeleporters = resolvedFeatures.teleporters;
    this.effectiveCombo = resolvedFeatures.combo;
    this.effectiveMods = resolvedFeatures.mods;

    if (this.effectiveCrazy.mutators && levelData.mutators) {
      this.mutatorDirector = new MutatorDirector(CONFIG.crazy.mutator);
    }
    if (this.effectiveTeleporters && levelData.portalPairs?.length) {
      this.teleporterSystem = new TeleporterSystem(levelData.portalPairs, CONFIG.teleporter.cooldownSec);
    }
    if (this.effectiveCombo) {
      this.comboTracker = new ComboTracker(CONFIG.combo.windowSec, CONFIG.combo.steps);
    }
    if (this.effectiveMods.endless) {
      this.endlessDirector = new EndlessDirector(
        CONFIG.mods.endless.lives,
        CONFIG.mods.endless.rampSec,
        CONFIG.mods.endless.minIntervalFactor,
      );
      this.remainingSec = 0;
    }
    if (this.effectiveMods.wind && levelData.windEnabled) {
      this.windDirector = new WindDirector(CONFIG.mods.wind);
    }
    if (this.effectiveDecay?.items) {
      this.decaySystem = new DecaySystem(getDecayConfig(), rosterCount, {
        onStageChanged: (_item, stage) => {
          if (stage === 'critico') getSound(this)?.playWarnSoft();
        },
        onSpoiled: (_oldItem, newItem) => {
          getSound(this)?.playBlerg();
          this.events.emit('item:spoiled', { type: newItem.type });
        },
      });
    }
    if (this.effectiveDecay?.spillSpread) {
      this.spillPlanner = new SpillSpreadPlanner(getDecayConfig());
    }

    // 1. Grupo de obstáculos estáticos (física Arcade)
    this.obstacles = this.physics.add.staticGroup();

    // 2. Renderizar suelo base para todas las celdas
    const conveyorTex: Record<string, string> = {
      '>': 'conveyor-right',
      '<': 'conveyor-left',
      '^': 'conveyor-up',
      v: 'conveyor-down',
    };
    for (let r = 0; r < this.parsedLevel.grid.length; r++) {
      for (let c = 0; c < this.parsedLevel.grid[r].length; c++) {
        const { x, y } = cellToWorld(c, r);
        const ch = this.parsedLevel.grid[r][c];
        let tex = `floor-${theme}`;
        if (this.effectiveMovingStage.conveyors && conveyorTex[ch]) {
          tex = conveyorTex[ch]!;
        } else if (this.effectiveMovingStage.platforms && ch === '_') {
          tex = `void-pit-${theme}`;
        } else if (this.effectiveMovingStage.gates && ch === '|') {
          tex = 'gate-open';
        } else if (this.effectiveTeleporters && ch === 'O') {
          tex = 'portal-O';
        }
        const floor = this.add.image(x, y, tex).setDepth(0);
        if (tex === 'portal-O' && levelData.portalPairs) {
          const pair = levelData.portalPairs.find(
            (pr) => (pr.a.col === c && pr.a.row === r) || (pr.b.col === c && pr.b.row === r),
          );
          if (pair) floor.setTint(pair.color);
        }
        this.mapSprites.set(getCellKey(c, r), floor);
      }
    }

    // 2b. Plataformas móviles y puertas automáticas (Fase 11, MEC-10)
    if (this.effectiveMovingStage.platforms && levelData.movingPlatforms?.length) {
      for (const spec of levelData.movingPlatforms) {
        const logic = new MovingPlatform(spec);
        const tiles: Phaser.GameObjects.Image[] = [];
        for (let dy = 0; dy < spec.size.h; dy++) {
          for (let dx = 0; dx < spec.size.w; dx++) {
            const tile = this.add
              .image(
                logic.x + dx * TILE_SIZE + TILE_SIZE / 2,
                logic.y + dy * TILE_SIZE + TILE_SIZE / 2,
                'platform-tile',
              )
              .setDepth(0.4);
            tiles.push(tile);
          }
        }
        this.movingPlatforms.push({ logic, tiles });
      }
    }
    if (this.effectiveMovingStage.gates && levelData.autoGates?.length) {
      this.autoGateDirector = new AutoGateDirector(levelData.autoGates);
    }

    // 3. Renderizar paredes como obstáculos estáticos
    for (const wall of this.parsedLevel.walls) {
      const { x, y } = cellToWorld(wall.col, wall.row);
      const wallSprite = this.obstacles.create(x, y, `wall-${theme}`) as Phaser.Physics.Arcade.Sprite;
      wallSprite.setDepth(1);
      wallSprite.refreshBody();
      this.mapWallSprites.set(getCellKey(wall.col, wall.row), wallSprite);
    }

    // 4. Instanciar estaciones e interactuables
    for (const st of this.parsedLevel.stations) {
      const { x, y } = cellToWorld(st.col, st.row);
      const texKey = `station-${st.char}`;
      const tex = this.textures.exists(texKey) ? texKey : 'wall';
      const stSprite = this.obstacles.create(x, y, tex) as Phaser.Physics.Arcade.Sprite;
      stSprite.setDepth(1);
      stSprite.refreshBody();

      this.add.text(x + 21, y + 21, st.char, {
        fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
        fontSize: '11px',
        color: '#ffffff',
        fontStyle: 'bold',
        backgroundColor: '#0e1726',
        padding: { x: 2, y: 0 },
      }).setOrigin(0.5).setDepth(2).setAlpha(0.85);

      const key = getCellKey(st.col, st.row);

      if (st.char === 'G' || st.char === 'P' || st.char === 'N' || st.char === 'M') {
        const disp = new Dispenser({ col: st.col, row: st.row }, st.char);
        this.interactables.set(key, disp);
      } else if (st.char === 'C') {
        const counter = new Counter({ col: st.col, row: st.row }, 'C');
        this.counters.push(counter);
        this.interactables.set(key, counter);
      } else if (st.char === 'K' || st.char === 'J' || st.char === 'L') {
        const proc = new ProcessStation({ col: st.col, row: st.row }, st.char, undefined, () => {
          getSound(this)?.playProcessComplete();
        });
        this.processStations.push(proc);
        this.interactables.set(key, proc);
      } else if (st.char === 'B') {
        const bed = new Bed({ col: st.col, row: st.row }, (patient, b) => {
          this.handlePatientDischarge(patient, b);
        });
        this.beds.push(bed);
        this.interactables.set(key, bed);
      } else if (st.char === 'X') {
        const xRay = new XRayStation(
          { col: st.col, row: st.row },
          () => this.stretcher,
          (patient) => {
            getSound(this)?.playProcessComplete();
            this.events.emit('hud:message', {
              text: `¡Rayos X completado para ${patient.ailment.name}!`,
              color: '#3498db',
            });
          }
        );
        this.xRayStations.push(xRay);
        this.interactables.set(key, xRay);
      } else if (st.char === 'A') {
        const auto = new Autoclave(
          { col: st.col, row: st.row },
          () => {
            getSound(this)?.playProcessComplete();
            this.events.emit('hud:message', {
              text: '¡Autoclave: instrumental esterilizado!',
              color: '#58d68d',
            });
          },
          () => {
            getSound(this)?.playPatientLost();
            this.events.emit('hud:message', {
              text: '¡Atención! Instrumental contaminado en autoclave',
              color: '#e74c3c',
            });
          }
        );
        this.autoclaves.push(auto);
        this.interactables.set(key, auto);
      } else if (st.char === 'Q') {
        const isFirstQ = this.surgeryTables.length === 0;
        const surgery = new SurgeryTable(
          { col: st.col, row: st.row },
          () => this.stretcher,
          () => getRoster(this).players.length,
          isFirstQ, // Nivel 2 arranca con 1 instrumental limpio
          (patient) => {
            this.handlePatientDischarge(patient);
          }
        );
        this.surgeryTables.push(surgery);
        this.interactables.set(key, surgery);
      } else if (st.char === 'U') {
        const panel = new ElectricPanel({ col: st.col, row: st.row }, () => {
          this.eventDirector.endEvent('blackout', true);
          this.blackoutGraphics.setVisible(false);
          this.processStations.forEach((ps) => { ps.isDisabled = false; });
          getSound(this)?.playProcessComplete();
          this.events.emit('hud:message', {
            text: '¡Energía restablecida en el hospital!',
            color: '#2ecc71',
          });
        });
        this.electricPanels.push(panel);
        this.interactables.set(key, panel);
      } else if (st.char === 'F') {
        const defib = new DefibrillatorStation({ col: st.col, row: st.row }, () => {
          getSound(this)?.playDefibShock();
          this.events.emit('hud:message', {
            text: '¡Desfibrilador cargado! Llévalo a la cama',
            color: '#e74c3c',
          });
        });
        this.defibrillators.push(defib);
        this.interactables.set(key, defib);
      } else if (st.char === 'R') {
        const desk = new TriageDesk(
          { col: st.col, row: st.row },
          () => this.spawner.activePatients,
          () => this.beds,
          (res) => {
            getSound(this)?.playTriage();
            this.events.emit('hud:message', {
              text: `Paciente asignado a cama (${res.bed.cell.col}, ${res.bed.cell.row})`,
              color: '#2ec4b6',
            });
          }
        );
        this.triageDesks.push(desk);
        this.interactables.set(key, desk);
      } else if (st.char === 'H') {
        const fridge = new Fridge({ col: st.col, row: st.row }, Boolean(this.effectiveDecay?.items));
        this.fridges.push(fridge);
        this.interactables.set(key, fridge);
      } else if (st.char === 'Z') {
        const bin = new TrashBin({ col: st.col, row: st.row });
        this.trashBins.push(bin);
        this.interactables.set(key, bin);
      } else if (st.char === 'Y') {
        const disp = new PowerUpDispenser(
          { col: st.col, row: st.row },
          this.effectiveCrazy.powerups,
          CONFIG.crazy.powerup.cooldownSec,
          (playerId, kind) => this.activatePowerUp(playerId, kind),
        );
        this.powerUpDispensers.push(disp);
        this.interactables.set(key, disp);
      } else if (st.char === 'V') {
        const pair = levelData.pipePairs?.find((p) => p.from.col === st.col && p.from.row === st.row);
        const dest = pair?.to ?? { col: st.col, row: st.row };
        const tube = new PneumaticTube({ col: st.col, row: st.row }, dest, (item, d) => {
          this.deliverItemFromTube(item, d);
        });
        this.pneumaticTubes.push(tube);
        this.interactables.set(key, tube);
      } else if (st.char === 'S') {
        const btn = new PanicButton(
          { col: st.col, row: st.row },
          CONFIG.mods.panic.freezeSec,
          CONFIG.mods.panic.cooldownSec,
          () => {
            getSound(this)?.playEmergencyAlarm();
            this.events.emit('hud:message', { text: '🚨 ¡BOTÓN DE PÁNICO! Paciencia congelada', color: '#4fc3f7' });
          },
        );
        this.panicButtons.push(btn);
        this.interactables.set(key, btn);
      }

      const createdInteractable = this.interactables.get(key);
      if (createdInteractable) {
        const view = new StationView(this, createdInteractable, stSprite, texKey);
        this.stationViews.set(key, view);
      }
    }

    // 4b. Estación de desecho de cadáveres 'W' (Crematorio / Ventana al Espacio / Fosa de Lava)
    this.installDisposalStationIfMissing(theme, levelCols);

    // 4c. Escuchar elección de mejora desde HudScene
    this.events.off('survivor:upgrade-picked');
    this.events.on('survivor:upgrade-picked', (data: { id: UpgradeId }) => {
      const nextRank = this.survivorProgression.applyUpgrade(data.id);
      const def = getUpgradeById(data.id);
      getSound(this)?.playDischarge();
      const p1 = Array.from(this.players.values())[0];
      if (p1 && def) {
        spawnConfetti(this, p1.x, p1.y, 24);
        spawnFloatingText(this, p1.x, p1.y - 24, `${def.emoji} ${def.name} NV.${nextRank}!`, '#ffc857');
      }
      this.events.emit('hud:message', {
        text: def ? `${def.emoji} ¡${def.name} NV.${nextRank} activado!` : '¡Mejora activada!',
        color: '#ffc857',
      });
      if (this.survivorProgression.pendingDrafts > 0) {
        this.openUpgradeDraft();
      } else {
        this.isUpgradeDraftOpen = false;
      }
    });

    // 5. Puertas 'D' y salidas 'E'
    for (const door of this.parsedLevel.doors) {
      const { x, y } = cellToWorld(door.col, door.row);
      this.add.image(x, y, 'station-D').setDepth(0.5);
      this.add.text(x, y, 'D', {
        fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(0.6);
    }

    for (const exit of this.parsedLevel.exits) {
      const { x, y } = cellToWorld(exit.col, exit.row);
      this.add.image(x, y, 'station-E').setDepth(0.5);
      this.add.text(x, y, 'E', {
        fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(0.6);
    }

    // 6. Resaltado de celda frontal
    this.targetHighlights = this.add.graphics().setDepth(3);

    // 7. Spawns de entidades Player
    const roster = getRoster(this);
    roster.players.forEach((slot) => {
      const spawn = this.parsedLevel.spawns[slot.index] ?? { col: 7 + slot.index, row: 4 };
      const { x, y } = cellToWorld(spawn.col, spawn.row);
      const player = new Player(this, x, y, slot);
      this.players.set(slot.deviceId, player);

      this.physics.add.collider(player, this.obstacles);
    });

    // 8. Spawn de Camilla (MEC-03 / T-21)
    const stSpawn = this.parsedLevel.stretcherSpawns[0] ?? { col: 4, row: 8 };
    const stWorld = cellToWorld(stSpawn.col, stSpawn.row);
    this.stretcher = new Stretcher(this, stWorld.x, stWorld.y, theme === 'espacio');

    this.physics.add.collider(this.stretcher, this.obstacles);
    this.players.forEach((player) => {
      this.physics.add.collider(
        player,
        this.stretcher,
        undefined,
        () => !this.stretcher.isAttached(player)
      );
    });

    // 9. Crear capa visual para Apagón (T-29)
    this.blackoutGraphics = this.add.graphics().setDepth(25).setVisible(false);

    // 10. Gestor de emergencias Código Azul (T-30)
    this.codeBlueManager = new CodeBlueManager((success, pointsDelta) => {
      this.eventDirector.endEvent('codeBlue', success);
      this.scoreTracker.addPoints(pointsDelta);
      const stars = this.scoreTracker.getStars(this.parsedLevel.data.stars);
      this.events.emit('hud:score', { score: this.scoreTracker.score, stars });

      if (success) {
        this.events.emit('hud:message', {
          text: `¡Código Azul resuelto! +${pointsDelta} pts`,
          color: '#2ecc71',
        });
      } else {
        this.events.emit('hud:message', {
          text: `¡Código Azul fallido! ${pointsDelta} pts y paciente perdido`,
          color: '#e74c3c',
        });
      }
    });

    // 11. Planificador de Eventos de Emergencia (T-27 / MEC-05)
    this.eventDirector = new EventDirector(
      levelData.events,
      (type: EventType) => {
        getSound(this)?.playEmergencyAlarm();
        this.handleEventStart(type);
      }
    );

    // 11b. NPCs torpes (Fase 9, MEC-08, detrás de bandera feature.npcs.enabled)
    if (resolvedFeatures.npcs.length > 0) {
      this.npcDirector = new NpcDirector(
        {
          scene: this,
          getMapGrid: () => this.mapGrid,
          getDoors: () => this.parsedLevel.doors,
          getExits: () => this.parsedLevel.exits,
          getBeds: () => this.beds,
          getCounters: () => this.counters,
          getProcessStations: () => this.processStations,
          getInteractables: () => this.interactables,
          isCellWalkableForSpill: (cell) => {
            const cellKey = getCellKey(cell.col, cell.row);
            const ch = this.mapGrid[cell.row]?.[cell.col];
            return ch === '.' && !this.spills.has(cellKey) && !this.interactables.has(cellKey);
          },
          spawnSpillAt: (cell, ownerTag) => this.spawnSpillAt(cell, ownerTag),
          getOwnSpillCount: (ownerTag) =>
            [...this.spills.values()].filter((s) => s.ownerTag === ownerTag).length,
          isBlackoutActive: () => this.electricPanels.some((p) => p.isBlackoutActive),
          onSuperviseBonus: (pts) => {
            this.scoreTracker.addPoints(pts);
            const stars = this.scoreTracker.getStars(this.parsedLevel.data.stars);
            this.events.emit('hud:score', { score: this.scoreTracker.score, stars });
            this.events.emit('hud:message', { text: `¡Bien hecho, novato! +${pts} pts`, color: '#2ecc71' });
          },
        },
        resolvedFeatures.npcs,
      );
    }

    // 12. Crear overlay de pausa y desconexión (T-20, T-31)
    this.createPauseOverlay();
    this.hintText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 56, '', {
        fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
        fontSize: '15px',
        color: '#ffc857',
        backgroundColor: '#0e1726',
        padding: { x: 12, y: 4 },
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(24)
      .setScrollFactor(0)
      .setVisible(false);

    // Listener de desconexión de mandos (T-31)
    const input = getInput(this);
    this.unsubDisconnect = input.onDisconnect((deviceId, label) => {
      const isPlayerDevice = getRoster(this).has(deviceId);
      if (isPlayerDevice && !this.isLevelFinished) {
        this.togglePause(true);
        this.disconnectBannerText
          .setText(`⚠️ ¡${label.toUpperCase()} DESCONECTADO!\nPor favor, reconéctalo para continuar.`)
          .setVisible(true);
      }
    });

    // 13. Pausar al perder foco de ventana
    this.game.events.on('blur', () => {
      if (!this.isPaused && !this.isLevelFinished) {
        this.togglePause(true);
      }
    });

    // 14. Crear banner de Onboarding Tutorial si es Nivel 1 (T-34)
    if (this.levelId === 'nivel-1') {
      this.createTutorialOverlay();
    }

    // 15. Iniciar escena paralela de HUD
    this.scene.launch(SCENE_KEYS.Hud, { levelData });
  }

  private applyMapPhase(event: MapPhaseEvent): void {
    if (event.type === 'warning') {
      this.events.emit('hud:message', {
        text: `${event.phase.message} (${event.phase.atSec - this.mapPhaseDirector!.elapsedSec > 0 ? Math.ceil(event.phase.atSec - this.mapPhaseDirector!.elapsedSec) : 0}s)`,
        color: '#f1c40f',
      });
      getSound(this)?.playEmergencyAlarm();
      return;
    }
    if (event.type === 'deferred') {
      this.events.emit('hud:message', { text: '¡La transición del mapa espera a que la camilla quede libre!', color: '#f39c12' });
      return;
    }

    this.mapGrid = applyCellChanges(this.mapGrid.map((row) => row.join('')), event.changes)
      .map((row) => row.split(''));
    for (const change of event.changes) {
      const key = getCellKey(change.col, change.row);
      const { x, y } = cellToWorld(change.col, change.row);
      const previous = this.mapSprites.get(key);
      if (change.to === 'W') {
        const wall = this.obstacles.create(x, y, 'wall') as Phaser.Physics.Arcade.Sprite;
        wall.setDepth(1);
        wall.refreshBody();
        this.mapWallSprites.set(key, wall);
      } else if (change.to === '~') {
        previous?.setTint(0x2d8fb3);
      } else if (change.to === '.') {
        this.mapWallSprites.get(key)?.destroy();
        this.mapWallSprites.delete(key);
        previous?.clearTint();
      } else if (this.textures.exists(`station-${change.to}`)) {
        previous?.destroy();
        const station = this.add.image(x, y, `station-${change.to}`).setDepth(1);
        this.mapSprites.set(key, station);
        this.createDynamicStation(change.col, change.row, change.to, station);
      }
    }
    this.events.emit('map:phase-applied', { phaseId: event.phase.id });
    this.events.emit('hud:message', { text: event.phase.message, color: '#2ecc71' });
  }

  private createDynamicStation(
    col: number,
    row: number,
    char: string,
    sprite: Phaser.GameObjects.Image
  ): void {
    const key = getCellKey(col, row);
    if (this.interactables.has(key)) return;
    const cell = { col, row };
    let interactable: Interactable | undefined;
    if (char === 'N') {
      interactable = new Dispenser(cell, char);
    } else if (char === 'A') {
      const autoclave = new Autoclave(
        cell,
        () => this.events.emit('hud:message', { text: '¡Autoclave: instrumental esterilizado!', color: '#58d68d' }),
        () => this.events.emit('hud:message', { text: '¡Instrumental contaminado en autoclave!', color: '#e74c3c' })
      );
      this.autoclaves.push(autoclave);
      interactable = autoclave;
    } else if (char === 'Q') {
      const surgery = new SurgeryTable(
        cell,
        () => this.stretcher,
        () => getRoster(this).players.length,
        false,
        (patient) => this.handlePatientDischarge(patient)
      );
      this.surgeryTables.push(surgery);
      interactable = surgery;
    }
    if (interactable) {
      this.interactables.set(key, interactable);
      this.stationViews.set(key, new StationView(this, interactable, sprite, `station-${char}`));
      const body = this.obstacles.create(
        cellToWorld(col, row).x,
        cellToWorld(col, row).y,
        `station-${char}`
      ) as Phaser.Physics.Arcade.Sprite;
      body.setVisible(false);
      body.refreshBody();
    }
  }

  private createTutorialOverlay(): void {
    this.tutorialContainer = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT - 32).setDepth(20).setScrollFactor(0);
    const bg = this.add.graphics();
    bg.fillStyle(0x16243a, 0.9);
    bg.fillRoundedRect(-500, -22, 1000, 44, 8);
    bg.lineStyle(2, 0x2ec4b6, 0.8);
    bg.strokeRoundedRect(-500, -22, 1000, 44, 8);
    this.tutorialContainer.add(bg);

    this.tutorialText = this.add.text(0, 0, '① ¡Llegó un paciente! Ve a Triaje [R] y mantén USAR para asignarle cama.', {
      fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
      fontSize: '16px',
      color: '#e8f1ff',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    this.tutorialContainer.add(this.tutorialText);
  }

  private updateTutorial(): void {
    if (!this.tutorialContainer || !this.tutorialText) return;

    // Determinar paso de tutorial
    const active = this.spawner.activePatients;
    const hasDirtyBed = this.beds.some((b) => !b.isClean);
    const waitingTriage = active.some((p) => p.state === 'Esperando');
    const patientInBed = active.find((p) => p.state === 'EnTratamiento' || p.state === 'Triado');

    if (waitingTriage) {
      this.tutorialText.setText('① ¡Llegó un paciente! Ve a Triaje [R] y mantén USAR (X / Espacio) para asignarle cama.');
    } else if (patientInBed && patientInBed.ailment.id === 'herida') {
      this.tutorialText.setText('② HERIDA: Toma Gasas [G] (Z/J), procésalas en [K] para obtener Venda, y aplícala en su Cama [B].');
    } else if (hasDirtyBed) {
      this.tutorialText.setText('③ ¡CAMA SUCIA! Ve al Armario [M] por Sábanas y mantén USAR en la cama para limpiarla.');
    } else if (patientInBed && patientInBed.ailment.id === 'fiebre') {
      this.tutorialText.setText('④ FIEBRE: Toma un Vial en [P], prepáralo en [J] para obtener Jeringa y aplícala en su Cama.');
    } else if (patientInBed && patientInBed.ailment.id === 'fractura') {
      this.tutorialText.setText('⑤ FRACTURA: ¡Usa la Camilla [T] (Agarrar Z) para llevar al paciente a Rayos X [X]!');
    } else {
      this.tutorialText.setText('★ ¡Onboarding completado! Cura pacientes antes de que se agote su paciencia.');
    }
  }

  private handleEventStart(type: EventType): void {
    if (type === 'spill') {
      this.spawnRandomSpill();
    } else if (type === 'blackout') {
      this.electricPanels.forEach((p) => p.triggerBlackout());
      this.processStations.forEach((ps) => { ps.isDisabled = true; });
      this.blackoutGraphics.setVisible(true);
      this.events.emit('hud:message', {
        text: '¡APAGÓN! Máquinas apagadas. Repara el cuadro (U)',
        color: '#f39c12',
      });
    } else if (type === 'codeBlue') {
      const occupiedBed = this.beds.find((b) => b.isOccupied);
      if (occupiedBed) {
        this.codeBlueManager.start(occupiedBed);
        this.events.emit('hud:message', {
          text: '¡CÓDIGO AZUL! Paciente en paro. ¡Trae el desfibrilador (F)!',
          color: '#e74c3c',
        });
      } else {
        this.eventDirector.endEvent('codeBlue', false);
      }
    }
  }

  private spawnRandomSpill(): void {
    // Buscar celdas de suelo libres sin estaciones ni charcos
    const availableFloors = this.parsedLevel.floors.filter((f) => {
      const key = getCellKey(f.col, f.row);
      return !this.spills.has(key) && !this.interactables.has(key);
    });

    if (availableFloors.length === 0) return;

    const floor = availableFloors[Math.floor(Math.random() * availableFloors.length)]!;
    this.spawnSpillAt(floor);
  }

  private spawnSpillAt(cell: GridPos, ownerTag?: string, isDerived = false): void {
    const key = getCellKey(cell.col, cell.row);
    if (this.spills.has(key) || this.interactables.has(key)) return;
    const { x, y } = cellToWorld(cell.col, cell.row);

    const sprite = this.add.image(x, y, 'spill-puddle').setDepth(0.8);
    if (!isDerived) {
      this.spillPlanner?.registerSource(cell);
    }
    const spill = new Spill(cell, () => {
      sprite.destroy();
      const view = this.stationViews.get(key);
      if (view) {
        view.destroy();
        this.stationViews.delete(key);
      }
      this.spills.delete(key);
      this.interactables.delete(key);
      this.spillPlanner?.removeSpill(cell);
      if (!ownerTag && !isDerived) {
        this.eventDirector.endEvent('spill', true);
      }
      this.events.emit('hud:message', {
        text: '¡Derrame limpiado con mopa!',
        color: '#2ecc71',
      });
    });

    this.spills.set(key, { spill, sprite, ownerTag });
    this.interactables.set(key, spill);
    const view = new StationView(this, spill, sprite, 'spill-puddle');
    this.stationViews.set(key, view);

    this.events.emit('hud:message', {
      text: '¡Derrame en el suelo! Cuidado con resbalar, usa la mopa (M)',
      color: '#3498db',
    });
  }

  private createPauseOverlay(): void {
    this.pauseContainer = this.add.container(0, 0).setDepth(50).setVisible(false).setScrollFactor(0);

    // Telón translúcido
    const bg = this.add.graphics();
    bg.fillStyle(0x0e1726, 0.85);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.pauseContainer.add(bg);

    // Título
    const title = this.add.text(GAME_WIDTH / 2, 170, 'PAUSA', {
      fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
      fontSize: '56px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    this.pauseContainer.add(title);

    // Banner de desconexión (T-31)
    this.disconnectBannerText = this.add.text(GAME_WIDTH / 2, 250, '', {
      fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
      fontSize: '22px',
      color: '#ff5a5f',
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5).setVisible(false);
    this.pauseContainer.add(this.disconnectBannerText);

    // Opciones
    this.pauseOptionLabels = this.pauseOptions.map((opt, idx) => {
      const txt = this.add.text(GAME_WIDTH / 2, 340 + idx * 60, opt, {
        fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
        fontSize: '28px',
        color: idx === 0 ? '#2ec4b6' : '#ffffff',
        fontStyle: 'bold',
      }).setOrigin(0.5);
      this.pauseContainer.add(txt);
      return txt;
    });
  }

  private togglePause(forceState?: boolean): void {
    this.isPaused = forceState !== undefined ? forceState : !this.isPaused;
    this.pauseContainer.setVisible(this.isPaused);
    if (this.isPaused) {
      this.pauseSelectedIndex = 0;
      this.updatePauseLabels();
    }
  }

  private updatePauseLabels(): void {
    this.pauseOptionLabels.forEach((label, idx) => {
      const selected = idx === this.pauseSelectedIndex;
      label.setColor(selected ? '#2ec4b6' : '#ffffff');
      label.setScale(selected ? 1.15 : 1);
    });
  }

  private handlePatientDischarge(patient: import('../patients/Patient').Patient, _bed?: Bed): void {
    const points = this.scoreTracker.addDischarge(patient);
    let totalPoints = points;
    if (this.comboTracker) {
      const mult = this.comboTracker.registerDischarge();
      const extra = Math.round(points * (mult - 1));
      if (extra > 0) {
        this.scoreTracker.addPoints(extra);
        totalPoints += extra;
      }
      this.events.emit('hud:combo', { multiplier: this.comboTracker.multiplier });
    }
    getSound(this)?.playDischarge();
    const stars = this.scoreTracker.getStars(this.parsedLevel.data.stars);
    this.events.emit('hud:score', { score: this.scoreTracker.score, stars });
    this.events.emit('hud:message', {
      text: `¡Paciente dado de alta! +${totalPoints} pts`,
      color: '#2ecc71',
    });

    const view = this.patientViews.get(patient.id);
    if (view) {
      spawnConfetti(this, view.x, view.y, 18);
      spawnFloatingText(this, view.x, view.y, `+${totalPoints}`, '#2ecc71');
    }
    this.grantSurvivorXp(patient.isSevere ? 95 : 60);
    if (view && this.parsedLevel.exits.length > 0) {
      const exitPos = cellToWorld(this.parsedLevel.exits[0]!.col, this.parsedLevel.exits[0]!.row);
      view.walkToExit(exitPos, () => {
        this.patientViews.delete(patient.id);
        this.spawner.removePatient(patient.id);
      });
    } else {
      view?.destroy();
      this.patientViews.delete(patient.id);
      this.spawner.removePatient(patient.id);
    }
  }

  update(_time: number, delta: number): void {
    if (this.isLevelFinished) return;

    if (this.isUpgradeDraftOpen) {
      this.players.forEach((p) => {
        const b = p.body as Phaser.Physics.Arcade.Body | undefined;
        b?.setVelocity(0, 0);
      });
      const sb = this.stretcher?.body as Phaser.Physics.Arcade.Body | undefined;
      sb?.setVelocity(0, 0);
      return;
    }

    const deltaSec = delta / 1000;
    const input = getInput(this);
    input.update();

    // Progresión estilo Vampire Survivors (XP, mejoras periódicas, auto-desfibrilador)
    const survTick = this.survivorProgression.tick(deltaSec);
    if (survTick.triggerAutoHeal) {
      const pct = this.survivorProgression.getAutoHealPercent();
      for (const bed of this.beds) {
        if (bed.patient && (bed.patient.state === 'EnCama' || bed.patient.state === 'EnTratamiento')) {
          bed.patient.currentPatienceSec = Math.min(
            bed.patient.maxPatienceSec,
            bed.patient.currentPatienceSec + bed.patient.maxPatienceSec * pct
          );
          const pos = cellToWorld(bed.cell.col, bed.cell.row);
          spawnFloatingText(this, pos.x, pos.y - 24, '⚡ +Paciencia', '#ffc857');
        }
      }
    }
    if (survTick.triggerTimedDraft && !this.isUpgradeDraftOpen) {
      this.openUpgradeDraft();
      return;
    }
    this.corpseManager.tick(deltaSec);
    this.disposalStations.forEach((d) => d.update(deltaSec));
    const snap = this.survivorProgression.getSnapshot();
    this.events.emit('hud:survivor', {
      level: snap.level,
      xp: snap.xp,
      xpToNext: snap.xpToNext,
      nextDraftInSec: snap.nextDraftInSec,
      corpsesOnFloor: this.corpseManager.getUncarriedCount(),
      maxCorpseCarry: snap.maxCorpseCarry,
    });

    // Actualizar autoclaves (MEC-04 / T-25)
    this.autoclaves.forEach((a) => a.update(deltaSec));

    // Actualizar emergencias (MEC-05 / T-27 / T-29 / T-30)
    this.eventDirector.update(deltaSec);
    this.electricPanels.forEach((p) => p.update(deltaSec));
    this.codeBlueManager.update(deltaSec, getRoster(this).players.length);
    this.trashBins.forEach((b) => b.tick(deltaSec));

    // Deterioro con el tiempo (Fase 10, MEC-09)
    if (this.decaySystem) {
      const slots: DecaySlot[] = [];
      for (const p of this.players.values()) {
        slots.push({
          containerKind: 'hands',
          getItem: () => p.carriedItem,
          setItem: (next) => {
            p.carriedItem = next;
          },
        });
      }
      for (const c of this.counters) {
        slots.push({
          containerKind: 'counter',
          getItem: () => c.storedItem,
          setItem: (next) => {
            c.storedItem = next;
          },
        });
      }
      for (const f of this.fridges) {
        slots.push({
          containerKind: 'fridge',
          getItem: () => f.storedItem,
          setItem: (next) => {
            f.storedItem = next;
          },
        });
      }
      this.decaySystem.tick(deltaSec, slots);
    }

    if (this.effectiveDecay?.dirtyBeds) {
      const decayCfg = getDecayConfig();
      this.beds.forEach((b) => b.tickDirty(deltaSec, true, decayCfg));
    }

    if (this.spillPlanner) {
      const res = this.spillPlanner.tick(deltaSec, (cell) => {
        const ch = this.mapGrid[cell.row]?.[cell.col];
        const cellKey = getCellKey(cell.col, cell.row);
        if (ch !== '.' || this.spills.has(cellKey) || this.interactables.has(cellKey)) return false;
        for (const p of this.players.values()) {
          const pc = worldToCell(p.x, p.y);
          if (pc.col === cell.col && pc.row === cell.row) return false;
        }
        return !this.stretcher.isAdjacentToCell(cell);
      });
      for (const [cellKey, scale] of res.scales) {
        const entry = this.spills.get(cellKey);
        if (entry && !entry.spill.isCleaning) {
          entry.sprite.setScale(scale);
        }
      }
      for (const next of res.newSpills) {
        this.spawnSpillAt(next.cell, undefined, true);
      }
    }

    // Actualizar Onboarding Tutorial en Nivel 1 (T-34)
    this.updateTutorial();

    // Comprobar si algún jugador resbala en un charco de derrame (T-28)
    for (const player of this.players.values()) {
      for (const { spill } of this.spills.values()) {
        const spillPos = cellToWorld(spill.cell.col, spill.cell.row);
        if (Math.hypot(player.x - spillPos.x, player.y - spillPos.y) < 28) {
          spill.checkPlayerSlip(player);
        }
      }
    }

    // Comprobar asistencia en Código Azul junto a la cama (T-30)
    if (this.codeBlueManager.isCodeBlueActive && this.codeBlueManager.targetBed) {
      const targetBed = this.codeBlueManager.targetBed;
      const targetPos = cellToWorld(targetBed.cell.col, targetBed.cell.row);
      let hasDefib = false;

      for (const player of this.players.values()) {
        const dist = Math.hypot(player.x - targetPos.x, player.y - targetPos.y);
        if (dist < 80 && player.carriedItem?.type === 'desfibrilador') {
          hasDefib = true;
        }
      }
      this.codeBlueManager.setDefibrillatorPresent(hasDefib);

      for (const slot of getRoster(this).players) {
        const frame = input.read(slot.deviceId);
        const player = this.players.get(slot.deviceId);
        if (player) {
          const dist = Math.hypot(player.x - targetPos.x, player.y - targetPos.y);
          if (dist < 80 && frame.use) {
            this.codeBlueManager.addParticipant(slot.deviceId);
          } else {
            this.codeBlueManager.removeParticipant(slot.deviceId);
          }
        }
      }

      targetBed.hasCodeBlue = true;
      targetBed.codeBlueWorkers = this.codeBlueManager.participatingPlayerIds.size;
      targetBed.codeBlueRequiredWorkers = getRoster(this).players.length > 1 ? 2 : 1;
      targetBed.codeBlueProgress = this.codeBlueManager.treatmentProgress;
    } else {
      for (const bed of this.beds) {
        bed.hasCodeBlue = false;
      }
    }

    // Renderizar oscuridad de apagón si está activo (T-29)
    const isBlackout = this.electricPanels.some((p) => p.isBlackoutActive);
    if (isBlackout) {
      this.processStations.forEach((ps) => { ps.isDisabled = true; });
      this.blackoutGraphics.setVisible(true);
      this.blackoutGraphics.clear();
      this.blackoutGraphics.fillStyle(0x050a14, 0.94);
      this.blackoutGraphics.fillRect(0, 0, this.levelWidth, GAME_HEIGHT);
    } else {
      this.processStations.forEach((ps) => { ps.isDisabled = false; });
      this.blackoutGraphics.setVisible(false);
    }

    // Actualizar vistas visuales de estaciones (T-43..T-47)
    for (const view of this.stationViews.values()) {
      view.update(deltaSec);
    }

    // Gestión del menú de pausa cuando el juego está pausado
    if (this.isPaused) {
      let dy = 0;
      let confirm = false;
      let toggle = false;

      for (const d of input.getDevices()) {
        const f = input.read(d.id);
        const prev = this.prevPauseY.get(d.id) ?? 0;
        if (Math.abs(f.moveY) > 0.5 && Math.abs(prev) <= 0.5) {
          dy = Math.sign(f.moveY);
        }
        this.prevPauseY.set(d.id, f.moveY);

        if (f.grabPressed) confirm = true;
        if (f.pausePressed) toggle = true;
      }

      if (dy) {
        this.pauseSelectedIndex = Phaser.Math.Wrap(this.pauseSelectedIndex + dy, 0, this.pauseOptions.length);
        this.updatePauseLabels();
        getSound(this)?.playMenuMove();
      }

      if (toggle) {
        this.togglePause(false);
        return;
      }

      for (const event of this.mapPhaseDirector?.update(deltaSec, (phase) => {
        const changesCamilla = phase.changes.some((change) => change.to === 'W' &&
          this.stretcher && this.stretcher.isAdjacentToCell(change));
        return !changesCamilla;
      }) ?? []) {
        this.applyMapPhase(event);
      }

      if (confirm) {
        getSound(this)?.playMenuSelect();
        if (this.pauseSelectedIndex === 0) {
          this.togglePause(false);
        } else if (this.pauseSelectedIndex === 1) {
          this.unsubDisconnect?.();
          this.scene.stop(SCENE_KEYS.Hud);
          this.scene.restart({ levelId: this.levelId });
        } else {
          this.unsubDisconnect?.();
          this.scene.stop(SCENE_KEYS.Hud);
          this.scene.start(SCENE_KEYS.Menu);
        }
      }
      return;
    }

    // 1. Temporizador de nivel (o Turno Infinito)
    if (this.endlessDirector) {
      this.endlessDirector.tick(deltaSec);
      this.remainingSec = this.endlessDirector.elapsedSec;
      this.events.emit('hud:time', { remainingSec: this.remainingSec });
    } else {
      this.remainingSec = Math.max(0, this.remainingSec - deltaSec);
      this.events.emit('hud:time', { remainingSec: this.remainingSec });
      if (this.remainingSec <= 0) {
        this.finishLevel();
        return;
      }
    }

    this.events.emit('hud:mode', {
      practice: this.effectiveMods.practice,
      endless: this.effectiveMods.endless,
      lives: this.endlessDirector?.lives,
    });

    // 2. Generación y actualización de pacientes
    const freezePatience =
      this.effectiveMods.practice || this.panicButtons.some((b) => b.activeFreezeSec > 0);
    const spawnerDt = freezePatience
      ? 0
      : deltaSec * this.survivorProgression.getPatienceDrainMultiplier();
    const newPatient = this.spawner.update(spawnerDt);
    if (newPatient && this.parsedLevel.doors.length > 0) {
      const doorCell = this.parsedLevel.doors[0]!;
      const { x, y } = cellToWorld(doorCell.col, doorCell.row);
      const isAlien = this.parsedLevel.data.theme === 'espacio';
      const view = new PatientView(this, x, y, newPatient, this.effectiveOrderCards, isAlien);
      this.patientViews.set(newPatient.id, view);
    }

    // Actualizar vistas de pacientes y comprobar si se perdieron
    for (const patient of [...this.spawner.activePatients]) {
      const view = this.patientViews.get(patient.id);
      if (view) {
        view.updateView();
      }

      if (patient.state === 'Perdido') {
        // Mejora Pócima de Lázaro: probabilidad de revivir automáticamente
        if (Math.random() < this.survivorProgression.getReviveChance()) {
          patient.state = patient.assignedBedCell ? 'EnCama' : 'Esperando';
          patient.currentPatienceSec = patient.maxPatienceSec * 0.45;
          if (view) {
            spawnFloatingText(this, view.x, view.y - 24, '🧪 ¡REVIVIDO!', '#2ecc71');
            spawnConfetti(this, view.x, view.y, 12);
          }
          this.events.emit('hud:message', { text: '🧪 ¡Pócima de Lázaro salvó a un paciente!', color: '#2ecc71' });
          continue;
        }

        this.scoreTracker.addPatientLost();
        this.comboTracker?.reset();
        if (this.comboTracker) this.events.emit('hud:combo', { multiplier: 1 });
        shakeCamera(this, 0.005, 160);
        const stars = this.scoreTracker.getStars(this.parsedLevel.data.stars);
        getSound(this)?.playPatientLost();
        this.events.emit('hud:score', { score: this.scoreTracker.score, stars });
        const disposalName = getDisposalLabel(getDisposalModeForTheme(this.currentTheme));
        this.events.emit('hud:message', {
          text: `💀 ¡Paciente fallecido! Recógelo [E] y llévalo a ${disposalName}`,
          color: '#e74c3c',
        });

        if (this.endlessDirector?.loseLife()) {
          this.finishLevel();
          return;
        }

        const corpsePos = view
          ? { x: view.x, y: view.y }
          : patient.assignedBedCell
            ? cellToWorld(patient.assignedBedCell.col, patient.assignedBedCell.row)
            : cellToWorld(this.parsedLevel.doors[0]?.col ?? 1, this.parsedLevel.doors[0]?.row ?? 1);

        if (patient.assignedBedCell) {
          const bed = this.beds.find((b) => b.cell.col === patient.assignedBedCell?.col && b.cell.row === patient.assignedBedCell?.row);
          bed?.releasePatient(true);
        }

        this.spawnPersistentCorpse(
          corpsePos.x,
          corpsePos.y,
          patient.ailment.name,
          this.currentTheme === 'espacio',
          patient.assignedBedCell
        );

        view?.destroy();
        this.patientViews.delete(patient.id);
        this.spawner.removePatient(patient.id);
      }
    }

    // Emitir tickets de pedidos al HUD
    const tickets = this.spawner.activePatients.map((p) => ({
      id: p.id,
      ailmentName: p.ailment.name,
      patienceRatio: p.patienceRatio,
      bedText: p.assignedBedCell ? `Cama (${p.assignedBedCell.col},${p.assignedBedCell.row})` : 'En espera',
      isSevere: p.isSevere,
      steps: this.effectiveOrderCards ? getOrderSteps(p) : undefined,
    }));
    this.events.emit('hud:orders', { tickets });

    // Comprobar si el paciente en camilla se perdió por falta de paciencia
    if (this.stretcher.patient?.state === 'Perdido') {
      const lost = this.stretcher.releasePatient()!;
      this.scoreTracker.addPatientLost();
      const stars = this.scoreTracker.getStars(this.parsedLevel.data.stars);
      this.events.emit('hud:score', { score: this.scoreTracker.score, stars });
      this.events.emit('hud:message', { text: '¡Paciente en camilla perdido! -50 pts', color: '#e74c3c' });

      if (lost.assignedBedCell) {
        const bed = this.beds.find((b) => b.cell.col === lost.assignedBedCell?.col && b.cell.row === lost.assignedBedCell?.row);
        bed?.releasePatient(false);
      }
      this.spawnPersistentCorpse(
        this.stretcher.x,
        this.stretcher.y,
        lost.ailment.name,
        this.currentTheme === 'espacio',
        null
      );

      const view = this.patientViews.get(lost.id);
      view?.destroy();
      this.patientViews.delete(lost.id);
      this.spawner.removePatient(lost.id);
    }

    // 2c. NPCs torpes (Fase 9)
    const activePlayers = [...this.players.values()];
    this.npcDirector?.update(deltaSec, activePlayers, this.stretcher);

    // 2d. Escenario móvil (Fase 11, MEC-10)
    if (this.effectiveMovingStage.platforms || this.effectiveMovingStage.conveyors || this.effectiveMovingStage.gates) {
      this.updateMovingStage(deltaSec, activePlayers);
    }

    // 2e. Habilidades locas, Portales, Combo y Mods (Fases 12-14)
    this.updateCrazyAndMods(deltaSec, activePlayers);

    // 3. Jugadores e interacción
    this.targetHighlights.clear();
    let activeHint = '';
    const inputFrames = new Map<string, import('../input/types').InputFrame>();

    for (const slot of getRoster(this).players) {
      const frame = input.read(slot.deviceId);
      inputFrames.set(slot.deviceId, frame);
      const player = this.players.get(slot.deviceId);
      if (!player) continue;

      if (frame.pausePressed) {
        this.togglePause(true);
        return;
      }

      const playerCell = worldToCell(player.x, player.y);
      const onWater = this.mapGrid[playerCell.row]?.[playerCell.col] === '~';
      const itemSpeed = player.carriedItem?.definition.isHeavy ? 0.7 : 1;
      const pState = this.playerPowerUps.get(slot.deviceId);
      const rushSpeed = this.mutatorDirector?.active === 'rush_hour' ? CONFIG.crazy.mutator.rushSpeedMultiplier : 1;
      player.speedMultiplier =
        itemSpeed *
        (onWater ? WATER_SPEED_MULTIPLIER : 1) *
        (pState?.getSpeedMultiplier() ?? 1) *
        rushSpeed *
        this.survivorProgression.getSpeedMultiplier();
      if (this.survivorProgression.isSlipImmune() && player.slipTimer > 0) {
        player.slipTimer = 0;
      }
      // Imán de suministros (Vampire Survivors): atrae ítems del suelo hacia el jugador
      const magnetRadius = this.survivorProgression.getMagnetRadius();
      if (magnetRadius > 0 && !player.hasItem()) {
        for (const fi of this.floorItems) {
          const dx = player.x - fi.sprite.x;
          const dy = player.y - fi.sprite.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 8 && dist <= magnetRadius) {
            fi.sprite.x += (dx / dist) * 260 * deltaSec;
            fi.sprite.y += (dy / dist) * 260 * deltaSec;
          }
        }
      }
      if (pState?.isDashCooldownIgnored()) {
        player.dashCooldown = 0;
      }
      if (frame.dashPressed && pState?.consumeSwap() && activePlayers.length > 0) {
        const others = activePlayers.filter((o) => o !== player);
        const target = others.sort((a, b) => Math.hypot(b.x - player.x, b.y - player.y) - Math.hypot(a.x - player.x, a.y - player.y))[0];
        if (target) {
          const ox = player.x;
          const oy = player.y;
          player.setPosition(target.x, target.y);
          target.setPosition(ox, oy);
          spawnConfetti(this, player.x, player.y, 10);
          spawnConfetti(this, target.x, target.y, 10);
          getSound(this)?.playDash();
        }
      }
      player.updatePlayer(frame, delta);

      const targetCell = getFacingCell(player);
      const key = getCellKey(targetCell.col, targetCell.row);
      const interactable = this.interactables.get(key);

      const { x, y } = cellToWorld(targetCell.col, targetCell.row, false);
      let strokeColor = slot.color;
      if (interactable) {
        const can = interactable.canInteract ? interactable.canInteract({ player, cell: targetCell }) : true;
        // T-46: El contorno resaltado pasa de cian a gris cuando canInteract es falso
        strokeColor = can ? 0x2ec4b6 : 0x7f8c8d;
        if (slot.index === 0 && !activeHint) {
          activeHint = getInteractHint(interactable, player);
        }
      }
      this.targetHighlights.lineStyle(2, strokeColor, 0.6);
      this.targetHighlights.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);

      const isNearStretcher = this.stretcher.isAdjacentToWorld(player.x, player.y);
      const npcTarget = this.npcDirector?.findNpcInCell(targetCell);

      // Lanzar ítems (T-83) si crazy.throw está activo
      let threwThisFrame = false;
      if (this.effectiveCrazy.throw && player.hasItem() && !isNearStretcher) {
        if (frame.grab) {
          this.grabHoldTimers.set(slot.deviceId, (this.grabHoldTimers.get(slot.deviceId) ?? 0) + deltaSec);
        } else if (this.grabHoldTimers.has(slot.deviceId)) {
          const held = this.grabHoldTimers.get(slot.deviceId) ?? 0;
          this.grabHoldTimers.delete(slot.deviceId);
          if (held >= CONFIG.crazy.throw.holdSec) {
            const thrown = player.drop();
            if (thrown) {
              const spr = this.add.image(player.x, player.y - 10, thrown.textureKey).setDisplaySize(32, 32).setDepth(18);
              const logic = new ThrownItem(
                thrown,
                slot.deviceId,
                player.x,
                player.y,
                player.facing.x,
                player.facing.y,
                CONFIG.crazy.throw,
              );
              this.thrownItems.push({ logic, sprite: spr });
              getSound(this)?.playDash();
              threwThisFrame = true;
            }
          }
        } else {
          this.grabHoldTimers.delete(slot.deviceId);
        }
      }

      // Recoger cadáveres persistentes (apilables según mejora Carretilla de Cadáveres)
      const isFacingDisposal = (interactable as { type?: string } | undefined)?.type === 'W';
      if (frame.grabPressed && !isFacingDisposal && !player.hasItem() && !isNearStretcher) {
        const picked = this.corpseManager.pickUpNear(
          slot.deviceId,
          player.x,
          player.y,
          this.survivorProgression.getMaxCorpseCarry(),
          76
        );
        if (picked) {
          getSound(this)?.playPickup();
          const count = this.corpseManager.getCarriedCount(slot.deviceId);
          const cap = this.survivorProgression.getMaxCorpseCarry();
          spawnFloatingText(this, player.x, player.y - 30, `💀 x${count}/${cap}`, '#ff5a5f');
          continue;
        }
      }

      // Recoger ítems del suelo con GRAB si manos vacías
      if (frame.grabPressed && !player.hasItem() && !isNearStretcher) {
        const fiIdx = this.floorItems.findIndex((fi) => Math.hypot(fi.sprite.x - player.x, fi.sprite.y - player.y) < 42);
        if (fiIdx >= 0) {
          const fi = this.floorItems[fiIdx]!;
          if (player.pickUp(fi.item)) {
            fi.sprite.destroy();
            this.floorItems.splice(fiIdx, 1);
            continue;
          }
        }
      }

      // Enganche / desenganche de camilla con GRAB
      if (threwThisFrame) {
        // ya lanzado
      } else if (frame.grabPressed && isNearStretcher && !player.hasItem()) {
        this.stretcher.toggleAttachPlayer(player);
      } else if (npcTarget) {
        if (frame.grabPressed) {
          npcTarget.handleGrab(player);
        }
        if (frame.use) {
          this.npcDirector?.handleUseHold(npcTarget, player, deltaSec, activePlayers);
        }
        if (frame.useReleased) {
          npcTarget.handleUseEnd();
        }
      } else if (interactable) {
        const ctx = { player, cell: targetCell };

        if (frame.grabPressed) {
          const res = interactable.onGrab?.(ctx);
          if (res === false) {
            // T-46 / DEC-023: Acción inválida rechazada
            const view = this.stationViews.get(key);
            view?.rejectInteraction();
            if (player.carriedItem?.type === 'residuo' && (interactable as { type?: string }).type === 'B') {
              this.events.emit('hud:message', { text: '¡Material caducado!', color: '#e74c3c' });
            }
          }
        }

        if (frame.usePressed) {
          interactable.onUseStart?.(ctx);
        }

        if (frame.use) {
          const rushProc = this.mutatorDirector?.active === 'rush_hour' ? CONFIG.crazy.mutator.rushProcessMultiplier : 1;
          const itype = (interactable as { type?: string }).type ?? '';
          const cleanMult =
            itype === 'spill' || (itype === 'B' && (interactable as { isDirty?: boolean }).isDirty)
              ? this.survivorProgression.getCleanSpeedMultiplier()
              : 1;
          const pMult =
            (pState?.getProcessMultiplier() ?? 1) *
            rushProc *
            this.survivorProgression.getCraftSpeedMultiplier() *
            cleanMult;
          interactable.onUseHold?.(ctx, deltaSec * pMult);
        }

        if (frame.useReleased) {
          interactable.onUseEnd?.(ctx);
        }
      }

      // Carga / descarga de pacientes en camilla con USE mantenido
      if (isNearStretcher && frame.use) {
        if (!this.stretcher.isOccupied) {
          // Buscar paciente grave esperando cerca
          const severePatient = this.spawner.activePatients.find(
            (p) => p.isSevere && (p.state === 'Esperando' || p.state === 'Triado')
          );
          if (severePatient) {
            const completed = this.stretcher.transferTimer.advance(deltaSec);
            this.stretcher.renderTransferProgress(this.stretcher.transferTimer.progress);
            if (completed) {
              this.stretcher.transferTimer.reset();
              this.stretcher.clearTransferProgress();
              this.stretcher.loadPatient(severePatient);
              this.events.emit('hud:message', { text: '¡Paciente cargado en camilla!', color: '#2ec4b6' });
            }
          }
        } else {
          // Camilla ocupada: buscar cama limpia o asignada al mismo paciente para transferir
          const stretcherPatient = this.stretcher.patient;
          const adjacentBed = this.beds.find(
            (b) =>
              this.stretcher.isAdjacentToCell(b.cell) &&
              (b.isClean || b.patient === stretcherPatient)
          );
          if (adjacentBed && stretcherPatient) {
            const completed = this.stretcher.transferTimer.advance(deltaSec);
            this.stretcher.renderTransferProgress(this.stretcher.transferTimer.progress);
            if (completed) {
              this.stretcher.transferTimer.reset();
              this.stretcher.clearTransferProgress();
              // Si tenía otra cama reservada distinta, liberarla limpia
              const prevBed = this.beds.find(
                (b) => b !== adjacentBed && b.patient === stretcherPatient
              );
              prevBed?.releasePatient(false);
              this.stretcher.unloadToBed(adjacentBed);
              this.events.emit('hud:message', {
                text: `¡Paciente transferido a cama (${adjacentBed.cell.col}, ${adjacentBed.cell.row})!`,
                color: '#2ecc71',
              });
            }
          }
        }
      } else if (isNearStretcher && frame.useReleased) {
        this.stretcher.transferTimer.reset();
        this.stretcher.clearTransferProgress();
      }
    }

    // 4. Actualización física y arrastre de la camilla cooperativa (T-21)
    this.syncCorpseViews();
    const p1 = Array.from(this.players.values()).find((p) => p.slot.index === 0);
    if (p1) {
      const carriedCorpses = this.corpseManager.getCarriedCount(p1.slot.deviceId);
      if (carriedCorpses > 0) {
        const disposalName = getDisposalLabel(getDisposalModeForTheme(this.currentTheme));
        activeHint = `💀 Llevando ${carriedCorpses}/${this.survivorProgression.getMaxCorpseCarry()} cadáver(es) · llévalo a ${disposalName} [W] y pulsa [E]`;
      } else if (this.stretcher.isAttached(p1)) {
        const orientLabel = this.stretcher.orientation === 'horizontal' ? 'Horizontal' : 'Vertical';
        activeHint = `Camilla (${orientLabel}) · [Espacio/B] Rotar · [E] Soltar · [F] Cargar/Descargar`;
      }
    }
    this.hintText.setText(activeHint).setVisible(activeHint.length > 0);
    this.stretcher.updateStretcher(
      inputFrames,
      this.players,
      getRoster(this).players.length,
      deltaSec,
      (halfW, halfH) => this.canStretcherFit(halfW, halfH)
    );
  }

  private installDisposalStationIfMissing(theme: LevelTheme, levelCols: number): void {
    const mode = getDisposalModeForTheme(theme);
    // Buscar una pared en la fila 0 cuya celda inferior (fila 1) sea transitable
    let chosenCol = -1;
    for (let c = levelCols - 2; c >= 1; c--) {
      const topChar = this.mapGrid[0]?.[c];
      const belowChar = this.mapGrid[1]?.[c];
      if (topChar === '#' && belowChar && belowChar !== '#' && belowChar !== '_') {
        chosenCol = c;
        break;
      }
    }
    if (chosenCol < 0) return;

    const cell: GridPos = { col: chosenCol, row: 0 };
    const key = getCellKey(cell.col, cell.row);
    const oldWall = this.mapWallSprites.get(key);
    if (oldWall) {
      this.obstacles.remove(oldWall, true, true);
      this.mapWallSprites.delete(key);
    }

    const { x, y } = cellToWorld(cell.col, cell.row);
    const texKey = `station-W-${mode}`;
    const spr = this.obstacles.create(
      x,
      y,
      this.textures.exists(texKey) ? texKey : 'station-W'
    ) as Phaser.Physics.Arcade.Sprite;
    spr.setDepth(1);
    spr.refreshBody();

    this.add.text(x + 21, y + 21, 'W', {
      fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
      fontSize: '11px',
      color: '#ffffff',
      fontStyle: 'bold',
      backgroundColor: '#0e1726',
      padding: { x: 2, y: 0 },
    }).setOrigin(0.5).setDepth(2).setAlpha(0.85);

    const tagText = mode === 'airlock' ? '🚀 ESPACIO' : mode === 'lava' ? '🌋 LAVA' : '🔥 CREMAR';
    this.add.text(x, y - 22, tagText, {
      fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
      fontSize: '10px',
      color: '#ffc857',
      backgroundColor: '#0e1726',
      padding: { x: 3, y: 1 },
      fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(3);

    const station = new DisposalStation(
      cell,
      mode,
      (deviceId) => this.corpseManager.getCarriedCount(deviceId),
      (deviceId, stCell, stMode) => this.handleDisposeCorpses(deviceId, stCell, stMode)
    );
    this.disposalStations.push(station);
    this.interactables.set(key, station);
    this.stationViews.set(key, new StationView(this, station, spr, 'station-W'));
  }

  private grantSurvivorXp(baseXp: number): void {
    const leveledUp = this.survivorProgression.addXp(baseXp);
    if (leveledUp && !this.isUpgradeDraftOpen) {
      this.openUpgradeDraft();
    }
  }

  private openUpgradeDraft(): void {
    const choices = this.survivorProgression.rollChoices(3);
    if (choices.length === 0) {
      this.survivorProgression.pendingDrafts = 0;
      this.isUpgradeDraftOpen = false;
      return;
    }
    this.isUpgradeDraftOpen = true;
    const snap = this.survivorProgression.getSnapshot();
    this.events.emit('hud:upgrade-draft', {
      level: snap.level,
      choices,
      ranks: snap.ranks,
    });
  }

  private spawnPersistentCorpse(
    x: number,
    y: number,
    ailmentName: string,
    isAlien: boolean,
    bedCell: GridPos | null
  ): void {
    const corpse = this.corpseManager.spawn(x, y, ailmentName, isAlien, bedCell);
    const tex = isAlien ? 'corpse-alien' : 'corpse-human';
    const sprite = this.add
      .image(x, y, this.textures.exists(tex) ? tex : 'patient-grave')
      .setDepth(9.5);
    const label = this.add
      .text(x, y - 24, '💀 [E]', {
        fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
        fontSize: '11px',
        color: '#ff5a5f',
        backgroundColor: '#0e1726',
        padding: { x: 3, y: 1 },
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(14);
    this.corpseViews.set(corpse.id, { sprite, label });
  }

  private syncCorpseViews(): void {
    const stackCounters = new Map<string, number>();
    for (const corpse of this.corpseManager.getAll()) {
      const view = this.corpseViews.get(corpse.id);
      if (!view) continue;
      if (corpse.carriedByDeviceId) {
        const player = this.players.get(corpse.carriedByDeviceId);
        if (player) {
          const stackIdx = stackCounters.get(corpse.carriedByDeviceId) ?? 0;
          stackCounters.set(corpse.carriedByDeviceId, stackIdx + 1);
          const cy = player.y - 24 - stackIdx * 12;
          corpse.x = player.x;
          corpse.y = cy;
          view.sprite.setPosition(player.x, cy).setDepth(14 + stackIdx);
          view.label.setVisible(false);
        }
      } else {
        view.sprite.setPosition(corpse.x, corpse.y).setDepth(9.5);
        view.label.setPosition(corpse.x, corpse.y - 24).setVisible(true);
      }
    }
  }

  private handleDisposeCorpses(deviceId: string, cell: GridPos, mode: DisposalMode): number {
    const disposed = this.corpseManager.disposeCarried(deviceId);
    if (disposed.length === 0) return 0;

    const stPos = cellToWorld(cell.col, cell.row);
    const bonus = this.survivorProgression.getDisposalBonus();
    const totalPts = disposed.length * (50 + bonus.points);
    const totalXp = disposed.length * (45 + bonus.xp);

    this.scoreTracker.addPoints(totalPts);
    const stars = this.scoreTracker.getStars(this.parsedLevel.data.stars);
    this.events.emit('hud:score', { score: this.scoreTracker.score, stars });
    getSound(this)?.playDischarge();
    shakeCamera(this, 0.004, 140);

    const msg =
      mode === 'airlock'
        ? `🚀 ¡${disposed.length} al espacio! +${totalPts} pts`
        : mode === 'lava'
          ? `🌋 ¡${disposed.length} a la lava! +${totalPts} pts`
          : `🔥 ¡${disposed.length} cremado(s)! +${totalPts} pts`;
    spawnFloatingText(this, stPos.x, stPos.y + 18, msg, '#ffc857');
    spawnConfetti(this, stPos.x, stPos.y, 16);
    this.events.emit('hud:message', { text: msg, color: '#ffc857' });

    for (const c of disposed) {
      const view = this.corpseViews.get(c.id);
      this.corpseViews.delete(c.id);
      if (view) {
        view.label.destroy();
        if (mode === 'airlock') {
          this.tweens.add({
            targets: view.sprite,
            x: stPos.x + (Math.random() - 0.5) * 60,
            y: stPos.y - 130,
            angle: 720,
            scale: 0.1,
            alpha: 0,
            duration: 750,
            ease: 'Cubic.easeIn',
            onComplete: () => view.sprite.destroy(),
          });
        } else {
          view.sprite.setTint(0xff5722);
          this.tweens.add({
            targets: view.sprite,
            x: stPos.x,
            y: stPos.y,
            scale: 0.15,
            alpha: 0,
            duration: 420,
            ease: 'Quad.easeIn',
            onComplete: () => view.sprite.destroy(),
          });
        }
      }
    }

    this.grantSurvivorXp(totalXp);
    return disposed.length;
  }

  private canStretcherFit(halfW: number, halfH: number): boolean {
    const sx = this.stretcher.x;
    const sy = this.stretcher.y;
    const margin = 4;
    const left = sx - halfW + margin;
    const right = sx + halfW - margin;
    const top = sy - halfH + margin;
    const bottom = sy + halfH - margin;
    const worldRight = this.physics.world.bounds.right || GAME_WIDTH;
    if (left < 0 || right > worldRight || top < HUD_HEIGHT || bottom > GAME_HEIGHT) {
      return false;
    }
    const children = this.obstacles.getChildren() as Phaser.Physics.Arcade.Sprite[];
    for (const obs of children) {
      if (!obs.active || !obs.body) continue;
      const b = obs.body as Phaser.Physics.Arcade.StaticBody;
      if (right > b.left && left < b.right && bottom > b.top && top < b.bottom) {
        return false;
      }
    }
    return true;
  }

  private finishLevel(): void {
    this.isLevelFinished = true;
    this.scene.stop(SCENE_KEYS.Hud);
    const stars = this.scoreTracker.getStars(this.parsedLevel.data.stars);
    this.scene.start(SCENE_KEYS.Results ?? 'ResultsScene', {
      levelId: this.levelId,
      score: this.scoreTracker.score,
      stars,
      dischargedCount: this.scoreTracker.dischargedCount,
      lostCount: this.scoreTracker.lostCount,
    });
  }

  private updateMovingStage(deltaSec: number, activePlayers: readonly Player[]): void {
    const cfg = getMovingStageConfig();

    // 1. Plataformas móviles y arrastre encima (T-77)
    if (this.effectiveMovingStage.platforms) {
      for (const plat of this.movingPlatforms) {
        const { dx, dy } = plat.logic.update(deltaSec);
        for (const tile of plat.tiles) {
          tile.x += dx;
          tile.y += dy;
        }
        if (dx !== 0 || dy !== 0) {
          for (const p of activePlayers) {
            if (plat.logic.containsWorldPoint(p.x, p.y)) {
              p.x += dx;
              p.y += dy;
            }
          }
          if (plat.logic.containsWorldPoint(this.stretcher.x, this.stretcher.y)) {
            this.stretcher.x += dx;
            this.stretcher.y += dy;
          }
        }
      }

      // Comprobar caída al foso '_' sin plataforma debajo
      for (const p of activePlayers) {
        const cell = worldToCell(p.x, p.y);
        const ch = this.mapGrid[cell.row]?.[cell.col];
        const onPlatform = this.movingPlatforms.some((pl) => pl.logic.containsWorldPoint(p.x, p.y));
        const id = p.slot.deviceId;
        if (ch === '_' && !onPlatform) {
          if (!p.isFallingInVoid) {
            p.isFallingInVoid = true;
            p.setAlpha(0.45);
            p.setScale(0.65);
            getSound(this)?.playError();
            const dropped = p.drop();
            if (dropped?.type === 'desfibrilador') {
              this.defibrillators.forEach((d) => {
                d.isCharged = true;
              });
            }
          }
          const t = (this.voidRespawnTimers.get(id) ?? 0) + deltaSec;
          if (t >= cfg.void.respawnSec) {
            this.voidRespawnTimers.delete(id);
            p.isFallingInVoid = false;
            p.setAlpha(1);
            p.setScale(1);
            const spawn = this.parsedLevel.spawns[p.slot.index] ?? this.parsedLevel.spawns[0]!;
            const pos = cellToWorld(spawn.col, spawn.row);
            p.setPosition(pos.x, pos.y);
            this.events.emit('hud:message', { text: `¡P${p.slot.index + 1} cayó al foso!`, color: '#ff5a5f' });
          } else {
            this.voidRespawnTimers.set(id, t);
          }
        } else if (this.voidRespawnTimers.has(id) || p.isFallingInVoid) {
          this.voidRespawnTimers.delete(id);
          p.isFallingInVoid = false;
          p.setAlpha(1);
          p.setScale(1);
        }
      }
    }

    // 2. Cintas transportadoras (T-75)
    if (this.effectiveMovingStage.conveyors) {
      for (const p of activePlayers) {
        if (p.dashTimer > 0) continue;
        const cell = worldToCell(p.x, p.y);
        const ch = this.mapGrid[cell.row]?.[cell.col];
        const vel = getConveyorVelocity(ch, cfg.conveyor.speed, true);
        p.x += vel.dx * deltaSec;
        p.y += vel.dy * deltaSec;
      }
      const sCell = worldToCell(this.stretcher.x, this.stretcher.y);
      const sCh = this.mapGrid[sCell.row]?.[sCell.col];
      const sVel = getConveyorVelocity(sCh, cfg.conveyor.speed, true);
      this.stretcher.x += sVel.dx * deltaSec;
      this.stretcher.y += sVel.dy * deltaSec;
    }

    // 3. Puertas automáticas '|' (T-78)
    if (this.effectiveMovingStage.gates && this.autoGateDirector && this.parsedLevel.data.autoGates) {
      const states = this.autoGateDirector.update(deltaSec, (spec) =>
        spec.cells.every((c) => !this.stretcher.isAdjacentToCell(c)),
      );
      let gridChanged = false;
      for (const st of states) {
        const spec = this.parsedLevel.data.autoGates.find((g) => g.id === st.id);
        if (!spec) continue;
        for (const c of spec.cells) {
          const key = getCellKey(c.col, c.row);
          const spr = this.mapSprites.get(key);
          if (spr) {
            spr.setTexture(st.isOpen ? 'gate-open' : 'gate-closed');
            spr.setAlpha(st.isWarning ? (Math.floor(this.time.now / 150) % 2 === 0 ? 0.5 : 1) : 1);
          }
          if (st.justClosed) {
            this.mapGrid[c.row]![c.col] = '#';
            gridChanged = true;
            if (!this.gateWallBodies.has(key)) {
              const { x, y } = cellToWorld(c.col, c.row);
              const body = this.obstacles.create(x, y, 'gate-closed').setVisible(false) as Phaser.Physics.Arcade.Sprite;
              body.refreshBody();
              this.gateWallBodies.set(key, body);
            }
            for (const p of activePlayers) {
              const pc = worldToCell(p.x, p.y);
              if (pc.col === c.col && pc.row === c.row) {
                const free = this.findNearestWalkable(c);
                const pos = cellToWorld(free.col, free.row);
                p.setPosition(pos.x, pos.y);
              }
            }
          } else if (st.justOpened) {
            this.mapGrid[c.row]![c.col] = '|';
            gridChanged = true;
            const body = this.gateWallBodies.get(key);
            if (body) {
              body.destroy();
              this.gateWallBodies.delete(key);
            }
          }
        }
      }
      if (gridChanged) {
        this.npcDirector?.recomputePaths([...activePlayers]);
      }
    }
  }

  private findNearestWalkable(origin: GridPos): GridPos {
    const visited = new Set<string>([getCellKey(origin.col, origin.row)]);
    const queue: GridPos[] = [origin];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const ch = this.mapGrid[cur.row]?.[cur.col];
      if (ch === '.' || ch === '~' || ch === '1' || ch === '2' || ch === '3' || ch === '4') {
        return cur;
      }
      for (const [dc, dr] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        const nc = cur.col + dc!;
        const nr = cur.row + dr!;
        const key = getCellKey(nc, nr);
        if (this.mapGrid[nr]?.[nc] !== undefined && !visited.has(key)) {
          visited.add(key);
          queue.push({ col: nc, row: nr });
        }
      }
    }
    return this.parsedLevel.spawns[0] ?? origin;
  }

  private activatePowerUp(playerId: string, kind: PowerUpKind): void {
    let ps = this.playerPowerUps.get(playerId);
    if (!ps) {
      ps = new PowerUpState(CONFIG.crazy.powerup);
      this.playerPowerUps.set(playerId, ps);
    }
    ps.activate(kind);
    const player = this.players.get(playerId);
    const labels: Record<PowerUpKind, string> = {
      turbo: '☕ ¡TURBO-CAFÉ!',
      magnet: '🧲 ¡GUANTE IMÁN!',
      fast_hands: '⚡ ¡MANOS RÁPIDAS!',
      swap: '🌀 ¡PORTAL DE BOLSILLO (Dash)!',
    };
    if (player) {
      spawnConfetti(this, player.x, player.y, 12);
      spawnFloatingText(this, player.x, player.y, labels[kind], '#bb8fce');
    }
    getSound(this)?.playTriage();
  }

  private deliverItemFromTube(item: Item, destCell: GridPos): void {
    const nearbyCounter = this.counters.find(
      (c) => !c.hasItem() && Math.abs(c.cell.col - destCell.col) <= 1 && Math.abs(c.cell.row - destCell.row) <= 1,
    );
    if (nearbyCounter) {
      nearbyCounter.placeItem(item);
      const pos = cellToWorld(nearbyCounter.cell.col, nearbyCounter.cell.row);
      spawnConfetti(this, pos.x, pos.y, 8);
    } else {
      this.spawnFloorItem(item, cellToWorld(destCell.col, destCell.row));
    }
    getSound(this)?.playDrop();
  }

  private spawnFloorItem(item: Item, pos: { x: number; y: number }): void {
    const sprite = this.add.image(pos.x, pos.y, item.textureKey).setDisplaySize(30, 30).setDepth(5);
    this.floorItems.push({ item, sprite });
  }

  private updateCrazyAndMods(deltaSec: number, activePlayers: readonly Player[]): void {
    this.powerUpDispensers.forEach((d) => d.tick(deltaSec));
    this.pneumaticTubes.forEach((t) => t.tick(deltaSec));
    this.panicButtons.forEach((b) => b.tick(deltaSec));
    this.playerPowerUps.forEach((ps) => ps.tick(deltaSec));

    if (this.comboTracker) {
      const prevMult = this.comboTracker.multiplier;
      this.comboTracker.tick(deltaSec);
      if (this.comboTracker.multiplier !== prevMult) {
        this.events.emit('hud:combo', { multiplier: this.comboTracker.multiplier });
      }
    }

    // Mutadores globales (T-85)
    if (this.mutatorDirector) {
      const res = this.mutatorDirector.update(deltaSec);
      if (res.started === 'shift_swap' && activePlayers.length > 1) {
        const coords = activePlayers.map((p) => ({ x: p.x, y: p.y }));
        activePlayers.forEach((p, idx) => {
          const next = coords[(idx + 1) % coords.length]!;
          p.setPosition(next.x, next.y);
          spawnConfetti(this, next.x, next.y, 10);
        });
        this.events.emit('hud:mutator', { text: '🔀 ¡CAMBIO DE TURNO!' });
        this.time.delayedCall(2000, () => {
          if (!this.mutatorDirector?.active) this.events.emit('hud:mutator', { text: null });
        });
      } else if (res.started === 'wax_floor') {
        this.events.emit('hud:mutator', { text: '🛷 ¡SUELO ENCERADO!' });
      } else if (res.started === 'rush_hour') {
        this.events.emit('hud:mutator', { text: '🏃 ¡HORA PUNTA!' });
      } else if (res.ended) {
        this.events.emit('hud:mutator', { text: null });
      }
    }

    // Ráfagas de viento (T-98)
    if (this.windDirector) {
      const wRes = this.windDirector.update(deltaSec);
      if (this.windDirector.isWarning) {
        this.events.emit('hud:mutator', { text: `🌬️ ¡VIENTO ${this.windDirector.currentDir.label} EN CAMINO!` });
      } else if (this.windDirector.isBlowing) {
        this.events.emit('hud:mutator', { text: `🌬️ ¡VIENTO ${this.windDirector.currentDir.label}!` });
        const { fx, fy } = this.windDirector.getForceVector();
        for (const p of activePlayers) {
          p.x += fx * deltaSec;
          p.y += fy * deltaSec;
        }
      } else if (wRes.gustEnded) {
        this.events.emit('hud:mutator', { text: '🔄 ¡CINTAS INVERTIDAS!' });
        this.time.delayedCall(1800, () => {
          if (!this.windDirector?.isWarning && !this.windDirector?.isBlowing) {
            this.events.emit('hud:mutator', { text: null });
          }
        });
      }
    }

    // Portales O (T-89)
    if (this.teleporterSystem) {
      this.teleporterSystem.tick(deltaSec);
      for (const p of activePlayers) {
        const cell = worldToCell(p.x, p.y);
        const dest = this.teleporterSystem.tryTeleport(p.slot.deviceId, cell);
        if (dest) {
          const pos = cellToWorld(dest.col, dest.row);
          p.setPosition(pos.x, pos.y);
          spawnConfetti(this, pos.x, pos.y, 8);
          getSound(this)?.playDash();
        }
      }
    }

    // Ítems lanzados (T-83)
    for (let i = this.thrownItems.length - 1; i >= 0; i--) {
      const entry = this.thrownItems[i]!;
      const res = entry.logic.step(deltaSec, {
        isWallAt: (wx, wy) => {
          const c = worldToCell(wx, wy);
          const ch = this.mapGrid[c.row]?.[c.col];
          return !ch || ch === '#' || ch === 'W';
        },
        isVoidAt: (wx, wy) => {
          const c = worldToCell(wx, wy);
          const ch = this.mapGrid[c.row]?.[c.col];
          const onPlat = this.movingPlatforms.some((pl) => pl.logic.containsWorldPoint(wx, wy));
          return this.effectiveMovingStage.platforms && ch === '_' && !onPlat;
        },
        findCatchablePlayerAt: (wx, wy, ownerId) => {
          const p = activePlayers.find(
            (pl) => pl.slot.deviceId !== ownerId && !pl.hasItem() && Math.hypot(pl.x - wx, pl.y - wy) < 30,
          );
          return p ? p.slot.deviceId : null;
        },
        findEmptyCounterAt: (wx, wy) => {
          const c = worldToCell(wx, wy);
          const k = getCellKey(c.col, c.row);
          const counter = this.counters.find((cnt) => getCellKey(cnt.cell.col, cnt.cell.row) === k && !cnt.hasItem());
          return counter ? k : null;
        },
        hitVisitanteAt: (wx, wy) => {
          const v = this.npcDirector
            ?.getActiveViews()
            .find((nv) => nv.brain.kind === 'visitante' && Math.hypot(nv.sprite.x - wx, nv.sprite.y - wy) < 30);
          if (v) {
            v.handleDashHit();
            return true;
          }
          return false;
        },
      });

      entry.sprite.setPosition(entry.logic.x, entry.logic.y);
      if (res.status === 'flying') continue;

      if (res.status === 'caught') {
        const catcher = this.players.get(res.playerId);
        if (catcher?.pickUp(entry.logic.item)) {
          const bonus = CONFIG.crazy.throw.catchBonus;
          this.scoreTracker.addPoints(bonus);
          const stars = this.scoreTracker.getStars(this.parsedLevel.data.stars);
          this.events.emit('hud:score', { score: this.scoreTracker.score, stars });
          spawnFloatingText(this, catcher.x, catcher.y, `¡Pase perfecto! +${bonus}`, '#2ec4b6');
        }
      } else if (res.status === 'placed') {
        const counter = this.counters.find((cnt) => getCellKey(cnt.cell.col, cnt.cell.row) === res.counterKey);
        counter?.placeItem(entry.logic.item);
        getSound(this)?.playDrop();
      } else if (res.status === 'landed') {
        this.spawnFloorItem(entry.logic.item, { x: entry.logic.x, y: entry.logic.y });
      }
      entry.sprite.destroy();
      this.thrownItems.splice(i, 1);
    }
  }
}
