interface Note {
    readonly frequency: number;
    readonly delay: number;
    readonly duration: number;
    readonly volume: number;
}

/** Synthesizes short, soft cues, so no audio files need to load before the first move. */
export class CuePlayer {
    private context?: AudioContext;

    /** A low wooden knock. */
    public playPlacement(): void {
        this.play('triangle', [
            {frequency: 196, delay: 0, duration: 0.09, volume: 0.25},
            {frequency: 98, delay: 0, duration: 0.14, volume: 0.25},
        ]);
    }

    /** Two rising notes per matched group. */
    public playMatch(groups: number): void {
        const notes = [523.25, 659.25, 783.99, 1046.5].slice(0, 2 * groups);
        this.play(
            'sine',
            notes.map((frequency, index) => ({frequency, delay: 0.12 + index * 0.09, duration: 0.3, volume: 0.14}))
        );
    }

    /** A slower held chord, clearly longer than a match. */
    public playBoardCleared(): void {
        this.play(
            'sine',
            [392, 523.25, 659.25, 783.99].map((frequency, index) => ({
                frequency,
                delay: 0.5 + index * 0.14,
                duration: 1.1,
                volume: 0.1,
            }))
        );
    }

    private play(type: OscillatorType, notes: readonly Note[]): void {
        if (!this.context) {
            if (typeof AudioContext === 'undefined') {
                return;
            }
            this.context = new AudioContext();
        }
        const context = this.context;
        // Browsers start audio suspended; moves follow a click, so resuming is allowed here.
        void context.resume().catch(() => undefined);
        for (const {frequency, delay, duration, volume} of notes) {
            const start = context.currentTime + delay;
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            oscillator.type = type;
            oscillator.frequency.value = frequency;
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(volume, start + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
            oscillator.connect(gain).connect(context.destination);
            oscillator.start(start);
            oscillator.stop(start + duration);
        }
    }
}
