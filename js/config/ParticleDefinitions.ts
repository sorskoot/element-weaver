import type {TileKind} from '../types/HexTile.ts';
import {PARTICLE_EFFECTS, PARTICLE_SPRITES} from './ParticleEffects.ts';

export type ParticleSprite = (typeof PARTICLE_SPRITES)[number];

export interface ParticleDefinition {
    readonly effect: keyof typeof PARTICLE_EFFECTS;
    /** One sprite per texture of the effect. Without sprites the effect keeps its own textures. */
    readonly sprites: readonly ParticleSprite[];
}

/** Pieces that fly off a matched tile. Types in one family move alike and differ in sprites only. */
export const ELEMENT_BURSTS: Readonly<Record<TileKind, ParticleDefinition>> = {
    'sunflower': {effect: 'petals', sprites: ['petal-sunflower']},
    'daisy': {effect: 'petals', sprites: ['petal-daisy']},
    'poppy': {effect: 'petals', sprites: ['petal-poppy']},
    'lavender': {effect: 'petals', sprites: ['floret-lavender']},
    'leaf': {effect: 'leaves', sprites: ['leaf']},
    'clover': {effect: 'leaves', sprites: ['clover']},
    'carrot': {effect: 'leaves', sprites: ['frond-carrot']},
    'feather': {effect: 'leaves', sprites: ['barb-feather']},
    'raindrop': {effect: 'droplets', sprites: ['drop-rain', 'drop-rain']},
    'berry': {effect: 'droplets', sprites: ['drop-berry', 'drop-berry']},
    'strawberry': {effect: 'droplets', sprites: ['drop-strawberry', 'seed-strawberry']},
    'mushroom': {effect: 'crumbs', sprites: ['spore-mushroom', 'crumb-mushroom']},
    'acorn': {effect: 'crumbs', sprites: ['shell-acorn', 'crumb-acorn']},
    'pine-cone': {effect: 'crumbs', sprites: ['scale-pine-cone', 'scale-pine-cone']},
    'pumpkin': {effect: 'crumbs', sprites: ['crumb-pumpkin', 'seed-pumpkin']},
};

/** Drawn by `DustRings`, not as particles. */
export const DUST_SPRITE: ParticleSprite = 'dust';
export const GROUP_GLINTS: ParticleDefinition = {effect: 'glints', sprites: ['glint']};
/** Fired in turn around a cleared board. */
export const BOARD_CLEAR: readonly ParticleDefinition[] = [
    {effect: 'edge', sprites: ['petal-sunflower']},
    {effect: 'edge', sprites: ['leaf']},
    {effect: 'edge', sprites: ['petal-poppy']},
];

/** Shared by all effects, to protect the frame rate on Quest. New pieces are skipped above it. */
export const MAX_PARTICLES = 100;
