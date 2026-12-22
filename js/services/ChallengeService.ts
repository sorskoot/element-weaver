import {ResolvedLayout} from '../types/LayoutDefinition.ts';
import {RunSetup} from '../types/RunSetup.ts';
import {createSeededRandom} from '../utils/SeededRandom.ts';

/**
 * Derives the daily challenge from the date, mode and rules version, so every player gets the same layout and
 * dominoes. The UTC date is used to give all time zones the same challenge.
 */
export class ChallengeService {
    public constructor(
        private readonly layouts: readonly ResolvedLayout[],
        private readonly modeId: string,
        private readonly rulesVersion: number
    ) {}

    public getDaily(now: Date = new Date()): RunSetup {
        const day = now.toISOString().slice(0, 10);
        const seed = `daily.${day}.${this.modeId}.v${this.rulesVersion}`;
        // A separate generator keeps the layout choice from shifting the dominoes.
        const layout = this.layouts[Math.floor(createSeededRandom(`${seed}.layout`)() * this.layouts.length)];
        const label = now.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'});
        return {recordId: `daily-${day}`, name: `Daily ${label}, ${layout.definition.name}`, layout, seed};
    }
}
