import {Component, Object3D} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {HexagonTile} from '../classes/HexagonTile.ts';
import {GamePlayService} from '../services/GamePlayService.ts';
import {DominoPiece} from '../types/DominoPiece.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {TilePrefabs} from './tile-prefabs.ts';

export class TilePreviewNext extends Component {
    public static TypeName = 'tile-preview-next';

    @property.object({required: true})
    declare public tilePrefabsObject: Object3D;
    declare private tilePrefabs: TilePrefabs;
    private tiles: Object3D[] = [];

    private get gameplay(): GamePlayService {
        return serviceLocator.get(GamePlayService);
    }

    public start(): void {
        const prefabs = this.tilePrefabsObject?.getComponent(TilePrefabs);
        if (!prefabs) {
            throw new Error('tile-preview-next: missing TilePrefabs component');
        }
        this.tilePrefabs = prefabs;
    }

    public onActivate(): void {
        this.gameplay.onTilePreviewChanged.add(this.showPiece);
        this.gameplay.onBoardCleared.add(this.clear);
        this.gameplay.onGameOver.add(this.clear);
    }

    public onDeactivate(): void {
        this.gameplay.onTilePreviewChanged.remove(this.showPiece);
        this.gameplay.onBoardCleared.remove(this.clear);
        this.gameplay.onGameOver.remove(this.clear);
    }

    private clear = (): void => {
        for (const tile of this.tiles) {
            tile.destroy();
        }
        this.tiles = [];
    };

    private showPiece = (current: DominoPiece, next: DominoPiece): void => {
        this.clear();
        const {x, y, z} = new HexagonTile(0, 0, 0).neighbors()[next.direction];
        const offset = new HexagonTile(x, y, z).to2D();
        this.tiles = [next.first, next.second].map((kind, index) => {
            const tile = this.tilePrefabs.spawnTile(kind, this.object, next.direction);
            const factor = index - 0.5;
            tile.setPositionLocal([offset.x * factor, 0, offset.y * factor]);
            return tile;
        });
    };
}
