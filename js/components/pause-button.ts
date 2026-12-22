import {
    Component,
    Material,
    Mesh,
    MeshAttribute,
    MeshComponent,
    MeshIndexType,
    PhysXComponent,
    Shape,
    WonderlandEngine,
} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {CursorTarget} from '@wonderlandengine/components';
import {GameFlowService, GameState} from '../services/GameFlowService.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';

/** Radius of the round face, in this object's units. */
const RADIUS = 0.75;
const SEGMENTS = 24;
/** Half size of the click target, in this object's units. */
const EXTENTS = [RADIUS, 0.2, RADIUS];

/** A pause symbol on the table, for input without a keyboard or controller buttons. Only shown during a run. */
export class PauseButton extends Component {
    public static TypeName = 'pause-button';

    @property.material({required: true})
    declare public material: Material;

    private target?: CursorTarget;
    private collider?: PhysXComponent;
    private unsubscribeState?: () => void;

    public static onRegister(engine: WonderlandEngine): void {
        engine.registerComponent(CursorTarget);
    }

    public start(): void {
        if (!this.material) {
            throw new Error('pause-button: missing material');
        }
        const face = Array.from({length: SEGMENTS}, (_, index): [number, number] => {
            const angle = (index / SEGMENTS) * Math.PI * 2;
            return [Math.cos(angle) * RADIUS, -Math.sin(angle) * RADIUS];
        });
        this.addShape([face], 0, [0.98, 0.96, 0.92, 1]);
        const bars = [-0.2, 0.2].map((x): [number, number][] => [
            [x - 0.1, -0.32],
            [x - 0.1, 0.32],
            [x + 0.1, 0.32],
            [x + 0.1, -0.32],
        ]);
        this.addShape(bars, 0.02, [0.22, 0.2, 0.34, 1]);

        this.target = this.object.addComponent(CursorTarget);
        // PhysX ignores object scaling, so convert the size to world units.
        const scaling = this.object.getScalingWorld();
        this.collider = this.object.addComponent(PhysXComponent, {
            shape: Shape.Box,
            extents: EXTENTS.map((extent, axis) => extent * scaling[axis]),
            static: true,
            active: false,
        });
    }

    public onActivate(): void {
        this.target?.onClick.add(this.pause);
        this.unsubscribeState = serviceLocator.get(GameFlowService).gameState.subscribe(this.onStateChanged);
    }

    public onDeactivate(): void {
        this.target?.onClick.remove(this.pause);
        this.unsubscribeState?.();
    }

    private pause = (): void => {
        serviceLocator.get(GameFlowService).pause();
    };

    private onStateChanged = (state: GameState): void => {
        const visible = state === GameState.Playing;
        this.object.setScalingLocal(visible ? [1, 1, 1] : [0, 0, 0]);
        if (this.collider) {
            this.collider.active = visible;
        }
    };

    /** Adds flat convex polygons, listed counterclockwise seen from above. */
    private addShape(polygons: [number, number][][], height: number, color: number[]): void {
        const positions: number[] = [];
        const indices: number[] = [];
        for (const polygon of polygons) {
            const base = positions.length / 3;
            polygon.forEach(([x, z]) => positions.push(x, height, z));
            for (let i = 1; i < polygon.length - 1; i++) {
                indices.push(base, base + i, base + i + 1);
            }
        }
        const mesh: Mesh = this.engine.meshes.create({
            vertexCount: positions.length / 3,
            indexData: new Uint16Array(indices),
            indexType: MeshIndexType.UnsignedShort,
        });
        mesh.attribute(MeshAttribute.Position)?.set(0, positions);
        mesh.update();
        const material = this.material.clone() as (Material & {color: ArrayLike<number>}) | null;
        if (!material) {
            throw new Error('pause-button: cannot clone material');
        }
        material.color = color;
        this.object.addComponent(MeshComponent, {mesh, material});
    }
}
