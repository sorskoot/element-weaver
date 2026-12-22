import {Component, Material, Mesh, MeshAttribute, MeshComponent, MeshIndexType, Object3D} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {HexagonTile} from '../classes/HexagonTile.ts';
import {GamePlayService} from '../services/GamePlayService.ts';
import {TileInteractionService} from '../services/TileInteractionService.ts';
import {PlacementTarget} from '../types/DominoPiece.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';

/** Straight strip on the table, from start to end. */
interface Bar {
    readonly from: readonly [number, number];
    readonly to: readonly [number, number];
}

const BAR_WIDTH = 0.1;
/** The dark backing sticks out this far, so the cue stays visible on light and dark tiles. */
const BACKING = 0.05;
const RIM_RADIUS = 0.84;
const CROSS_SIZE = 0.32;

const CORNERS = [0, 1, 2, 3, 4, 5].map((index): [number, number] => {
    const angle = ((index + 0.5) * Math.PI) / 3;
    return [Math.cos(angle) * RIM_RADIUS, Math.sin(angle) * RIM_RADIUS];
});

/** Covers part of every hexagon edge; `gap` is the open share in the middle. */
function createRim(gap: number): Bar[] {
    return CORNERS.flatMap((start, index) => {
        const end = CORNERS[(index + 1) % 6];
        const at = (share: number): [number, number] => [
            start[0] + (end[0] - start[0]) * share,
            start[1] + (end[1] - start[1]) * share,
        ];
        return gap
            ? [
                  {from: start, to: at((1 - gap) / 2)},
                  {from: at((1 + gap) / 2), to: end},
              ]
            : [{from: start, to: end}];
    });
}

const CROSS: Bar[] = [
    {from: [-CROSS_SIZE, -CROSS_SIZE], to: [CROSS_SIZE, CROSS_SIZE]},
    {from: [-CROSS_SIZE, CROSS_SIZE], to: [CROSS_SIZE, -CROSS_SIZE]},
];

type Status = PlacementTarget['status'];
/** `landing` marks both cells of a legal move. */
type Shape = Status | 'landing';

const OBSTRUCTED = [...createRim(0.4), ...CROSS];

/** Heights sit just above the surface being marked: felt, a tile (0.4 high) or a flattened stone. */
const SHAPES: Record<Shape, {readonly bars: readonly Bar[]; readonly height: number}> = {
    free: {bars: createRim(0), height: 0.06},
    landing: {bars: createRim(0), height: 0.06},
    taken: {bars: OBSTRUCTED, height: 0.46},
    blocked: {bars: OBSTRUCTED, height: 0.34},
    // Beyond the edge only the cross is drawn, so it never looks like an extra space.
    outside: {bars: CROSS, height: 0.12},
};

/**
 * Traces the landing cells of a legal move in gold, and explains why a domino does not fit: a cross and broken rim on each obstructed half and a closed rim on a
 * half that would fit. The shapes carry the meaning, so it works without color, sound or a mouse pointer.
 */
export class PlacementCue extends Component {
    public static TypeName = 'placement-cue';

    @property.material({required: true})
    declare public material: Material;

    /** One object per shape for each half of the domino. */
    private halves: Record<Shape, Object3D>[] = [];
    private unsubscribeHover?: () => void;

    private get gameplay(): GamePlayService {
        return serviceLocator.get(GamePlayService);
    }

    public start(): void {
        if (!this.material) {
            throw new Error('placement-cue: missing material');
        }
        const light = this.createMaterial([0.98, 0.96, 0.92, 1]);
        const dark = this.createMaterial([0.22, 0.2, 0.34, 1]);
        const gold = this.createMaterial([1, 0.93, 0.6, 1]);
        const amber = this.createMaterial([0.86, 0.66, 0.26, 1]);
        const shapes = Object.entries(SHAPES).map(([name, {bars}]) => ({
            name,
            front: this.createMesh(bars, 0, 0.02),
            back: this.createMesh(bars, BACKING, 0),
        }));
        this.halves = [0, 1].map(() => {
            const objects = shapes.map(({name, front, back}) => {
                const object = this.engine.scene.addObject(this.object);
                const legal = name === 'landing';
                object.addComponent(MeshComponent, {mesh: back, material: legal ? amber : dark});
                object.addComponent(MeshComponent, {mesh: front, material: legal ? gold : light});
                return [name, object];
            });
            return Object.fromEntries(objects);
        });
        this.hide();
    }

    public onActivate(): void {
        this.gameplay.onQueueChanged.add(this.hide);
        this.gameplay.onPieceRotated.add(this.refresh);
        this.unsubscribeHover = serviceLocator.get(TileInteractionService).currentHoveredTile.subscribe(this.refresh);
    }

    public onDeactivate(): void {
        this.gameplay.onQueueChanged.remove(this.hide);
        this.gameplay.onPieceRotated.remove(this.refresh);
        this.unsubscribeHover?.();
        this.hide();
    }

    /** Also runs after each move: the pointer still rests on the tile just placed, which is not a mistake. */
    private hide = (): void => {
        for (const half of this.halves) {
            for (const object of Object.values(half)) {
                object.setScalingLocal([0, 0, 0]);
            }
        }
    };

    private refresh = (): void => {
        this.hide();
        const anchor = serviceLocator.get(TileInteractionService).currentHoveredTile.value;
        const targets = anchor && this.gameplay.getTargets(anchor.id);
        if (!anchor || !targets) {
            return;
        }
        const legal = targets.every(({status}) => status === 'free');
        targets.forEach(({cell, status}, index) => {
            const {x, y} = this.getPosition(anchor, cell, status === 'outside');
            const shape = legal ? 'landing' : status;
            const object = this.halves[index][shape];
            object.setPositionLocal([x, SHAPES[shape].height, y]);
            object.setScalingLocal([1, 1, 1]);
        });
    };

    /** A half beyond the board is marked on the edge it crosses. */
    private getPosition(anchor: HexagonTile, cell: HexagonTile, outside: boolean): {x: number; y: number} {
        const target = cell.to2D();
        if (!outside) {
            return target;
        }
        const origin = anchor.to2D();
        return {x: (origin.x + target.x) / 2, y: (origin.y + target.y) / 2};
    }

    private createMaterial(color: number[]): Material {
        const material = this.material.clone() as (Material & {color: ArrayLike<number>}) | null;
        if (!material) {
            throw new Error('placement-cue: cannot clone material');
        }
        material.color = color;
        return material;
    }

    private createMesh(bars: readonly Bar[], grow: number, y: number): Mesh {
        const positions: number[] = [];
        const indices: number[] = [];
        for (const {from, to} of bars) {
            const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
            const direction = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
            const side = BAR_WIDTH / 2 + grow;
            const base = positions.length / 3;
            for (const [end, along, across] of [
                [from, -side, -side],
                [from, -side, side],
                [to, side, side],
                [to, side, -side],
            ] as const) {
                positions.push(
                    end[0] + direction[0] * along - direction[1] * across,
                    y,
                    end[1] + direction[1] * along + direction[0] * across
                );
            }
            // Counterclockwise seen from above.
            indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
        const mesh = this.engine.meshes.create({
            vertexCount: positions.length / 3,
            indexData: new Uint16Array(indices),
            indexType: MeshIndexType.UnsignedShort,
        });
        mesh.attribute(MeshAttribute.Position)?.set(0, positions);
        mesh.update();
        return mesh;
    }
}
