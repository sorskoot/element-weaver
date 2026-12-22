import {ReadonlySignal, signal} from '@preact/signals-core';
import {OpenStorage} from '../types/KeyValueStorage.ts';
import {RunRecord, ScoreRecord} from '../types/ScoreRecord.ts';
import {JsonStore, parseList} from '../utils/JsonStore.ts';

export const LEADERBOARD_SIZE = 5;

/**
 * Keeps a bounded local leaderboard per layout, mode and scoring version.
 *
 * Tie rule: when scores are equal, the earlier run stays ahead. A tie therefore never replaces a personal best
 * or pushes an older run off the board. Storage failures are reported through `saved` and never thrown.
 */
export class RecordsService {
    private readonly latest = signal<RunRecord | undefined>(undefined);
    public readonly lastRun: ReadonlySignal<RunRecord | undefined> = this.latest;
    private latestLayoutId?: string;
    /** Runs that could not be saved, by layout. They join the stored leaderboard once saving works again. */
    private readonly unsaved = new Map<string, readonly ScoreRecord[]>();

    public constructor(
        private readonly modeId: string,
        private readonly scoringVersion: number,
        private readonly openStorage: OpenStorage
    ) {}

    public getLeaderboard(layoutId: string): readonly ScoreRecord[] {
        return this.addUnsaved(layoutId, this.getStore(layoutId).read()?.value ?? []);
    }

    public submit(layoutId: string, score: number, playedAt: Date = new Date()): RunRecord {
        const entry: ScoreRecord = {score, playedAt: playedAt.toISOString()};
        this.unsaved.set(layoutId, [...(this.unsaved.get(layoutId) ?? []), entry]);
        const run = this.describe(layoutId, entry, this.save(layoutId));
        this.latestLayoutId = layoutId;
        this.latest.value = run;
        return run;
    }

    /** Saves runs that could not be saved earlier. */
    public retry(): void {
        for (const layoutId of [...this.unsaved.keys()]) {
            const saved = this.save(layoutId);
            if (saved && this.latest.value && layoutId === this.latestLayoutId) {
                this.latest.value = this.describe(layoutId, this.latest.value.entry, saved);
            }
        }
    }

    /** Returns the saved leaderboard, or nothing when saving failed. */
    private save(layoutId: string): readonly ScoreRecord[] | undefined {
        const result = this.getStore(layoutId).update((stored) => this.addUnsaved(layoutId, stored));
        if (result) {
            this.unsaved.delete(layoutId);
        }
        return result?.value;
    }

    private describe(layoutId: string, entry: ScoreRecord, saved: readonly ScoreRecord[] | undefined): RunRecord {
        const leaderboard = saved ?? this.getLeaderboard(layoutId);
        const historyKnown = !!saved || !!this.getStore(layoutId).read();
        return {
            entry,
            leaderboard,
            isPersonalBest: historyKnown && leaderboard[0] === entry,
            historyKnown,
            saved: !!saved,
        };
    }

    /** The sort is stable, so appending the newer runs keeps earlier equal scores ahead of them. */
    private addUnsaved(layoutId: string, stored: readonly ScoreRecord[]): readonly ScoreRecord[] {
        return [...stored, ...(this.unsaved.get(layoutId) ?? [])]
            .sort((a, b) => b.score - a.score)
            .slice(0, LEADERBOARD_SIZE);
    }

    private getStore(layoutId: string): JsonStore<readonly ScoreRecord[]> {
        const key = `element-weaver.records.${layoutId}.${this.modeId}.v${this.scoringVersion}`;
        return new JsonStore(this.openStorage, key, parseList(isScoreRecord));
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
