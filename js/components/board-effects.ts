import {Component, Material, WonderlandEngine} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {BOARD_CLEAR, ELEMENT_BURSTS, GROUP_GLINTS, PLACEMENT_DUST} from '../config/ParticleDefinitions.ts';
import {PARTICLE_SHEET} from '../config/ParticleEffects.ts';
import {standardRules} from '../config/StandardGameRules.ts';
import {GamePlayService} from '../services/GamePlayService.ts';
import {SettingsService} from '../services/SettingsService.ts';
import {PlacementResult} from '../types/DominoPiece.ts';
import {CellKey, TileKind} from '../types/HexTile.ts';
import {ParticlePool} from '../utils/ParticlePool.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {P13kParticles} from '../vendor/p13k-fx-wonderland.js';
import {HexGrid} from './hex-grid.ts';

/** Heights in tile units: just above the felt, dust that does not cut into it, and the top face of a tile. */
const FELT_HEIGHT = 0.08;
const DUST_HEIGHT = 0.28;
const TILE_TOP = 0.42;
/** Distance from the center of a cell to the middle of its sides, where dust appears. */
const TILE_SIDE = 0.88;
const TILE_SIDES = 6;
const CLEAR_PIECES = 24;
/** How far beyond the outer cells the pieces for a cleared board appear. */
const CLEAR_MARGIN = 1.4;

interface LeavingTile {
    readonly kind: TileKind;
    /** Part of a large group, which gets twice as many pieces. */
    readonly large: boolean;
    readonly glints: boolean;
}

/** Plays particles for landed, matched and cleared tiles. Add it to the object of the `hex-grid`. */
export class BoardEffects extends Component {
    public static TypeName = 'board-effects';

    /** Unlit, alpha-blended and textured material with vertex colors. */
    @property.material({required: true})
    declare public material: Material;

    private grid?: HexGrid | null;
    private pool?: ParticlePool;
    private readonly leaving = new Map<CellKey, LeavingTile>();
    /** Last tile to go on a cleared board. */
    private lastCell?: CellKey;

    private get gameplay(): GamePlayService {
        return serviceLocator.get(GamePlayService);
    }

    private get enabled(): boolean {
        return !serviceLocator.get(SettingsService).settings.value.reducedMotion;
    }

    public static onRegister(engine: WonderlandEngine): void {
        engine.registerComponent(P13kParticles);
    }

    public start(): void {
        if (!this.material) {
            throw new Error('board-effects: missing material');
        }
        // Play works without particles, so a failed download is only logged.
        this.load().catch((error) => console.warn('board-effects: no particles', error));
    }

    public onActivate(): void {
        this.grid = this.object.getComponent(HexGrid);
        if (!this.grid) {
            throw new Error('board-effects: missing hex-grid on the same object');
        }
        this.grid.onTileLanded.add(this.onTileLanded);
        this.grid.onTileLeaving.add(this.onTileLeaving);
        this.gameplay.onMoveCompleted.add(this.onMoveCompleted);
        this.gameplay.onBoardCleared.add(this.forgetMove);
    }

    public onDeactivate(): void {
        this.grid?.onTileLanded.remove(this.onTileLanded);
        this.grid?.onTileLeaving.remove(this.onTileLeaving);
        this.gameplay.onMoveCompleted.remove(this.onMoveCompleted);
        this.gameplay.onBoardCleared.remove(this.forgetMove);
        this.forgetMove();
    }

    public onDestroy(): void {
        this.pool?.destroy();
    }

    public update(): void {
        this.pool?.update();
    }

    private async load(): Promise<void> {
        const response = await fetch(PARTICLE_SHEET.url);
        if (!response.ok) {
            throw new Error(`${PARTICLE_SHEET.url}: HTTP ${response.status}`);
        }
        const sheet = await createImageBitmap(await response.blob());
        if (!this.isDestroyed) {
            const pool = new ParticlePool(this.object, this.material, sheet);
            for (const definition of [...Object.values(ELEMENT_BURSTS), PLACEMENT_DUST, GROUP_GLINTS, ...BOARD_CLEAR]) {
                pool.add(definition);
            }
            this.pool = pool;
        }
        sheet.close();
    }

    private forgetMove = (): void => {
        this.leaving.clear();
        this.lastCell = undefined;
    };

    private onMoveCompleted = ({matched, removed, cleared}: PlacementResult): void => {
        this.forgetMove();
        for (const {kind, cells} of matched) {
            const large = cells.length >= standardRules.scoring.largeMatchStartsAt;
            cells.forEach((cell, index) => {
                const glints = matched.length > 1 && index === 0;
                this.leaving.set(cell, {kind, large: large && !glints, glints});
            });
        }
        this.lastCell = cleared ? removed[removed.length - 1] : undefined;
    };

    private onTileLanded = (cell: CellKey): void => {
        const center = this.gameplay.getCell(cell)?.to2D();
        if (!center || !this.enabled) {
            return;
        }
        for (let side = 0; side < TILE_SIDES; side++) {
            const angle = (side * Math.PI * 2) / TILE_SIDES;
            const x = center.x + Math.cos(angle) * TILE_SIDE;
            const z = center.y + Math.sin(angle) * TILE_SIDE;
            this.pool?.fire(PLACEMENT_DUST, [x, DUST_HEIGHT, z], -angle);
        }
    };

    private onTileLeaving = (cell: CellKey): void => {
        const center = this.gameplay.getCell(cell)?.to2D();
        const tile = this.leaving.get(cell);
        if (!center || !tile || !this.enabled) {
            return;
        }
        const position = [center.x, TILE_TOP, center.y] as const;
        const burst = ELEMENT_BURSTS[tile.kind];
        this.pool?.fire(burst, position);
        if (tile.large) {
            this.pool?.fire(burst, position);
        }
        if (tile.glints) {
            this.pool?.fire(GROUP_GLINTS, position);
        }
        if (cell === this.lastCell) {
            this.celebrateClear();
        }
    };

    private celebrateClear(): void {
        const cells = this.gameplay.getBoard().cells.map((cell) => cell.to2D());
        for (let piece = 0; piece < CLEAR_PIECES; piece++) {
            const angle = (piece * Math.PI * 2) / CLEAR_PIECES;
            const [x, z] = [Math.cos(angle), Math.sin(angle)];
            // Follow the outline of the layout, so pieces never start on a cell.
            const radius = Math.max(...cells.map((cell) => cell.x * x + cell.y * z)) + CLEAR_MARGIN;
            this.pool?.fire(BOARD_CLEAR[piece % BOARD_CLEAR.length], [x * radius, FELT_HEIGHT, z * radius], -angle);
        }
    }
}
