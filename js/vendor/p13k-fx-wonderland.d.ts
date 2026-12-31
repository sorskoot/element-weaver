import { Component } from '@wonderlandengine/api';
import type { ComponentProperty, Material, Object3D, Texture, WonderlandEngine } from '@wonderlandengine/api';
export interface P13kWonderlandOptions {
    /** Material whose pipeline alpha-blends. Defaults to a new material on the pipeline "P13K Alpha". */
    alphaMaterial?: Material | null;
    /** Material whose pipeline blends additively. Defaults to a new material on "P13K Additive". */
    additiveMaterial?: Material | null;
    /** Replace the procedural canvas texture, for example with a baked image. */
    createTexture?: (textureString: string, index: number, engine: WonderlandEngine) => Texture;
}
export interface P13kWonderlandHandle {
    /** Holds the whole effect; move or re-parent this to move it. */
    object: Object3D;
    /** One child of `object` per enabled emitter. */
    nodes: Object3D[];
    textures: Texture[];
    /** Starts every emitter. One-shot emitters fire again. */
    start(): void;
    /** Stops emitting; living particles finish. */
    stop(): void;
    /** Number of living particles. */
    readonly aliveCount: number;
    /** Destroys the objects, particle effects, mesh and textures created by this call. */
    dispose(): void;
}
/** Component `p13k-particles`: plays an effect on its object. */
export declare class P13kParticles extends Component {
    static TypeName: string;
    static Properties: Record<string, ComponentProperty>;
    /** A P13K1 string, system JSON text, or the URL of a `.p13k.json` file. */
    effect: string;
    alphaMaterial: Material | null;
    additiveMaterial: Material | null;
    autoStart: boolean;
    /** The running effect, or null while nothing is loaded. */
    get handle(): P13kWonderlandHandle | null;
    /** Loads a P13K1 string, JSON text or the URL of a JSON file, replacing the current effect. */
    load(effect: string): Promise<P13kWonderlandHandle | null>;
    /** Replaces the current effect with an effect string, number array or system object. */
    play(effect: string | number[] | object, options?: P13kWonderlandOptions, autoStart?: boolean): P13kWonderlandHandle;
}
/** Spawns an effect under `parent` (or the scene root). `effect` is a P13K1 string, its numeric array form, or a system JSON object. */
export declare function p13kFxWonderland(
    engine: WonderlandEngine,
    effect: string | number[] | object,
    parent?: Object3D | null,
    options?: P13kWonderlandOptions
): P13kWonderlandHandle;
export declare function p13kTx(texture: string): HTMLCanvasElement;
export declare function p13kDecode(effect: string): number[];
