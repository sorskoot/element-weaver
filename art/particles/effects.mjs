/**
 * Particle motion, in tile units (1 = the radius of a board cell). One effect per family; the game swaps the
 * textures for a tile's own sprites, so the textures here only stand in for them in Particle Lab.
 *
 * Every matched tile must be gone when the post-move lock ends and its pieces about 0.3 s later. A burst starts
 * 130 ms before the end, so `life` times `1 + lifeRand` stays below 0.45 s.
 */
const POP = [0, 0.5, 0.2, 1, 1, 0.8];
const STAY = [0, 1, 0.7, 1, 1, 0];
const WHITE = {colA: '#FFFFFF', colB: '#FFFFFF', colC: '#FFFFFF'};

const texture = (name, layer) => ({
    name,
    size: 64,
    seed: 2,
    layers: [{type: 0, a: 0.5, b: 0.5, c: 0.5, d: 0, blend: 0, opacity: 1, ...layer}],
});
const PETAL = texture('Petal', {
    type: 8,
    formula: 'Math.max(0,Math.min(1,(.45-Math.abs(x)*(.7+.6*y*y)-y*y*.5)*14))',
});
const DOT = texture('Dot', {a: 0.8, b: 0.4});
/** A soft disc with a little uneven smoke taken out. */
const DUST = texture('Dust', {a: 0, b: 0.14, c: 0});
DUST.layers.push({type: 4, a: 0.15, b: 0.35, c: 0.8, d: 0.2, blend: 2, opacity: 0.35});

const emitter = (name, burst, num, changes) => ({
    name, tex: 0, enabled: true, num, rate: 1, life: 0.39, lifeRand: 0.12,
    shape: 3, sx: 0.2, sy: 0, sz: 0.2, px: 0, py: 0, pz: 0, dx: 0, dy: 1, dz: 0, spread: 70,
    speed: 2, speedRand: 0.2, gravity: 0, drag: 0, turb: 0, turbFreq: 1,
    s0: 0.4, s1: 0.4, sizeRand: 0.3, spin: 0, spinRand: 1, ...WHITE, intensity: 1, blend: 0,
    loop: false, prewarm: false, burst, stretch: 0, depthWrite: false, localSpace: false,
    alpha: STAY, size: POP, ...changes,
});

export const EFFECTS = {
    /** Open outward, then flutter down. */
    petals: {
        textures: [PETAL],
        emitters: [
            emitter('Petals', 4, 48, {speed: 3, drag: 3.5, gravity: -5, turb: 3, turbFreq: 2, spin: 200, s0: 0.78, s1: 0.72}),
        ],
    },
    /** Rise a little and rock from side to side. */
    leaves: {
        textures: [PETAL],
        emitters: [
            emitter('Leaves', 4, 48, {speed: 2, drag: 3, gravity: -2, turb: 6, turbFreq: 1, spin: 110, s0: 0.82, s1: 0.76}),
        ],
    },
    /** Short arc with a quick fall. */
    droplets: {
        textures: [DOT, DOT],
        emitters: [
            emitter('Drops', 3, 36, {spread: 38, speed: 2.8, gravity: -11, spin: 40, s0: 0.58, s1: 0.48}),
            emitter('Small drops', 1, 12, {tex: 1, spread: 38, speed: 3, gravity: -11, spin: 160, s0: 0.38, s1: 0.32}),
        ],
    },
    /** Soft puff with a few heavier bits. */
    crumbs: {
        textures: [DOT, DOT],
        emitters: [
            emitter('Puff', 2, 24, {speed: 2.2, drag: 5, gravity: 1, turb: 2, spin: 60, s0: 0.5, s1: 0.75}),
            emitter('Heavy bits', 2, 24, {tex: 1, spread: 42, speed: 2.6, gravity: -10, spin: 260, s0: 0.56, s1: 0.5}),
        ],
    },
    /** One puff of felt dust, fired once per side of a tile. Leaves along +X. */
    dust: {
        textures: [DUST],
        emitters: [
            emitter('Dust', 1, 24, {
                life: 0.32, lifeRand: 0.1, shape: 0, dx: 1, dy: 0.15, spread: 14, speed: 2.2, drag: 4, spin: 60, s0: 0.9, s1: 1.9,
                colA: '#EDE9D8', colB: '#E3DFCA', colC: '#D6D3BA', alpha: [0, 0.9, 0.35, 0.7, 1, 0],
            }),
        ],
    },
    /** A few gold glints shared by the groups of one move. */
    glints: {
        textures: [texture('Glint', {type: 3, a: 0.25, b: 0.55, c: 0.35, d: 0.1})],
        emitters: [
            emitter('Glints', 2, 12, {spread: 40, speed: 2.4, drag: 3, spin: 50, s0: 0.7, s1: 0.45, size: [0, 0.2, 0.3, 1, 1, 0.3]}),
        ],
    },
    /** One petal or leaf at the board edge, fired around the board when it is cleared. Leaves along +X. */
    edge: {
        textures: [PETAL],
        emitters: [
            emitter('Edge', 1, 12, {
                life: 1.3, lifeRand: 0.15, shape: 3, sx: 0.3, sz: 0.3, dx: 0.3, dy: 1, spread: 18, speed: 2.6, speedRand: 0.15,
                gravity: -2.1, drag: 1.2, turb: 0.8, turbFreq: 1, spin: 130, s0: 1, s1: 1, alpha: [0, 1, 0.8, 1, 1, 0],
            }),
        ],
    },
};
