import {OpenStorage} from '../types/KeyValueStorage.ts';

export interface StoredValue<T> {
    readonly value: T;
    /** False when some of the stored text could not be used. It is then set aside before being replaced. */
    readonly intact: boolean;
}

/**
 * One JSON value in browser storage. Changes go through `update`, which reads the stored value first, so a failed
 * read never leads to a write that replaces data nobody has seen. Failures are reported and never thrown.
 */
export class JsonStore<T> {
    public constructor(
        private readonly openStorage: OpenStorage,
        private readonly key: string,
        /** Turns stored data into a value. `undefined` data means that nothing is stored yet. */
        private readonly parse: (data: unknown) => StoredValue<T>
    ) {}

    /** Returns nothing when storage cannot be read, which is different from an empty value. */
    public read(): {readonly value: T} | undefined {
        try {
            return {value: this.decode(this.openStorage().getItem(this.key)).value};
        } catch {
            // Not logged: the editor has no storage and would warn on every load. The UI tells the player.
            return undefined;
        }
    }

    /**
     * Replaces the stored value with the result of `change` and returns it, or returns nothing when that failed.
     * A result of `undefined` removes the stored value.
     */
    public update<U extends T>(change: (stored: T) => U): {readonly value: U} | undefined {
        try {
            const storage = this.openStorage();
            const text = storage.getItem(this.key);
            const {value: stored, intact} = this.decode(text);
            const value = change(stored);
            const newText = value === undefined ? null : JSON.stringify(value);
            if (newText === text) {
                return {value};
            }
            if (!intact && text !== null) {
                storage.setItem(`${this.key}.damaged-${new Date().toISOString()}`, text);
            }
            if (newText === null) {
                storage.removeItem(this.key);
            } else {
                storage.setItem(this.key, newText);
            }
            return {value};
        } catch (error) {
            console.warn(`JsonStore: could not save ${this.key}`, error);
            return undefined;
        }
    }

    private decode(text: string | null): StoredValue<T> {
        if (text === null) {
            return this.parse(undefined);
        }
        let data: unknown;
        try {
            data = JSON.parse(text);
        } catch {
            return {value: this.parse(undefined).value, intact: false};
        }
        return this.parse(data);
    }
}

/** Parses a list, dropping entries that are not valid. */
export function parseList<T>(isValid: (value: unknown) => value is T): (data: unknown) => StoredValue<readonly T[]> {
    return (data) => {
        if (data === undefined) {
            return {value: [], intact: true};
        }
        if (!Array.isArray(data)) {
            return {value: [], intact: false};
        }
        const value = data.filter(isValid);
        return {value, intact: value.length === data.length};
    };
}
