import {ReadonlySignal, signal} from '@preact/signals-core';
import {RunRecord, ScoreRecord} from '../types/ScoreRecord.ts';

export const LEADERBOARD_SIZE = 5;

export type RecordStorage = Pick<Storage, 'getItem' | 'setItem'>;

/**
 * Keeps a bounded local leaderboard per layout, mode and scoring version.
 *
 * Tie rule: when scores are equal, the earlier run stays ahead. A tie therefore never replaces a personal best
 * or pushes an older run off the board. Storage failures are reported through `saved` and never thrown.
 */
export class RecordsService {
    private readonly latest = signal<RunRecord | undefined>(undefined);
    public readonly lastRun: ReadonlySignal<RunRecord | undefined> = this.latest;
    /** Boards that could not be saved, so later runs in this session still build on them. */
    private readonly unsaved = new Map<string, readonly ScoreRecord[]>();

    /** @param openStorage Called on every access because browsers can throw on merely reading `localStorage`. */
    public constructor(
        private readonly modeId: string,
        private readonly scoringVersion: number,
        private readonly openStorage: () => RecordStorage
    ) {}

    public getLeaderboard(layoutId: string): readonly ScoreRecord[] {
        const key = this.getKey(layoutId);
        return this.unsaved.get(key) ?? this.read(key);
    }

    public submit(layoutId: string, score: number, playedAt: Date = new Date()): RunRecord {
        const key = this.getKey(layoutId);
        const previous = this.getLeaderboard(layoutId);
        const entry: ScoreRecord = {score, playedAt: playedAt.toISOString()};
        // The sort is stable, so appending the new run keeps earlier equal scores ahead of it.
        const leaderboard = [...previous, entry].sort((a, b) => b.score - a.score).slice(0, LEADERBOARD_SIZE);
        const run: RunRecord = {
            entry,
            leaderboard,
            isPersonalBest: leaderboard[0] === entry,
            saved: this.write(key, leaderboard),
        };
        this.latest.value = run;
        return run;
    }

    private getKey(layoutId: string): string {
        return `element-weaver.records.${layoutId}.${this.modeId}.v${this.scoringVersion}`;
    }

    private read(key: string): readonly ScoreRecord[] {
        try {
            const data: unknown = JSON.parse(this.openStorage().getItem(key) ?? '[]');
            if (!Array.isArray(data)) {
                return [];
            }
            return data
                .filter(isScoreRecord)
                .sort((a, b) => b.score - a.score)
                .slice(0, LEADERBOARD_SIZE);
        } catch {
            return [];
        }
    }

    private write(key: string, leaderboard: readonly ScoreRecord[]): boolean {
        try {
            this.openStorage().setItem(key, JSON.stringify(leaderboard));
            this.unsaved.delete(key);
            return true;
        } catch (error) {
            console.warn('RecordsService: could not save the score', error);
            this.unsaved.set(key, leaderboard);
            return false;
        }
    }
}

function isScoreRecord(value: unknown): value is ScoreRecord {
    const record = value as Partial<ScoreRecord> | null;
    return (
        typeof record === 'object' &&
        record !== null &&
        Number.isFinite(record.score) &&
        typeof record.playedAt === 'string' &&
        !Number.isNaN(Date.parse(record.playedAt))
    );
}
