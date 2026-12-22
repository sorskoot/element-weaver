import {Component, Object3D, PhysXComponent, Shape, WonderlandEngine} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {CursorTarget} from '@wonderlandengine/components';
import {HexagonTile} from '../classes/HexagonTile.ts';
import {GamePlayService} from '../services/GamePlayService.ts';
import {TilePlayService} from '../services/TilePlayService.ts';
import {PieceQueue} from '../types/DominoPiece.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {TilePrefabs} from './tile-prefabs.ts';

/** Half size of the tray's click target, in this object's units. */
const TRAY_EXTENTS = [2.27, 0.4, 2.27];

/** Shows the next domino. Selecting its tray turns the current one, for input without a stick, wheel or key. */
export class TilePreviewNext extends Component {
    public static TypeName = 'tile-preview-next';

    @property.object({required: true})
    declare public tilePrefabsObject: Object3D;
    declare private tilePrefabs: TilePrefabs;
    private tiles: Object3D[] = [];
    private trayTarget?: CursorTarget;
    private trayCollider?: PhysXComponent;

    private get gameplay(): GamePlayService {
        return serviceLocator.get(GamePlayService);
    }

    public start(): void {
        const prefabs = this.tilePrefabsObject?.getComponent(TilePrefabs);
        if (!prefabs) {
            throw new Error('tile-preview-next: missing TilePrefabs component');
        }
        this.tilePrefabs = prefabs;
        this.trayTarget = this.object.addComponent(CursorTarget);
        // PhysX ignores object scaling, so convert the size to world units.
        const scaling = this.object.getScalingWorld();
        this.trayCollider = this.object.addComponent(PhysXComponent, {
            shape: Shape.Box,
            extents: TRAY_EXTENTS.map((extent, axis) => extent * scaling[axis]),
            static: true,
            active: false,
        });
    }

    public static onRegister(engine: WonderlandEngine): void {
        engine.registerComponent(CursorTarget);
    }

    public onActivate(): void {
        this.trayTarget?.onClick.add(this.rotate);
        this.gameplay.onQueueChanged.add(this.showQueue);
        this.showQueue(this.gameplay.queue);
    }

    public onDeactivate(): void {
        this.trayTarget?.onClick.remove(this.rotate);
        this.gameplay.onQueueChanged.remove(this.showQueue);
        this.clear();
    }

    private rotate = (): void => {
        serviceLocator.get(TilePlayService).rotate(true);
    };

    private clear = (): void => {
        for (const tile of this.tiles) {
            if (!tile.isDestroyed) {
                tile.destroy();
            }
        }
        this.tiles = [];
    };

    private showQueue = (queue: PieceQueue | undefined): void => {
        this.clear();
        if (this.trayCollider) {
            // The menu overlaps the table, so the tray only reacts during a run.
            this.trayCollider.active = !!queue;
        }
        if (!queue) {
            return;
        }
        const {next} = queue;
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
