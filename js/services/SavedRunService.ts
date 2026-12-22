import {ReadonlySignal, signal} from '@preact/signals-core';
import {OpenStorage} from '../types/KeyValueStorage.ts';
import {Move, SavedRun} from '../types/SavedRun.ts';
import {JsonStore, StoredValue} from '../utils/JsonStore.ts';

/** Keeps the one unfinished run a player can continue. Without storage it lasts until the page closes. */
export class SavedRunService {
    private readonly current = signal<SavedRun | undefined>(undefined);
    public readonly savedRun: ReadonlySignal<SavedRun | undefined> = this.current;
    private readonly stored = signal(true);
    /** False when the latest run could not be read or saved. */
    public readonly saved: ReadonlySignal<boolean> = this.stored;
    private readonly store: JsonStore<SavedRun | undefined>;
    private changed = false;

    /** Runs of another mode or scoring version are kept apart, because their moves would not score the same. */
    public constructor(modeId: string, scoringVersion: number, openStorage: OpenStorage) {
        this.store = new JsonStore(openStorage, `element-weaver.run.${modeId}.v${scoringVersion}`, parseRun);
        this.load();
    }

    public save(run: SavedRun): void {
        this.replace(run);
    }

    public clear(): void {
        this.replace(undefined);
    }

    /** Repeats a read or save that failed earlier. */
    public retry(): void {
        if (this.stored.value) {
            return;
        }
        if (this.changed) {
            this.replace(this.current.value);
        } else {
            this.load();
        }
    }

    private load(): void {
        const result = this.store.read();
        this.stored.value = !!result;
        this.current.value = result?.value;
    }

    private replace(run: SavedRun | undefined): void {
        this.current.value = run;
        this.stored.value = !!this.store.update(() => run);
        this.changed = !this.stored.value;
    }
}

function parseRun(data: unknown): StoredValue<SavedRun | undefined> {
    if (data === undefined) {
        return {value: undefined, intact: true};
    }
    return isSavedRun(data) ? {value: data, intact: true} : {value: undefined, intact: false};
}

function isSavedRun(value: unknown): value is SavedRun {
    const run = value as Partial<SavedRun> | null;
    return (
        typeof run === 'object' &&
        run !== null &&
        typeof run.recordId === 'string' &&
        typeof run.name === 'string' &&
        typeof run.layoutId === 'string' &&
        typeof run.seed === 'string' &&
        typeof run.repeatable === 'boolean' &&
        Number.isFinite(run.score) &&
        isDirection(run.direction) &&
        Array.isArray(run.moves) &&
        run.moves.length > 0 &&
        run.moves.every(isMove)
    );
}

function isMove(value: unknown): value is Move {
    const move = value as Partial<Move> | null;
    return typeof move === 'object' && move !== null && typeof move.anchor === 'string' && isDirection(move.direction);
}

function isDirection(value: unknown): value is number {
    return Number.isInteger(value) && (value as number) >= 0 && (value as number) < 6;
}
