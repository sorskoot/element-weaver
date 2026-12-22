import {Soundscape} from '../types/Soundscape.ts';

/** Files live in `static/audio`, which is packaged as `audio`. `art/audio/build_audio.mjs` builds them. */
export const GARDEN_SOUNDSCAPE: Soundscape = {
    music: {
        tracks: ['audio/forget-me-not.mp3', 'audio/contemplation.mp3'],
        volume: 0.45,
        pauseSeconds: 15,
    },
    ambience: {
        // The file repeats its ends beyond the loop points, so the loop stays seamless after MP3 encoding.
        bed: {url: 'audio/breeze.mp3', volume: 0.35, loopStart: 0.25, loopEnd: 40.25},
        calls: {
            urls: [1, 2, 3, 4, 5, 6].map((index) => `audio/bird-${index}.mp3`),
            minVolume: 0.15,
            maxVolume: 0.45,
            minIntervalSeconds: 5,
            maxIntervalSeconds: 16,
        },
    },
};
