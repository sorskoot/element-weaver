import {ReadonlySignal, Signal, signal} from '@preact/signals-core';
import {HexagonTile} from '../classes/HexagonTile.ts';
import {Axial} from '../types/Axial.ts';
import {GameDefinition} from '../types/GameDefinition.ts';
import {CellKey} from '../types/HexTile.ts';
import {LayoutDefinition, ResolvedLayout} from '../types/LayoutDefinition.ts';
import {cellsInRadius} from '../utils/HexCells.ts';

/** Validates the configured layouts once and tracks which one the next game uses. */
export class LayoutService {
    public readonly layouts: readonly ResolvedLayout[];
    public readonly selectedLayout: ReadonlySignal<ResolvedLayout>;
    private readonly selected: Signal<ResolvedLayout>;

    public constructor(game: Pick<GameDefinition, 'layouts' | 'defaultLayoutId'>) {
        this.layouts = game.layouts.map(resolveLayout);
        const ids = new Set<string>();
        for (const {definition} of this.layouts) {
            if (ids.has(definition.id)) {
                throw new Error(`LayoutService: duplicate layout id ${definition.id}`);
            }
            ids.add(definition.id);
        }
        this.selected = signal(this.getLayout(game.defaultLayoutId));
        this.selectedLayout = this.selected;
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
        const count = this.layouts.length;
        const index = this.layouts.indexOf(this.selected.value);
        this.selected.value = this.layouts[(index + step + count) % count];
    }
}

function toTile({q, r}: Axial): HexagonTile {
    return new HexagonTile(q, -q - r, r);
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
    const playable = cells.filter((cell) => !cell.blocked);
    const playableKeys = new Set<CellKey>(playable.map((cell) => toTile(cell).id));
    const hasStartingPair = playable.some((cell) =>
        toTile(cell)
            .neighbors()
            .some(({x, y, z}) => playableKeys.has(new HexagonTile(x, y, z).id))
    );
    if (!hasStartingPair) {
        throw new Error(`Layout ${id}: no two adjacent playable cells for a first move`);
    }
    return {definition, cells, playableCount: playable.length};
}
