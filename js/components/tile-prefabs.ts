import {PrefabsBase, wlUtils} from '@sorskoot/wonderland-components';
import {
    Material,
    Mesh,
    MeshAttribute,
    MeshComponent,
    MeshIndexType,
    Object3D,
    PhysXComponent,
} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {quat} from 'gl-matrix';
import {BLOCKED_TILE, NATURE_TILES} from '../config/TileDefinitions.ts';
import {GameFlowService} from '../services/GameFlowService.ts';
import {CellKey, TileKind} from '../types/HexTile.ts';
import {EWUtils} from '../utils/EWUtils.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {TileData} from './tile-data.ts';

/** Contact shadow under a tile: solid up to the first radius, then fading out at the second. */
const SHADOW_RADII = [0.86, 1.2];
const SHADOW_OPACITY = 0.5;
/** Just above the felt; the table is unlit, so tiles bring their own shadow. */
const SHADOW_HEIGHT = 0.02;

export class TilePrefabs extends PrefabsBase {
    public static TypeName = 'tile-prefabs';
    public static InheritProperties = true;

    /** Unlit, blended material that shows vertex colors. */
    @property.material({required: true})
    declare public shadowMaterial: Material;

    private shadowMesh?: Mesh;

    public PrefabBinName(): string {
        return 'Tiles.bin';
    }

    public override async start(): Promise<void> {
        if (!this.shadowMaterial) {
            throw new Error('tile-prefabs: missing shadowMaterial');
        }
        const flow = serviceLocator.get(GameFlowService);
        flow.tileStatus.value = 'loading';
        try {
            await super.start();
            for (const name of ['Placeholder', BLOCKED_TILE.prefab, ...NATURE_TILES.map((tile) => tile.prefab)]) {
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

    /** Spawns an interactive drop target for a board cell. */
    public spawnPlaceholder(parent: Object3D, cell: CellKey): Object3D {
        // The table supplies the visible hexes; this prefab only handles input.
        const object = this.spawn('Placeholder', null, false);
        if (!object) {
            throw new Error('tile-prefabs: cannot spawn Placeholder');
        }
        object.parent = parent;
        const collider = object.getComponent(PhysXComponent);
        if (!collider) {
            throw new Error('tile-prefabs: Placeholder has no collider');
        }
        // PhysX ignores object scaling, so size the hull like the board it belongs to.
        collider.extents = object.getScalingWorld();
        // The cell link must exist before the cursor target becomes active.
        object.addComponent(TileData, {cell});
        wlUtils.setActive(object, true);
        return object;
    }

    /** Spawns the stone that fills a blocked cell. It has no collider, so cursors ignore it. */
    public spawnBlocker(parent: Object3D): Object3D {
        const object = this.spawn(BLOCKED_TILE.prefab);
        if (!object) {
            throw new Error(`tile-prefabs: cannot spawn ${BLOCKED_TILE.prefab}`);
        }
        object.parent = parent;
        // Keep terrain lower than played tiles so blocked and occupied cells differ by shape as well as color.
        object.setScalingLocal([1, 0.35, 1]);
        return object;
    }

    /** Spawns a tile with a contact shadow. A lifted tile leaves `grounded` off and places its shadow separately. */
    public spawnTile(kind: TileKind, parent: Object3D, direction: number, grounded = true): Object3D {
        const definition = NATURE_TILES.find((tile) => tile.id === kind);
        const object = definition && this.spawn(definition.prefab);
        if (!object) {
            throw new Error(`tile-prefabs: cannot spawn ${kind}`);
        }
        object.parent = parent;
        this.rotateTile(object, direction);
        if (grounded) {
            this.spawnShadow(object);
        }
        return object;
    }

    public spawnShadow(parent: Object3D): Object3D {
        const object = this.engine.scene.addObject(parent);
        this.shadowMesh ??= this.createShadowMesh();
        object.addComponent(MeshComponent, {mesh: this.shadowMesh, material: this.shadowMaterial});
        object.setPositionLocal([0, SHADOW_HEIGHT, 0]);
        return object;
    }

    public rotateTile(object: Object3D, direction: number): void {
        object.setRotationLocal(quat.fromEuler(quat.create(), 0, EWUtils.rotationToDegrees(direction), 0));
    }

    /** A hexagon fan with a soft rim, so one shared mesh gives blurred shadows without a texture. */
    private createShadowMesh(): Mesh {
        const positions = [0, 0, 0];
        const colors = [0, 0, 0, SHADOW_OPACITY];
        const indices: number[] = [];
        SHADOW_RADII.forEach((radius, ring) => {
            for (let corner = 0; corner < 6; corner++) {
                const angle = ((corner + 0.5) * Math.PI) / 3;
                positions.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
                colors.push(0, 0, 0, ring ? 0 : SHADOW_OPACITY);
            }
        });
        for (let corner = 0; corner < 6; corner++) {
            const inner = 1 + corner;
            const nextInner = 1 + ((corner + 1) % 6);
            // Counterclockwise seen from above.
            indices.push(0, nextInner, inner);
            indices.push(inner, nextInner, inner + 6, nextInner, nextInner + 6, inner + 6);
        }
        const mesh = this.engine.meshes.create({
            vertexCount: positions.length / 3,
            indexData: new Uint16Array(indices),
            indexType: MeshIndexType.UnsignedShort,
        });
        mesh.attribute(MeshAttribute.Position)?.set(0, positions);
        mesh.attribute(MeshAttribute.Color)?.set(0, colors);
        mesh.update();
        return mesh;
    }
}
