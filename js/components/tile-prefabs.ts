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

/** One hexagonal outline in a mesh made of nested hexagons. Color and opacity blend from ring to ring. */
interface Ring {
    readonly radius: number;
    readonly opacity: number;
}

/** Nested rings at one height. The area inside the first ring is filled evenly. */
interface HexLayer {
    readonly height: number;
    readonly rings: readonly Ring[];
}

type Rgb = readonly [number, number, number];

/** Contact shadow just above the felt; the table is unlit, so tiles bring their own shadow. */
const SHADOW: HexLayer = {
    height: 0.02,
    rings: [
        {radius: 0.86, opacity: 0.5},
        {radius: 1.2, opacity: 0},
    ],
};

/** Sunlight `#F7E476`. */
const GLOW_COLOR: Rgb = [0.97, 0.89, 0.46];
/** Light on a matched tile: a pool on the felt around it, and a wash on top that keeps the symbol clear. */
const GLOW: readonly HexLayer[] = [
    {
        height: 0.05,
        rings: [
            {radius: 0.86, opacity: 0.85},
            {radius: 1.1, opacity: 0.5},
            {radius: 1.5, opacity: 0},
        ],
    },
    {
        height: 0.43,
        rings: [
            {radius: 0.3, opacity: 0.05},
            {radius: 0.86, opacity: 0.28},
        ],
    },
];

export class TilePrefabs extends PrefabsBase {
    public static TypeName = 'tile-prefabs';
    public static InheritProperties = true;

    /** Unlit, blended material that shows vertex colors. */
    @property.material({required: true})
    declare public shadowMaterial: Material;

    /**
     * Like `shadowMaterial`, but without depth writing: overlapping glows would clip each other. All glowing tiles share
     * it, so they light up as one and draw together.
     */
    @property.material({required: true})
    declare public glowMaterial: Material;

    private shadowMesh?: Mesh;
    private glowMesh?: Mesh;

    public PrefabBinName(): string {
        return 'Tiles.bin';
    }

    public override async start(): Promise<void> {
        if (!this.shadowMaterial) {
            throw new Error('tile-prefabs: missing shadowMaterial');
        }
        if (!this.glowMaterial) {
            throw new Error('tile-prefabs: missing glowMaterial');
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
        this.shadowMesh ??= this.createHexMesh([SHADOW], [0, 0, 0]);
        object.addComponent(MeshComponent, {mesh: this.shadowMesh, material: this.shadowMaterial});
        return object;
    }

    /** Lights up a tile. The glow moves, shrinks and disappears with it; `setGlow` controls the strength. */
    public spawnGlow(parent: Object3D): Object3D {
        const object = this.engine.scene.addObject(parent);
        this.glowMesh ??= this.createHexMesh(GLOW, GLOW_COLOR);
        object.addComponent(MeshComponent, {mesh: this.glowMesh, material: this.glowMaterial});
        return object;
    }

    /** Sets the strength of every glow, from 0 to 1. */
    public setGlow(strength: number): void {
        (this.glowMaterial as Material & {color: ArrayLike<number>}).color = [1, 1, 1, strength];
    }

    public rotateTile(object: Object3D, direction: number): void {
        object.setRotationLocal(quat.fromEuler(quat.create(), 0, EWUtils.rotationToDegrees(direction), 0));
    }

    /** Nested hexagons with vertex colors, so one shared mesh gives soft edges without a texture. */
    private createHexMesh(layers: readonly HexLayer[], color: Rgb): Mesh {
        const positions: number[] = [];
        const colors: number[] = [];
        const indices: number[] = [];
        for (const {height, rings} of layers) {
            const center = positions.length / 3;
            positions.push(0, height, 0);
            colors.push(...color, rings[0].opacity);
            rings.forEach(({radius, opacity}, ring) => {
                const first = positions.length / 3;
                for (let corner = 0; corner < 6; corner++) {
                    const angle = ((corner + 0.5) * Math.PI) / 3;
                    positions.push(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
                    colors.push(...color, opacity);
                    const outer = first + corner;
                    const nextOuter = first + ((corner + 1) % 6);
                    // Counterclockwise seen from above.
                    if (ring === 0) {
                        indices.push(center, nextOuter, outer);
                    } else {
                        indices.push(outer - 6, nextOuter - 6, outer, nextOuter - 6, nextOuter, outer);
                    }
                }
            });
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
