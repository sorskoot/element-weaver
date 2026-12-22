export interface ScoreRecord {
    readonly score: number;
    /** ISO 8601 timestamp of the end of the run. */
    readonly playedAt: string;
}

/** Outcome of one finished run, compared with earlier runs on the same layout, mode and scoring version. */
export interface RunRecord {
    readonly entry: ScoreRecord;
    /** Leaderboard after this run, best first. Contains `entry` itself when the run ranked. */
    readonly leaderboard: readonly ScoreRecord[];
    readonly isPersonalBest: boolean;
    /** False when earlier scores could not be read, so this run cannot be compared with them. */
    readonly historyKnown: boolean;
    /** False when storage failed; the leaderboard then only lasts until the page closes. */
    readonly saved: boolean;
}
