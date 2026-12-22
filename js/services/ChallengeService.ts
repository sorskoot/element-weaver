import {ReadonlySignal, Signal, signal} from '@preact/signals-core';
import {ResolvedLayout} from '../types/LayoutDefinition.ts';
import {RunSetup} from '../types/RunSetup.ts';
import {createSeededRandom} from '../utils/SeededRandom.ts';

const DAY_MS = 24 * 60 * 60 * 1000;
/** Timers stand still while a device sleeps, so the date is also checked regularly instead of only at midnight. */
const MAX_CHECK_INTERVAL_MS = 60 * 1000;

/**
 * Derives the daily challenge from the date, mode and rules version, so every player gets the same layout and
 * dominoes. The UTC date is used to give all time zones the same challenge.
 */
export class ChallengeService {
    /** Today's challenge. Runs keep the setup they started with. */
    public readonly daily: ReadonlySignal<RunSetup>;
    private readonly current: Signal<RunSetup>;

    public constructor(
        private readonly layouts: readonly ResolvedLayout[],
        private readonly modeId: string,
        private readonly rulesVersion: number
    ) {
        this.current = signal(this.getDaily());
        this.daily = this.current;
    }

    /** Replaces the challenge as soon as the UTC date changes. */
    public watchDate(): void {
        this.refresh();
        const untilMidnight = DAY_MS - (Date.now() % DAY_MS);
        setTimeout(() => this.watchDate(), Math.min(untilMidnight, MAX_CHECK_INTERVAL_MS));
    }

    /** Makes sure `daily` belongs to the current date. */
    public refresh(): void {
        const today = this.getDaily();
        if (today.recordId !== this.current.value.recordId) {
            this.current.value = today;
        }
    }

    private getDaily(now: Date = new Date()): RunSetup {
        const day = now.toISOString().slice(0, 10);
        const seed = `daily.${day}.${this.modeId}.v${this.rulesVersion}`;
        // A separate generator keeps the layout choice from shifting the dominoes.
        const layout = this.layouts[Math.floor(createSeededRandom(`${seed}.layout`)() * this.layouts.length)];
        const label = now.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'});
        return {recordId: `daily-${day}`, name: `Daily ${label}, ${layout.definition.name}`, layout, seed};
    }
}
