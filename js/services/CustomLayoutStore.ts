import {OpenStorage} from '../types/KeyValueStorage.ts';

const STORAGE_KEY = 'element-weaver.layouts';

export interface CustomLayout {
    /** Used in the name, "My Grove 2". */
    readonly number: number;
    /** One character per board cell in `cellsInRadius` order: `1` is blocked, `0` is playable. */
    readonly cells: string;
}

/** Reads and writes the player's own layouts. Failures are reported and never thrown. */
export class CustomLayoutStore {
    public constructor(private readonly openStorage: OpenStorage) {}

    public load(): readonly CustomLayout[] {
        try {
            const data: unknown = JSON.parse(this.openStorage().getItem(STORAGE_KEY) ?? '[]');
            return Array.isArray(data) ? data.filter(isCustomLayout) : [];
        } catch {
            return [];
        }
    }

    public save(layouts: readonly CustomLayout[]): boolean {
        try {
            this.openStorage().setItem(STORAGE_KEY, JSON.stringify(layouts));
            return true;
        } catch (error) {
            console.warn('CustomLayoutStore: could not save layouts', error);
            return false;
        }
    }
}

function isCustomLayout(value: unknown): value is CustomLayout {
    const layout = value as Partial<CustomLayout> | null;
    return (
        typeof layout === 'object' &&
        layout !== null &&
        Number.isInteger(layout.number) &&
        typeof layout.cells === 'string' &&
        /^[01]+$/.test(layout.cells)
    );
}
