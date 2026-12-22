export interface Soundscape {
    readonly music: {
        /** Played in order, then from the start again. */
        readonly tracks: readonly string[];
        readonly volume: number;
        /** Quiet time between tracks. */
        readonly pauseSeconds: number;
    };
    readonly ambience: {
        /** Plays continuously between its loop points, in seconds. */
        readonly bed: {
            readonly url: string;
            readonly volume: number;
            readonly loopStart: number;
            readonly loopEnd: number;
        };
        /** Short sounds played now and then, each time with a different volume, pitch and direction. */
        readonly calls: {
            readonly urls: readonly string[];
            readonly minVolume: number;
            readonly maxVolume: number;
            readonly minIntervalSeconds: number;
            readonly maxIntervalSeconds: number;
        };
    };
}
