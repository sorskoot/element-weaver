import {Soundscape} from '../types/Soundscape.ts';

const FADE_SECONDS = 2;

const randomBetween = (min: number, max: number): number => min + Math.random() * (max - min);

/** Plays background music and ambience. Nothing is downloaded until {@link unlock} and the part is enabled. */
export class SoundscapePlayer {
    private context?: AudioContext;
    private musicGain?: GainNode;
    private ambienceGain?: GainNode;
    private track?: HTMLAudioElement;
    private trackIndex = 0;
    private readonly calls = new Map<string, AudioBuffer>();
    private bedPlaying = false;
    private ambienceLoading = false;
    private musicEnabled = false;
    private ambienceEnabled = false;
    private suspended = false;
    private musicTimer?: ReturnType<typeof setTimeout>;
    private callTimer?: ReturnType<typeof setTimeout>;

    public constructor(private readonly soundscape: Soundscape) {}

    /** Starts audio. Browsers only allow this from a click, touch or key press; resolves to whether it worked. */
    public async unlock(): Promise<boolean> {
        if (typeof AudioContext === 'undefined') {
            return false;
        }
        if (!this.context) {
            this.context = new AudioContext();
            this.musicGain = this.createSilentGain(this.context);
            this.ambienceGain = this.createSilentGain(this.context);
            this.applyMusic();
            this.applyAmbience();
        }
        if (!this.suspended) {
            // Without permission this promise stays pending in some browsers, so callers must not rely on it settling.
            await this.context.resume().catch(() => undefined);
            if (this.musicEnabled && this.track?.paused && !this.track.ended) {
                this.playTrack();
            }
            void this.loadAmbience();
        }
        return this.context.state === 'running';
    }

    public setMusicEnabled(enabled: boolean): void {
        if (this.musicEnabled !== enabled) {
            this.musicEnabled = enabled;
            this.applyMusic();
        }
    }

    public setAmbienceEnabled(enabled: boolean): void {
        if (this.ambienceEnabled !== enabled) {
            this.ambienceEnabled = enabled;
            this.applyAmbience();
        }
    }

    /** Holds all sound, for example while the page is hidden. */
    public setSuspended(suspended: boolean): void {
        if (this.suspended === suspended) {
            return;
        }
        this.suspended = suspended;
        if (!this.context) {
            return;
        }
        if (suspended) {
            this.track?.pause();
            void this.context.suspend().catch(() => undefined);
        } else {
            void this.unlock();
        }
    }

    private createSilentGain(context: AudioContext): GainNode {
        const gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(context.destination);
        return gain;
    }

    private fade(gain: GainNode, volume: number): void {
        const now = gain.context.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(volume, now, FADE_SECONDS / 4);
    }

    private applyMusic(): void {
        if (!this.context || !this.musicGain) {
            return;
        }
        clearTimeout(this.musicTimer);
        this.fade(this.musicGain, this.musicEnabled ? this.soundscape.music.volume : 0);
        if (this.musicEnabled) {
            this.playTrack();
        } else {
            this.musicTimer = setTimeout(() => this.track?.pause(), FADE_SECONDS * 1000);
        }
    }

    /** Continues the current track. Tracks stream, because decoded music would take tens of megabytes. */
    private playTrack(): void {
        const {tracks} = this.soundscape.music;
        if (!this.context || !this.musicGain || !tracks.length) {
            return;
        }
        if (!this.track) {
            this.track = new Audio(tracks[this.trackIndex]);
            this.track.addEventListener('ended', this.onTrackEnded);
            this.context.createMediaElementSource(this.track).connect(this.musicGain);
        }
        if (!this.suspended) {
            this.track.play().catch((error: unknown) => {
                // Pausing during loading and playing without permission are expected; both are retried later.
                if (!(error instanceof DOMException && ['AbortError', 'NotAllowedError'].includes(error.name))) {
                    console.warn('SoundscapePlayer: could not play music', error);
                }
            });
        }
    }

    private onTrackEnded = (): void => {
        const {tracks, pauseSeconds} = this.soundscape.music;
        this.trackIndex = (this.trackIndex + 1) % tracks.length;
        if (this.track) {
            // Setting the source also rewinds, so turning music off and on during the quiet time starts the next track.
            this.track.src = tracks[this.trackIndex];
        }
        clearTimeout(this.musicTimer);
        if (this.musicEnabled) {
            this.musicTimer = setTimeout(() => this.playTrack(), pauseSeconds * 1000);
        }
    };

    private applyAmbience(): void {
        if (!this.context || !this.ambienceGain) {
            return;
        }
        clearTimeout(this.callTimer);
        this.fade(this.ambienceGain, this.ambienceEnabled ? 1 : 0);
        if (!this.ambienceEnabled) {
            return;
        }
        void this.loadAmbience();
        this.scheduleCall();
    }

    /** Downloads the parts that are still missing, so a failed download is tried again the next time. */
    private async loadAmbience(): Promise<void> {
        const {context, ambienceGain} = this;
        if (!context || !ambienceGain || !this.ambienceEnabled || this.ambienceLoading) {
            return;
        }
        this.ambienceLoading = true;
        const {bed, calls} = this.soundscape.ambience;
        const loadBed = async (): Promise<void> => {
            const buffer = await this.loadBuffer(context, bed.url);
            if (buffer) {
                this.bedPlaying = true;
                this.playBed(context, ambienceGain, buffer);
            }
        };
        const loadCall = async (url: string): Promise<void> => {
            const buffer = await this.loadBuffer(context, url);
            if (buffer) {
                this.calls.set(url, buffer);
            }
        };
        const missingCalls = calls.urls.filter((url) => !this.calls.has(url));
        await Promise.all([...(this.bedPlaying ? [] : [loadBed()]), ...missingCalls.map(loadCall)]);
        this.ambienceLoading = false;
    }

    private async loadBuffer(context: AudioContext, url: string): Promise<AudioBuffer | undefined> {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return await context.decodeAudioData(await response.arrayBuffer());
        } catch (error) {
            console.warn(`SoundscapePlayer: could not load ${url}`, error);
            return undefined;
        }
    }

    private playBed(context: AudioContext, output: GainNode, buffer: AudioBuffer): void {
        const {bed} = this.soundscape.ambience;
        const source = context.createBufferSource();
        const gain = context.createGain();
        source.buffer = buffer;
        source.loop = true;
        source.loopStart = bed.loopStart;
        source.loopEnd = bed.loopEnd;
        gain.gain.setValueAtTime(0, context.currentTime);
        gain.gain.linearRampToValueAtTime(bed.volume, context.currentTime + FADE_SECONDS);
        source.connect(gain).connect(output);
        source.start(0, bed.loopStart);
    }

    private scheduleCall(): void {
        const {minIntervalSeconds, maxIntervalSeconds} = this.soundscape.ambience.calls;
        this.callTimer = setTimeout(() => {
            this.playCall();
            this.scheduleCall();
        }, randomBetween(minIntervalSeconds, maxIntervalSeconds) * 1000);
    }

    private playCall(): void {
        const calls = [...this.calls.values()];
        if (!calls.length || !this.context || !this.ambienceGain || this.context.state !== 'running') {
            return;
        }
        const {minVolume, maxVolume} = this.soundscape.ambience.calls;
        const source = this.context.createBufferSource();
        const gain = this.context.createGain();
        const panner = this.context.createStereoPanner();
        source.buffer = calls[Math.floor(Math.random() * calls.length)];
        source.playbackRate.value = randomBetween(0.92, 1.06);
        gain.gain.value = randomBetween(minVolume, maxVolume);
        panner.pan.value = randomBetween(-0.8, 0.8);
        source.connect(gain).connect(panner).connect(this.ambienceGain);
        source.start();
    }
}
