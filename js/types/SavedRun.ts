import {CellKey} from './HexTile.ts';

/** One legal placement. A run is rebuilt by dealing the same dominoes and repeating its moves. */
export interface Move {
    readonly anchor: CellKey;
    readonly direction: number;
}

/** An unfinished run. The score is only for display; continuing works it out again from the moves. */
export interface SavedRun {
    readonly recordId: string;
    readonly name: string;
    readonly layoutId: string;
    /** Seed the dominoes were dealt with. */
    readonly seed: string;
    /** True when replaying the setup deals the same dominoes again, as in a daily challenge. */
    readonly repeatable: boolean;
    readonly moves: readonly Move[];
    /** Direction the player had turned the current domino to. */
    readonly direction: number;
    readonly score: number;
}
