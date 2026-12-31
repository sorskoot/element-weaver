import {Material, Mesh, MeshAttribute, MeshComponent, MeshIndexType, Object3D, Texture} from '@wonderlandengine/api';

const PUFFS = 6;
/** Final size, in tile units: distance from the tile to the middle of each puff, and half the width of a puff. */
const PUFF_DISTANCE = 1.2;
const PUFF_RADIUS = 1.15;
/** A ring starts this much smaller, so its puffs come out from under the sides of the tile. */
const START_SCALE = 0.6;
const DUST_SECONDS = 0.35;
const FADE_IN_SHARE = 0.12;
const OPACITY = 0.85;
/** Two dominoes in quick succession, two halves each. */
const POOL_SIZE = 4;

interface Ring {
    readonly object: Object3D;
    readonly material: Material & {color: ArrayLike<number>};
    elapsed: number;
}

/**
 * Rings of dust around landing tiles. The puffs lie flat above the felt instead of facing the camera, so the sides of
 * neighboring tiles hide them; a puff that faces the camera leans into those tiles and shows a straight cut.
 */
export class DustRings {
    private readonly rings: Ring[];
    private next = 0;

    public constructor(parent: Object3D, material: Material, texture: Texture) {
        const mesh = this.createMesh(parent);
        this.rings = Array.from({length: POOL_SIZE}, () => {
            const ringMaterial = material.clone() as (Ring['material'] & {flatTexture: Texture}) | null;
            if (!ringMaterial) {
                throw new Error('dust-rings: cannot clone material');
            }
            ringMaterial.flatTexture = texture;
            const object = parent.engine.scene.addObject(parent);
            object.addComponent(MeshComponent, {mesh, material: ringMaterial});
            object.setScalingLocal([0, 0, 0]);
            return {object, material: ringMaterial, elapsed: DUST_SECONDS};
        });
    }

    /** Starts one ring at a position in the parent's space. */
    public fire(position: readonly [number, number, number]): void {
        const ring = this.rings[this.next];
        this.next = (this.next + 1) % this.rings.length;
        ring.object.setPositionLocal(position);
        ring.elapsed = 0;
        this.show(ring);
    }

    public update(dt: number): void {
        for (const ring of this.rings) {
            if (ring.elapsed < DUST_SECONDS) {
                ring.elapsed += dt;
                this.show(ring);
            }
        }
    }

    private show({object, material, elapsed}: Ring): void {
        const time = elapsed / DUST_SECONDS;
        if (time >= 1) {
            object.setScalingLocal([0, 0, 0]);
            return;
        }
        const scale = 1 - (1 - START_SCALE) * (1 - time) ** 3;
        const fade = time < FADE_IN_SHARE ? time / FADE_IN_SHARE : (1 - time) / (1 - FADE_IN_SHARE);
        object.setScalingLocal([scale, 1, scale]);
        material.color = [1, 1, 1, OPACITY * fade];
    }

    private createMesh(parent: Object3D): Mesh {
        const positions: number[] = [];
        const coordinates: number[] = [];
        const indices: number[] = [];
        for (let puff = 0; puff < PUFFS; puff++) {
            const angle = (puff * Math.PI * 2) / PUFFS;
            // An uneven turn per puff hides that they share one sprite.
            const turn = puff * 2.4;
            const base = positions.length / 3;
            for (let corner = 0; corner < 4; corner++) {
                const direction = turn + (corner * Math.PI) / 2;
                positions.push(
                    Math.cos(angle) * PUFF_DISTANCE + Math.cos(direction) * PUFF_RADIUS * Math.SQRT2,
                    0,
                    Math.sin(angle) * PUFF_DISTANCE + Math.sin(direction) * PUFF_RADIUS * Math.SQRT2
                );
                coordinates.push(corner === 1 || corner === 2 ? 1 : 0, corner > 1 ? 1 : 0);
            }
            // Counterclockwise seen from above.
            indices.push(base, base + 2, base + 1, base, base + 3, base + 2);
        }
        const vertexCount = positions.length / 3;
        const mesh = parent.engine.meshes.create({
            vertexCount,
            indexData: new Uint16Array(indices),
            indexType: MeshIndexType.UnsignedShort,
        });
        mesh.attribute(MeshAttribute.Position)?.set(0, positions);
        mesh.attribute(MeshAttribute.TextureCoordinate)?.set(0, coordinates);
        mesh.attribute(MeshAttribute.Color)?.set(0, new Array<number>(vertexCount * 4).fill(1));
        mesh.update();
        return mesh;
    }
}
