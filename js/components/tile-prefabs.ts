import {PrefabsBase} from '@sorskoot/wonderland-components';
import {Object3D} from '@wonderlandengine/api';
import {quat} from 'gl-matrix';
import {NATURE_TILES} from '../config/TileDefinitions.ts';
import {GameFlowService} from '../services/GameFlowService.ts';
import {EWUtils} from '../utils/EWUtils.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';

export class TilePrefabs extends PrefabsBase {
    public static TypeName = 'tile-prefabs';
    public static InheritProperties = true;

    public PrefabBinName(): string {
        return 'Tiles.bin';
    }

    public override async start(): Promise<void> {
        const flow = serviceLocator.get(GameFlowService);
        flow.tileStatus.value = 'loading';
        try {
            await super.start();
            for (const name of ['Placeholder', ...NATURE_TILES.map((tile) => tile.prefab)]) {
                if (!this.prefabs.findByName(name).length) {
                    throw new Error(`tile-prefabs: missing ${name} in Tiles.bin`);
                }
            }
            flow.tileStatus.value = 'ready';
        } catch (error) {
            flow.tileStatus.value = 'failed';
            throw error;
        }
    }

    public spawnTile(kind: string, parent: Object3D, direction: number): Object3D {
        const definition = NATURE_TILES.find((tile) => tile.id === kind);
        const object = definition && this.spawn(definition.prefab);
        if (!object) {
            throw new Error(`tile-prefabs: cannot spawn ${kind}`);
        }
        object.parent = parent;
        this.rotateTile(object, direction);
        return object;
    }

    public rotateTile(object: Object3D, direction: number): void {
        object.setRotationLocal(quat.fromEuler(quat.create(), 0, EWUtils.rotationToDegrees(direction), 0));
    }
}
