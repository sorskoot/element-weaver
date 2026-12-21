import {SelfDestruct} from '@sorskoot/wonderland-components';
import {Component, Object3D, WonderlandEngine} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {GamePlayService} from '../services/GamePlayService.ts';
import {PlacementResult} from '../types/DominoPiece.ts';
import {CellKey, PlacedTile} from '../types/HexTile.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {TileData} from './tile-data.ts';
import {TilePrefabs} from './tile-prefabs.ts';

export class HexGrid extends Component {
    public static TypeName = 'hex-grid';

    @property.object({required: true})
    declare public tilePrefabsObject: Object3D;
    declare private tilePrefabs: TilePrefabs;
    private readonly hexTiles = new Map<CellKey, Object3D>();
    private readonly placeholders: Object3D[] = [];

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

    private clear = (): void => {
        for (const object of [...this.hexTiles.values(), ...this.placeholders]) {
            if (!object.isDestroyed) {
                object.destroy();
            }
        }
        this.hexTiles.clear();
        this.placeholders.length = 0;
    };

    private render = (): void => {
        this.clear();
        const board = this.gamePlayService.getBoard();
        for (const cell of board.cells) {
            // TK: blocked terrain needs its own non-interactive visual once layouts with obstacles are enabled.
            if (board.blocked.has(cell.id)) {
                continue;
            }
            const object = this.tilePrefabs.spawnPlaceholder(this.object, cell.id);
            const pos = cell.to2D();
            object.setPositionLocal([pos.x, 0, pos.y]);
            this.placeholders.push(object);
        }
        for (const tile of board.tiles) {
            this.spawnTile(tile);
        }
    };

    private onMoveCompleted = (result: PlacementResult): void => {
        // Both halves are spawned even when they matched immediately, so the removal stays visible.
        for (const tile of result.placed) {
            this.spawnTile(tile);
        }
        // Retain the handle until reuse or reset so a fast placement can cancel the outgoing mesh.
        result.removed.forEach((cell, index) => {
            this.hexTiles.get(cell)?.addComponent(SelfDestruct, {lifeTime: 0.05 + index * 0.1});
        });
    };

    private spawnTile(tile: PlacedTile): void {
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
    }
}
