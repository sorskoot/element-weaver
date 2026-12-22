import {ReadonlySignal, Signal, batch, signal} from '@preact/signals-core';
import {HexagonTile} from '../classes/HexagonTile.ts';
import {BOARD_RADIUS} from '../config/LayoutDefinitions.ts';
import {Axial} from '../types/Axial.ts';
import {GameDefinition} from '../types/GameDefinition.ts';
import {CellKey} from '../types/HexTile.ts';
import {LayoutAnalysis, LayoutCell, LayoutDefinition, ResolvedLayout} from '../types/LayoutDefinition.ts';
import {cellsInRadius} from '../utils/HexCells.ts';
import {CustomLayout, CustomLayoutStore} from './CustomLayoutStore.ts';

export const MAX_CUSTOM_LAYOUTS = 5;

interface CustomEntry {
    readonly source: CustomLayout;
    readonly layout: ResolvedLayout;
}

/** Validates the configured layouts once, manages the player's own and tracks which one the next game uses. */
export class LayoutService {
    public readonly builtInLayouts: readonly ResolvedLayout[];
    public readonly selectedLayout: ReadonlySignal<ResolvedLayout>;
    /** False when storage failed; changes to the player's layouts then only last until the page closes. */
    public readonly customLayoutsSaved: ReadonlySignal<boolean>;
    private readonly selected: Signal<ResolvedLayout>;
    private readonly saved = signal(true);
    private custom: readonly CustomEntry[];
    /** Changes that still have to be saved, by design. They are applied to whatever is stored at that time. */
    private readonly added = new Map<string, CustomLayout>();
    private readonly removed = new Set<string>();

    public constructor(
        private readonly game: Pick<GameDefinition, 'layouts' | 'defaultLayoutId'>,
        private readonly store: CustomLayoutStore
    ) {
        this.builtInLayouts = game.layouts.map(resolveLayout);
        const ids = new Set<string>();
        for (const {definition} of this.builtInLayouts) {
            if (ids.has(definition.id)) {
                throw new Error(`LayoutService: duplicate layout id ${definition.id}`);
            }
            ids.add(definition.id);
        }
        const stored = store.read();
        this.saved.value = !!stored;
        this.custom = resolveAll(stored?.value ?? []);
        this.selected = signal(this.getLayout(game.defaultLayoutId));
        this.selectedLayout = this.selected;
        this.customLayoutsSaved = this.saved;
    }

    /** Built-in layouts followed by the player's own. */
    public get layouts(): readonly ResolvedLayout[] {
        return [...this.builtInLayouts, ...this.custom.map(({layout}) => layout)];
    }

    public get canAddCustom(): boolean {
        return this.custom.length < MAX_CUSTOM_LAYOUTS;
    }

    public getLayout(id: string): ResolvedLayout {
        const layout = this.layouts.find(({definition}) => definition.id === id);
        if (!layout) {
            throw new Error(`LayoutService: unknown layout ${id}`);
        }
        return layout;
    }

    /** Finds the layout of a saved run. The player's own designs are found even after they were edited or deleted. */
    public findPlayedLayout(id: string): ResolvedLayout | undefined {
        const layout = this.layouts.find(({definition}) => definition.id === id);
        if (layout || !id.startsWith(CUSTOM_ID_PREFIX)) {
            return layout;
        }
        return resolveAll([{number: 0, cells: id.slice(CUSTOM_ID_PREFIX.length)}])[0]?.layout;
    }

    /** Moves the selection through the layout list, wrapping at both ends. */
    public selectNext(step: 1 | -1): void {
        const {layouts} = this;
        const index = layouts.indexOf(this.selected.value);
        this.selected.value = layouts[(index + step + layouts.length) % layouts.length];
    }

    /** Finds another layout of the player with this exact design. */
    public findDuplicate(cells: readonly LayoutCell[], replacedId?: string): ResolvedLayout | undefined {
        const id = getCustomId(encodeCells(cells));
        return id === replacedId ? undefined : this.custom.find(({layout}) => layout.definition.id === id)?.layout;
    }

    /**
     * Saves a design and selects it. Pass the id of the player's layout being edited to replace it.
     * A duplicate design selects the existing layout, which also removes the one being edited; check
     * `findDuplicate` first to let the player decide. Throws when the design is not playable.
     */
    public saveCustom(cells: readonly LayoutCell[], replacedId?: string): void {
        const code = encodeCells(cells);
        const replaced = this.custom.find(({layout}) => layout.definition.id === replacedId)?.source;
        if (!this.findDuplicate(cells, replacedId)) {
            if (!replaced && !this.canAddCustom) {
                throw new Error(`LayoutService: at most ${MAX_CUSTOM_LAYOUTS} custom layouts`);
            }
            const number = replaced?.number ?? getFreeNumber(this.custom.map(({source}) => source));
            const {source} = resolveCustom({number, cells: code});
            this.discard(replaced);
            this.added.set(code, source);
        } else {
            this.discard(replaced);
        }
        this.applyChanges(getCustomId(code));
    }

    public deleteCustom(id: string): void {
        this.discard(this.custom.find(({layout}) => layout.definition.id === id)?.source);
        this.applyChanges(this.game.defaultLayoutId);
    }

    /** Repeats a read or save that failed earlier. */
    public retry(): void {
        if (!this.saved.value) {
            this.applyChanges(this.selected.value.definition.id);
        }
    }

    private discard(source: CustomLayout | undefined): void {
        if (source) {
            this.added.delete(source.cells);
            this.removed.add(source.cells);
        }
    }

    private applyChanges(selectedId: string): void {
        const result = this.store.update((stored) => this.merge(stored));
        const sources = result?.value ?? this.merge(this.custom.map(({source}) => source));
        if (result) {
            this.added.clear();
            this.removed.clear();
        }
        this.custom = resolveAll(sources);
        batch(() => {
            this.saved.value = !!result;
            this.selected.value =
                this.layouts.find(({definition}) => definition.id === selectedId) ??
                this.getLayout(this.game.defaultLayoutId);
        });
    }

    /** Can exceed the limit when stored layouts turn up after new ones were made, because none may get lost. */
    private merge(stored: readonly CustomLayout[]): readonly CustomLayout[] {
        const merged = stored.filter(({cells}) => !this.removed.has(cells));
        for (const layout of this.added.values()) {
            if (merged.some(({cells}) => cells === layout.cells)) {
                continue;
            }
            const taken = merged.some(({number}) => number === layout.number);
            merged.push(taken ? {...layout, number: getFreeNumber(merged)} : layout);
        }
        return merged.sort((a, b) => a.number - b.number);
    }
}

const CUSTOM_ID_PREFIX = 'custom-';

/** The id contains the design itself, so an edited layout never shares scores with its older version. */
function getCustomId(code: string): string {
    return `${CUSTOM_ID_PREFIX}${code}`;
}

function encodeCells(cells: readonly LayoutCell[]): string {
    return cells.map(({blocked}) => (blocked ? '1' : '0')).join('');
}

function getFreeNumber(layouts: readonly CustomLayout[]): number {
    const used = new Set(layouts.map(({number}) => number));
    let number = 1;
    while (used.has(number)) {
        number++;
    }
    return number;
}

/** Skips designs that cannot be played, and repeated ones. */
function resolveAll(sources: readonly CustomLayout[]): readonly CustomEntry[] {
    const entries = new Map<string, CustomEntry>();
    for (const source of sources) {
        try {
            entries.set(source.cells, resolveCustom(source));
        } catch (error) {
            console.warn('LayoutService: skipped an invalid saved layout', error);
        }
    }
    return [...entries.values()];
}

function resolveCustom(source: CustomLayout): CustomEntry {
    const cells = cellsInRadius(BOARD_RADIUS);
    const id = getCustomId(source.cells);
    if (source.cells.length !== cells.length) {
        throw new Error(`Layout ${id}: expected ${cells.length} cells`);
    }
    const layout = resolveLayout({
        id,
        name: `My Grove ${source.number}`,
        subtitle: 'your own design',
        description: 'A layout you made.',
        custom: true,
        radius: BOARD_RADIUS,
        blocked: cells.filter((_, index) => source.cells[index] === '1'),
        accent: '#B9AED7',
        icon: 'M',
    });
    return {source, layout};
}

function toTile({q, r}: Axial): HexagonTile {
    return new HexagonTile(q, -q - r, r);
}

/** Counts playable cells and finds those that can never hold half a domino. */
export function analyzeLayout(cells: readonly LayoutCell[]): LayoutAnalysis {
    const playable = cells.filter((cell) => !cell.blocked);
    const playableKeys = new Set<CellKey>(playable.map((cell) => toTile(cell).id));
    const isolated = playable.filter(
        (cell) =>
            !toTile(cell)
                .neighbors()
                .some(({x, y, z}) => playableKeys.has(new HexagonTile(x, y, z).id))
    );
    return {playableCount: playable.length, isolated, hasStartingMove: isolated.length < playable.length};
}

export function resolveLayout(definition: LayoutDefinition): ResolvedLayout {
    const {id, radius} = definition;
    if (!Number.isInteger(radius) || radius < 0) {
        throw new Error(`Layout ${id}: invalid radius ${radius}`);
    }
    const inBounds = cellsInRadius(radius);
    const boardKeys = new Set<CellKey>(inBounds.map((cell) => toTile(cell).id));
    const blocked = new Set<CellKey>();
    for (const cell of definition.blocked) {
        const key = toTile(cell).id;
        if (!boardKeys.has(key)) {
            throw new Error(`Layout ${id}: blocked cell (${cell.q}, ${cell.r}) is outside radius ${radius}`);
        }
        if (blocked.has(key)) {
            throw new Error(`Layout ${id}: blocked cell (${cell.q}, ${cell.r}) is listed twice`);
        }
        blocked.add(key);
    }

    const cells = inBounds.map((cell) => ({...cell, blocked: blocked.has(toTile(cell).id)}));
    const {playableCount, hasStartingMove} = analyzeLayout(cells);
    if (!hasStartingMove) {
        throw new Error(`Layout ${id}: no two adjacent playable cells for a first move`);
    }
    return {definition, cells, playableCount};
}
