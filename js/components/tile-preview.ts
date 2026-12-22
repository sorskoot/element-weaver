import {Component, Object3D} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {vec3} from 'gl-matrix';
import {GamePlayService} from '../services/GamePlayService.ts';
import {SettingsService} from '../services/SettingsService.ts';
import {TileInteractionService} from '../services/TileInteractionService.ts';
import {DominoPiece, PieceQueue} from '../types/DominoPiece.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {TilePrefabs} from './tile-prefabs.ts';

export class TilePreview extends Component {
    public static TypeName = 'tile-preview';

    @property.object({required: true})
    declare public tilePrefabsObject: Object3D;
    declare private tilePrefabs: TilePrefabs;
    private tiles: Object3D[] = [];
    /** Stay on the felt while the tiles hover, so the landing cells stay clear. */
    private shadows: Object3D[] = [];
    private readonly positions = [vec3.create(), vec3.create()];
    private visible = false;
    private elapsed = 0;
    private unsubscribeHover?: () => void;

    private get gameplay(): GamePlayService {
        return serviceLocator.get(GamePlayService);
    }

    public start(): void {
        const prefabs = this.tilePrefabsObject?.getComponent(TilePrefabs);
        if (!prefabs) {
            throw new Error('tile-preview: missing TilePrefabs component');
        }
        this.tilePrefabs = prefabs;
    }

    public onActivate(): void {
        this.gameplay.onQueueChanged.add(this.showQueue);
        this.gameplay.onPieceRotated.add(this.onRotated);
        this.showQueue(this.gameplay.queue);
        this.unsubscribeHover = serviceLocator.get(TileInteractionService).currentHoveredTile.subscribe(this.refresh);
    }

    public onDeactivate(): void {
        this.gameplay.onQueueChanged.remove(this.showQueue);
        this.gameplay.onPieceRotated.remove(this.onRotated);
        this.unsubscribeHover?.();
        this.clear();
    }

    public update(dt: number): void {
        if (!this.visible) {
            return;
        }
        this.elapsed += dt;
        const steady = serviceLocator.get(SettingsService).settings.value.reducedMotion;
        const height = steady ? 0.25 : Math.sin(this.elapsed * 5) * 0.2 + 0.25;
        for (let i = 0; i < this.tiles.length; i++) {
            this.positions[i][1] = height;
            this.tiles[i].setPositionLocal(this.positions[i]);
        }
    }

    private clear = (): void => {
        for (const object of [...this.tiles, ...this.shadows]) {
            if (!object.isDestroyed) {
                object.destroy();
            }
        }
        this.tiles = [];
        this.shadows = [];
        this.visible = false;
        this.engine.canvas.style.cursor = 'default';
    };

    private showQueue = (queue: PieceQueue | undefined): void => {
        this.clear();
        if (!queue) {
            return;
        }
        const piece = queue.current;
        this.tiles = [piece.first, piece.second].map((kind) =>
            this.tilePrefabs.spawnTile(kind, this.object, piece.direction, false)
        );
        this.shadows = this.tiles.map(() => this.tilePrefabs.spawnShadow(this.object));
        this.refresh();
    };

    private onRotated = (piece: DominoPiece): void => {
        for (const tile of this.tiles) {
            this.tilePrefabs.rotateTile(tile, piece.direction);
        }
        this.refresh();
    };

    private refresh = (): void => {
        const anchor = serviceLocator.get(TileInteractionService).currentHoveredTile.value;
        const pair = anchor && this.gameplay.getPlacement(anchor.id);
        this.visible = !!pair;
        this.engine.canvas.style.cursor = pair ? 'none' : anchor ? 'not-allowed' : 'default';
        this.tiles.forEach((tile, index) => {
            const shadow = this.shadows[index];
            tile.setScalingLocal(pair ? [1, 1, 1] : [0, 0, 0]);
            shadow.setScalingLocal(pair ? [1, 1, 1] : [0, 0, 0]);
            if (pair) {
                const pos = pair[index].to2D();
                vec3.set(this.positions[index], pos.x, 0.25, pos.y);
                tile.setPositionLocal(this.positions[index]);
                shadow.setPositionLocal([pos.x, shadow.getPositionLocal()[1], pos.y]);
            }
        });
    };
}
