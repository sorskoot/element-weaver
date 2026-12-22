import {OpenStorage} from '../types/KeyValueStorage.ts';
import {JsonStore, parseList} from '../utils/JsonStore.ts';

export interface CustomLayout {
    /** Used in the name, "My Grove 2". */
    readonly number: number;
    /** One character per board cell in `cellsInRadius` order: `1` is blocked, `0` is playable. */
    readonly cells: string;
}

/** The player's own layouts in browser storage. */
export class CustomLayoutStore extends JsonStore<readonly CustomLayout[]> {
    public constructor(openStorage: OpenStorage) {
        super(openStorage, 'element-weaver.layouts', parseList(isCustomLayout));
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
