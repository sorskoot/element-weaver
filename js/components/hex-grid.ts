import {SelfDestruct} from '@sorskoot/wonderland-components';
import {Component, Object3D, WonderlandEngine} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {GamePlayService} from '../services/GamePlayService.ts';
import {SettingsService} from '../services/SettingsService.ts';
import {TilePlayService} from '../services/TilePlayService.ts';
import {PlacementResult} from '../types/DominoPiece.ts';
import {CellKey, PlacedTile} from '../types/HexTile.ts';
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

export class HexGrid extends Component {
    public static TypeName = 'hex-grid';

    @property.object({required: true})
    declare public tilePrefabsObject: Object3D;
    declare private tilePrefabs: TilePrefabs;
    private readonly hexTiles = new Map<CellKey, Object3D>();
    /** Drop targets and blocked terrain; both stay for the whole run. */
    private readonly cellObjects: Object3D[] = [];

    private settling: {object: Object3D; x: number; z: number; elapsed: number}[] = [];

    private get gamePlayService(): GamePlayService {
        return serviceLocator.get(GamePlayService);
    }

    public static onRegister(engine: WonderlandEngine): void {
        engine.registerComponent(TileData);
        engine.registerComponent(SelfDestruct);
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
        }
        if (this.settling.length) {
            this.settling = this.settling.filter(({elapsed}) => elapsed < SETTLE_SECONDS);
        }
    }

    private clear = (): void => {
        this.settling = [];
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
        const steady = serviceLocator.get(SettingsService).settings.value.reducedMotion;
        for (const tile of result.placed) {
            const object = this.spawnTile(tile);
            if (!steady) {
                const [x, , z] = object.getPositionLocal();
                object.setPositionLocal([x, SETTLE_HEIGHT, z]);
                this.settling.push({object, x, z, elapsed: 0});
            }
        }
        // Tiles go one by one, faster in larger groups, so every cleared cell looks free once placing is allowed.
        const lockSeconds = serviceLocator.get(TilePlayService).getLockMs(result.matched.length) / 1000;
        const stagger = lockSeconds - REMOVAL_MARGIN_SECONDS - REMOVAL_START_SECONDS;
        const last = Math.max(1, result.removed.length - 1);
        // Retain the handle until reuse or reset so a fast placement can cancel the outgoing mesh.
        result.removed.forEach((cell, index) => {
            const lifeTime = REMOVAL_START_SECONDS + stagger * (index / last);
            this.hexTiles.get(cell)?.addComponent(SelfDestruct, {lifeTime});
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
