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
    /** False when storage failed; the player's layouts then only last until the page closes. */
    public readonly customLayoutsSaved: ReadonlySignal<boolean>;
    private readonly selected: Signal<ResolvedLayout>;
    private readonly saved = signal(true);
    private custom: readonly CustomEntry[];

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
        this.custom = this.loadCustom();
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

    /** Moves the selection through the layout list, wrapping at both ends. */
    public selectNext(step: 1 | -1): void {
        const {layouts} = this;
        const index = layouts.indexOf(this.selected.value);
        this.selected.value = layouts[(index + step + layouts.length) % layouts.length];
    }

    /**
     * Saves a design and selects it. Pass the id of the player's layout being edited to replace it.
     * An unchanged or duplicate design selects the existing layout. Throws when the design is not playable.
     */
    public saveCustom(cells: readonly LayoutCell[], replacedId?: string): void {
        const code = cells.map(({blocked}) => (blocked ? '1' : '0')).join('');
        const others = this.custom.filter(({layout}) => layout.definition.id !== replacedId);
        const duplicate = others.find(({source}) => source.cells === code);
        const replaced = this.custom.find(({layout}) => layout.definition.id === replacedId);
        if (!duplicate && others.length >= MAX_CUSTOM_LAYOUTS) {
            throw new Error(`LayoutService: at most ${MAX_CUSTOM_LAYOUTS} custom layouts`);
        }
        const entry = duplicate ?? resolveCustom({number: replaced?.source.number ?? this.getFreeNumber(), cells: code});
        const entries = duplicate ? others : [...others, entry].sort((a, b) => a.source.number - b.source.number);
        this.setCustom(entries, entry.layout);
    }

    public deleteCustom(id: string): void {
        this.setCustom(
            this.custom.filter(({layout}) => layout.definition.id !== id),
            this.getLayout(this.game.defaultLayoutId)
        );
    }

    private setCustom(entries: readonly CustomEntry[], selection: ResolvedLayout): void {
        this.custom = entries;
        batch(() => {
            this.saved.value = this.store.save(entries.map(({source}) => source));
            this.selected.value = selection;
        });
    }

    private getFreeNumber(): number {
        const used = new Set(this.custom.map(({source}) => source.number));
        let number = 1;
        while (used.has(number)) {
            number++;
        }
        return number;
    }

    private loadCustom(): readonly CustomEntry[] {
        const entries = new Map<string, CustomEntry>();
        for (const source of this.store.load()) {
            try {
                entries.set(source.cells, resolveCustom(source));
            } catch (error) {
                console.warn('LayoutService: skipped an invalid saved layout', error);
            }
        }
        return [...entries.values()].slice(0, MAX_CUSTOM_LAYOUTS);
    }
}

function resolveCustom(source: CustomLayout): CustomEntry {
    const cells = cellsInRadius(BOARD_RADIUS);
    // The id contains the design itself, so an edited layout never shares scores with its older version.
    const id = `custom-${source.cells}`;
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
