/**
 * Builds the soundscape in static/audio from CC0 sources. See static/audio/CREDITS.md for where they come from.
 *
 * Usage: node art/audio/build_audio.mjs <folder with the downloaded sources>
 */
import {execFileSync} from 'node:child_process';
import {mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import ffmpeg from '@ffmpeg-installer/ffmpeg';

const sources = process.argv[2];
if (!sources) {
    throw new Error('Pass the folder with the downloaded sources');
}
const output = resolve(dirname(fileURLToPath(import.meta.url)), '../../static/audio');
mkdirSync(output, {recursive: true});

function encode(input, name, filter, bitrate) {
    const target = join(output, name);
    execFileSync(ffmpeg.path, [
        ...['-v', 'error', '-y', '-i', input, '-map', '0:a', '-map_metadata', '-1', '-af', filter],
        ...['-ar', '44100', '-c:a', 'libmp3lame', '-b:a', bitrate, target],
    ]);
}

// Music. Both tracks end up near -23 LUFS.
encode(join(sources, 'forget_me_not_in_f_major_0.ogg'), 'forget-me-not.mp3', 'volume=-0.6dB', '128k');
// The recording stops mid-chord, so fade it out.
encode(
    join(sources, 'Contemplation.mp3'),
    'contemplation.mp3',
    'volume=3.8dB,afade=t=in:d=2,afade=t=out:st=112:d=8',
    '128k'
);

// Whistled phrases, without the harsh trills and caws between them. The filters and echo push them into the distance.
const PHRASES = [
    [0.36, 1.3],
    [1.45, 3.4],
    [5.05, 7.12],
    [9.86, 11.28],
    [11.42, 12.4],
    [15.4, 17.34],
];
PHRASES.forEach(([start, end], index) => {
    const fadeOut = end - start - 0.08;
    encode(
        join(sources, 'birds-isaiah658_0.ogg'),
        `bird-${index + 1}.mp3`,
        `atrim=${start}:${end},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st=${fadeOut}:d=0.08,` +
            'highpass=f=1200,lowpass=f=6500,apad=pad_len=30000,aecho=0.8:0.7:90|170|290:0.25|0.16|0.08,' +
            'aformat=channel_layouts=mono',
        '64k'
    );
});

// Breeze: filtered noise that swells slowly. Everything repeats after LOOP_SECONDS, so the loop has no seam.
const RATE = 44100;
const LOOP_SECONDS = 40;
/** Repeated at both ends, so the loop points stay clear of the silence MP3 encoding adds. Matches the config. */
const MARGIN_SECONDS = 0.25;
const length = RATE * LOOP_SECONDS;

let seed = 20261222;
function random() {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function bandNoise(low, high) {
    const noise = Float32Array.from({length}, () => random() * 2 - 1);
    const result = new Float32Array(length);
    const lowpass = 1 - Math.exp((-2 * Math.PI * high) / RATE);
    const highpass = 1 - Math.exp((-2 * Math.PI * low) / RATE);
    let a = 0;
    let b = 0;
    let c = 0;
    // The first pass only settles the filters, which makes the second pass periodic.
    for (let i = 0; i < length * 2; i++) {
        a += lowpass * (noise[i % length] - a);
        b += lowpass * (a - b);
        c += highpass * (b - c);
        result[i % length] = b - c;
    }
    const rms = Math.sqrt(result.reduce((sum, value) => sum + value * value, 0) / length);
    return result.map((value) => value / rms);
}

function gusts(floor) {
    const waves = [1, 2, 3, 5, 7].map((cycles) => ({cycles, phase: random() * Math.PI * 2, size: 1 / Math.sqrt(cycles)}));
    const total = waves.reduce((sum, {size}) => sum + size, 0);
    return (time) => {
        const swell = waves.reduce(
            (sum, {cycles, phase, size}) => sum + size * Math.sin((2 * Math.PI * cycles * time) / LOOP_SECONDS + phase),
            0
        );
        return floor + (1 - floor) * (0.5 + swell / total / 2) ** 2;
    };
}

const breeze = gusts(0.25);
const rustle = gusts(0.05);
const margin = Math.round(MARGIN_SECONDS * RATE);
const samples = new Float32Array((length + margin * 2) * 2);
for (const channel of [0, 1]) {
    const lowBand = bandNoise(90, 420);
    const leafBand = bandNoise(1600, 4200);
    for (let i = 0; i < length + margin * 2; i++) {
        const source = (i - margin + length) % length;
        const time = source / RATE;
        samples[i * 2 + channel] = lowBand[source] * breeze(time) * 0.09 + leafBand[source] * rustle(time) * 0.035;
    }
}
const raw = join(output, 'breeze.f32');
writeFileSync(raw, samples);
try {
    execFileSync(ffmpeg.path, [
        ...['-v', 'error', '-y', '-f', 'f32le', '-ar', `${RATE}`, '-ac', '2', '-i', raw],
        ...['-c:a', 'libmp3lame', '-b:a', '96k', join(output, 'breeze.mp3')],
    ]);
} finally {
    rmSync(raw);
}
