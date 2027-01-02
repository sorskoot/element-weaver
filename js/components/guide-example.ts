import {Component, Object3D} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {HexagonTile} from '../classes/HexagonTile.ts';
import {GameFlowService, GameState} from '../services/GameFlowService.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {TilePrefabs} from './tile-prefabs.ts';

const LIFTED = 0.6;

/** Two resting leaves and a lifted leaf-berry domino that would complete the group, in front of the guide card. */
const EXAMPLE = [
    {kind: 'leaf', cell: new HexagonTile(-2, 1, 1), height: 0},
    {kind: 'leaf', cell: new HexagonTile(-1, 0, 1), height: 0},
    {kind: 'leaf', cell: new HexagonTile(0, -1, 1), height: LIFTED},
    {kind: 'berry', cell: new HexagonTile(1, -2, 1), height: LIFTED},
];

/** Shows a matching example on the board while the guide is open. */
export class GuideExample extends Component {
    public static TypeName = 'guide-example';

    @property.object({required: true})
    declare public tilePrefabsObject: Object3D;
    declare private tilePrefabs: TilePrefabs;
    private tiles: Object3D[] = [];
    private unsubscribe?: () => void;

    public start(): void {
        const prefabs = this.tilePrefabsObject?.getComponent(TilePrefabs);
        if (!prefabs) {
            throw new Error('guide-example: missing TilePrefabs component');
        }
        this.tilePrefabs = prefabs;
    }

    public onActivate(): void {
        this.unsubscribe = serviceLocator.get(GameFlowService).gameState.subscribe(this.onStateChanged);
    }

    public onDeactivate(): void {
        this.unsubscribe?.();
        this.clear();
    }

    private clear(): void {
        for (const tile of this.tiles) {
            if (!tile.isDestroyed) {
                tile.destroy();
            }
        }
        this.tiles = [];
    }

    private onStateChanged = (state: GameState): void => {
        this.clear();
        if (state !== GameState.Guide) {
            return;
        }
        this.tiles = EXAMPLE.map(({kind, cell, height}) => {
            const tile = this.tilePrefabs.spawnTile(kind, this.object, 0);
            const {x, y} = cell.to2D();
            tile.setPositionLocal([x, height, y]);
            return tile;
        });
    };
}
