import {Component, Object3D, WonderlandEngine} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {GamePlayService} from '../services/GamePlayService.ts';
import {SettingsService} from '../services/SettingsService.ts';
import {TilePlayService} from '../services/TilePlayService.ts';
import {PlacementResult} from '../types/DominoPiece.ts';
import {CellKey, PlacedTile} from '../types/HexTile.ts';
import {EventEmitter} from '../utils/Events.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {TileData} from './tile-data.ts';
import {TilePrefabs} from './tile-prefabs.ts';

/** Height and duration of the short drop when a domino lands. */
const SETTLE_HEIGHT = 0.25;
const SETTLE_SECONDS = 0.15;
/** Matched tiles stay this long before the first one goes, so the match can be seen. */
const REMOVAL_START_SECONDS = 0.2;
/** The last matched tile goes this long before the next placement, a few frames to spare. */
const REMOVAL_MARGIN_SECONDS = 0.05;
/** All matched tiles light up together in this time, before the first one starts to shrink. */
const GLOW_SECONDS = 0.1;
/** A matched tile shrinks away during this last part of its time, while its element burst starts. */
const SHRINK_SECONDS = 0.08;

interface OutgoingTile {
    readonly object: Object3D;
    readonly cell: CellKey;
    readonly scaling: ArrayLike<number>;
    /** Seconds until the tile is gone. */
    remaining: number;
    leaving: boolean;
}

export class HexGrid extends Component {
    public static TypeName = 'hex-grid';

    /** A placed tile touches the felt. */
    public readonly onTileLanded = new EventEmitter<[CellKey]>();
    /** A matched tile starts to disappear. */
    public readonly onTileLeaving = new EventEmitter<[CellKey]>();

    @property.object({required: true})
    declare public tilePrefabsObject: Object3D;
    declare private tilePrefabs: TilePrefabs;
    private readonly hexTiles = new Map<CellKey, Object3D>();
    /** Drop targets and blocked terrain; both stay for the whole run. */
    private readonly cellObjects: Object3D[] = [];

    private settling: {object: Object3D; cell: CellKey; x: number; z: number; elapsed: number}[] = [];
    private outgoing: OutgoingTile[] = [];
    private glowElapsed = 0;

    private get gamePlayService(): GamePlayService {
        return serviceLocator.get(GamePlayService);
    }

    private get steady(): boolean {
        return serviceLocator.get(SettingsService).settings.value.reducedMotion;
    }

    public static onRegister(engine: WonderlandEngine): void {
        engine.registerComponent(TileData);
    }

    public start(): void {
        const prefabs = this.tilePrefabsObject?.getComponent(TilePrefabs);
        if (!prefabs) {
            throw new Error('hex-grid: missing TilePrefabs component');
        }
        this.tilePrefabs = prefabs;
    }

    public onActivate(): void {
        this.gamePlayService.onBoardCleared.add(this.clear);
        this.gamePlayService.onBoardCreated.add(this.render);
        this.gamePlayService.onMoveCompleted.add(this.onMoveCompleted);
        // Rebuild from the current state so a reactivated grid does not wait for the next move.
        this.render();
    }

    public onDeactivate(): void {
        this.gamePlayService.onBoardCleared.remove(this.clear);
        this.gamePlayService.onBoardCreated.remove(this.render);
        this.gamePlayService.onMoveCompleted.remove(this.onMoveCompleted);
    }

    public update(dt: number): void {
        for (const tile of this.settling) {
            tile.elapsed += dt;
            if (!tile.object.isDestroyed) {
                const remaining = Math.max(0, 1 - tile.elapsed / SETTLE_SECONDS);
                tile.object.setPositionLocal([tile.x, SETTLE_HEIGHT * remaining * remaining, tile.z]);
            }
            if (tile.elapsed >= SETTLE_SECONDS) {
                this.onTileLanded.emit(tile.cell);
            }
        }
        if (this.settling.length) {
            this.settling = this.settling.filter(({elapsed}) => elapsed < SETTLE_SECONDS);
        }
        this.updateOutgoing(dt);
    }

    private updateOutgoing(dt: number): void {
        if (this.outgoing.length && this.glowElapsed < GLOW_SECONDS) {
            this.glowElapsed += dt;
            this.tilePrefabs.setGlow(Math.min(1, this.glowElapsed / GLOW_SECONDS));
        }
        for (const tile of this.outgoing) {
            tile.remaining -= dt;
            if (tile.object.isDestroyed) {
                continue;
            }
            if (!tile.leaving && tile.remaining <= SHRINK_SECONDS) {
                tile.leaving = true;
                this.onTileLeaving.emit(tile.cell);
            }
            if (tile.remaining <= 0) {
                tile.object.destroy();
            } else if (tile.leaving && !this.steady) {
                const size = tile.remaining / SHRINK_SECONDS;
                tile.object.setScalingLocal([tile.scaling[0] * size, tile.scaling[1] * size, tile.scaling[2] * size]);
            }
        }
        if (this.outgoing.length) {
            this.outgoing = this.outgoing.filter(({object}) => !object.isDestroyed);
        }
    }

    private clear = (): void => {
        this.settling = [];
        this.outgoing = [];
        for (const object of [...this.hexTiles.values(), ...this.cellObjects]) {
            if (!object.isDestroyed) {
                object.destroy();
            }
        }
        this.hexTiles.clear();
        this.cellObjects.length = 0;
    };

    private render = (): void => {
        this.clear();
        const board = this.gamePlayService.getBoard();
        for (const cell of board.cells) {
            const object = board.blocked.has(cell.id)
                ? this.tilePrefabs.spawnBlocker(this.object)
                : this.tilePrefabs.spawnPlaceholder(this.object, cell.id);
            const pos = cell.to2D();
            object.setPositionLocal([pos.x, 0, pos.y]);
            this.cellObjects.push(object);
        }
        for (const tile of board.tiles) {
            this.spawnTile(tile);
        }
    };

    private onMoveCompleted = (result: PlacementResult): void => {
        // Both halves are spawned even when they matched immediately, so the removal stays visible.
        for (const tile of result.placed) {
            const object = this.spawnTile(tile);
            if (!this.steady) {
                const [x, , z] = object.getPositionLocal();
                object.setPositionLocal([x, SETTLE_HEIGHT, z]);
                this.settling.push({object, cell: tile.cell, x, z, elapsed: 0});
            }
        }
        // Tiles go one by one, faster in larger groups, so every cleared cell looks free once placing is allowed.
        const lockSeconds = serviceLocator.get(TilePlayService).getLockMs(result.matched.length) / 1000;
        const stagger = lockSeconds - REMOVAL_MARGIN_SECONDS - REMOVAL_START_SECONDS;
        const last = Math.max(1, result.removed.length - 1);
        if (result.removed.length) {
            this.glowElapsed = this.steady ? GLOW_SECONDS : 0;
            this.tilePrefabs.setGlow(this.steady ? 1 : 0);
        }
        // Retain the handle until reuse or reset so a fast placement can cancel the outgoing mesh.
        result.removed.forEach((cell, index) => {
            const object = this.hexTiles.get(cell);
            if (object) {
                this.tilePrefabs.spawnGlow(object);
                const remaining = REMOVAL_START_SECONDS + stagger * (index / last);
                this.outgoing.push({object, cell, scaling: object.getScalingLocal(), remaining, leaving: false});
            }
        });
    };

    private spawnTile(tile: PlacedTile): Object3D {
        const position = this.gamePlayService.getCell(tile.cell)?.to2D();
        if (!position) {
            throw new Error(`hex-grid: missing cell ${tile.cell}`);
        }
        const previous = this.hexTiles.get(tile.cell);
        if (previous && !previous.isDestroyed) {
            previous.destroy();
        }
        const object = this.tilePrefabs.spawnTile(tile.kind, this.object, tile.direction);
        object.addComponent(TileData, {cell: tile.cell});
        object.setPositionLocal([position.x, 0, position.y]);
        this.hexTiles.set(tile.cell, object);
        return object;
    }
}
