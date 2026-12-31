import {Material, Object3D, Texture, WonderlandEngine} from '@wonderlandengine/api';
import {MAX_PARTICLES, ParticleDefinition, ParticleSprite} from '../config/ParticleDefinitions.ts';
import {PARTICLE_EFFECTS, PARTICLE_SHEET, PARTICLE_SPRITES} from '../config/ParticleEffects.ts';
import {P13kParticles, P13kWonderlandHandle} from '../vendor/p13k-fx-wonderland.js';

interface PooledEffect {
    readonly component: P13kParticles;
    readonly handle: P13kWonderlandHandle;
    /** Pieces added by one start. */
    readonly burst: number;
}

/** Cuts one sprite out of the sheet. */
export function createSpriteTexture(engine: WonderlandEngine, sheet: ImageBitmap, sprite: ParticleSprite): Texture {
    const {columns, cellSize} = PARTICLE_SHEET;
    const index = PARTICLE_SPRITES.indexOf(sprite);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = cellSize;
    const context = canvas.getContext('2d');
    if (!context) {
        throw new Error(`particles: cannot draw ${sprite}`);
    }
    const x = (index % columns) * cellSize;
    const y = Math.floor(index / columns) * cellSize;
    context.drawImage(sheet, x, y, cellSize, cellSize, 0, 0, cellSize, cellSize);
    return engine.textures.create(canvas);
}

/**
 * One reusable effect per definition. Particles stay where they were fired, so a single effect serves every tile of
 * a type in one or two draw calls. Effects without living particles are inactive: no simulation and no draw call.
 */
export class ParticlePool {
    private readonly effects = new Map<ParticleDefinition, PooledEffect>();

    public constructor(
        private readonly parent: Object3D,
        private readonly material: Material,
        private readonly sheet: ImageBitmap
    ) {}

    /** Creates the effect up front, so its first use does not cost a frame. */
    public add(definition: ParticleDefinition): void {
        const object = this.parent.engine.scene.addObject(this.parent);
        const component = object.addComponent(P13kParticles);
        const {sprites} = definition;
        const {code, burst} = PARTICLE_EFFECTS[definition.effect];
        const handle = component.play(
            code,
            {
                alphaMaterial: this.material,
                ...(sprites.length
                    ? {
                          createTexture: (_: string, index: number) =>
                              createSpriteTexture(this.parent.engine, this.sheet, sprites[index]),
                      }
                    : {}),
            },
            false
        );
        component.active = false;
        this.effects.set(definition, {component, handle, burst});
    }

    /**
     * Fires one burst at a position in the parent's space, turned `angle` radians around the vertical axis.
     * Does nothing when the shared particle budget is used up.
     */
    public fire(definition: ParticleDefinition, position: readonly [number, number, number], angle = 0): void {
        const effect = this.effects.get(definition);
        if (!effect || this.aliveCount + effect.burst > MAX_PARTICLES) {
            return;
        }
        const {component, handle} = effect;
        component.active = true;
        handle.object.setPositionLocal(position);
        handle.object.setRotationLocal([0, Math.sin(angle / 2), 0, Math.cos(angle / 2)]);
        handle.start();
    }

    /** Switches off effects whose particles are all gone. */
    public update(): void {
        for (const {component, handle} of this.effects.values()) {
            if (component.active && !handle.aliveCount) {
                component.active = false;
            }
        }
    }

    public destroy(): void {
        for (const {handle} of this.effects.values()) {
            if (!handle.object.isDestroyed) {
                handle.object.destroy();
            }
        }
        this.effects.clear();
    }

    private get aliveCount(): number {
        let count = 0;
        for (const {component, handle} of this.effects.values()) {
            count += component.active ? handle.aliveCount : 0;
        }
        return count;
    }
}
