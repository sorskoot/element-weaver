import {ResolvedLayout} from './LayoutDefinition.ts';

/** What a run is played with. Replaying the same setup with a seed deals the same dominoes. */
export interface RunSetup {
    /** Leaderboard the score goes to. */
    readonly recordId: string;
    readonly name: string;
    readonly layout: ResolvedLayout;
    /** Seed for the domino dealer; without one every run is different. */
    readonly seed?: string;
}
