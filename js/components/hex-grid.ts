import {SelfDestruct, wlUtils} from '@sorskoot/wonderland-components';
import {Component, Object3D, WonderlandEngine} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {GamePlayService} from '../services/GamePlayService.ts';
import {HexTilePiece, TileId} from '../types/HexTile.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {TileData} from './tile-data.ts';
import {TilePrefabs} from './tile-prefabs.ts';

export class HexGrid extends Component {
    public static TypeName = 'hex-grid';

    @property.object({required: true})
    declare public tilePrefabsObject: Object3D;
    declare private tilePrefabs: TilePrefabs;
    private readonly hexTiles = new Map<TileId, Object3D>();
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
        this.gamePlayService.onTilesChanged.add(this.onTilesChanged);
        this.gamePlayService.onPlaceholdersUpdated.add(this.onPlaceholdersUpdated);
        this.gamePlayService.onTilesRemoved.add(this.onTilesRemoved);
    }

    public onDeactivate(): void {
        this.gamePlayService.onBoardCleared.remove(this.clear);
        this.gamePlayService.onTilesChanged.remove(this.onTilesChanged);
        this.gamePlayService.onPlaceholdersUpdated.remove(this.onPlaceholdersUpdated);
        this.gamePlayService.onTilesRemoved.remove(this.onTilesRemoved);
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

    private onPlaceholdersUpdated = (): void => {
        for (const tile of this.gamePlayService.getAllPlaceholderTiles()) {
            const object = this.tilePrefabs.spawn('Placeholder', null, false);
            if (!object) {
                throw new Error('hex-grid: cannot spawn Placeholder');
            }
            object.parent = this.object;
            object.addComponent(TileData, {tileId: tile.id});
            const pos = tile.to2D();
            object.setPositionLocal([pos.x, 0, pos.y]);
            wlUtils.setActive(object, true);
            this.placeholders.push(object);
        }
    };

    private onTilesChanged = (placed: HexTilePiece[]): void => {
        for (const piece of placed) {
            const position = this.gamePlayService.getPlaceholder(piece.id)?.to2D();
            if (!position) {
                throw new Error(`hex-grid: missing cell ${piece.id}`);
            }
            const previous = this.hexTiles.get(piece.id);
            if (previous && !previous.isDestroyed) {
                previous.destroy();
            }
            const object = this.tilePrefabs.spawnTile(piece.tileId, this.object, piece.rotation);
            object.addComponent(TileData, {tileId: piece.id});
            object.setPositionLocal([position.x, 0, position.y]);
            this.hexTiles.set(piece.id, object);
        }
    };

    private onTilesRemoved = (matches: TileId[]): void => {
        // Retain the handle until reuse or reset so a fast placement can cancel the outgoing mesh.
        matches.forEach((id, index) => {
            this.hexTiles.get(id)?.addComponent(SelfDestruct, {lifeTime: 0.05 + index * 0.1});
        });
    };
}
