/** Returns the next number in [0, 1). */
export type Random = () => number;

/** Returns a seed that differs every time. */
export function createSeed(): string {
    return `${Date.now()}.${Math.random()}`;
}

/** Generator (mulberry32 over an FNV-1a hash) that yields the same sequence for the same seed on every device. */
export function createSeededRandom(seed: string): Random {
    let state = 0x811c9dc5;
    for (let i = 0; i < seed.length; i++) {
        state = Math.imul(state ^ seed.charCodeAt(i), 0x01000193);
    }
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let value = Math.imul(state ^ (state >>> 15), 1 | state);
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}
