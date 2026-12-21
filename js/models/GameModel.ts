import {HexagonTile} from '../classes/HexagonTile.ts';
import {HexagonGrid} from '../classes/HexGrid.ts';
import {CellKey, PlacedTile} from '../types/HexTile.ts';

/** Read-only copy of the board, safe to hold while the model changes. */
export interface BoardSnapshot {
    readonly cells: readonly HexagonTile[];
    readonly blocked: ReadonlySet<CellKey>;
    readonly tiles: readonly PlacedTile[];
}

/** Owns the board cells, blocked cells and occupancy. Rules live in the services. */
export class GameModel {
    private readonly cells = new HexagonGrid();
    private readonly blocked = new Set<CellKey>();
    private readonly occupancy = new Map<CellKey, PlacedTile>();

    public clear(): void {
        this.cells.clear();
        this.blocked.clear();
        this.occupancy.clear();
    }

    public addCell(x: number, y: number, z: number, blocked: boolean = false): CellKey {
        const cell = new HexagonTile(x, y, z);
        this.cells.addTile(cell);
        if (blocked) {
            this.blocked.add(cell.id);
        }
        return cell.id;
    }

    public getCell(key: CellKey): HexagonTile | undefined {
        return this.cells.getTileById(key);
    }

    public getCellAt(x: number, y: number, z: number): HexagonTile | undefined {
        return this.cells.getTile(x, y, z);
    }

    public getCells(): readonly HexagonTile[] {
        return this.cells.getAllTiles();
    }

    public isBlocked(key: CellKey): boolean {
        return this.blocked.has(key);
    }

    /** True when the cell exists on the board, is not blocked and holds no tile. */
    public isFree(key: CellKey): boolean {
        return !!this.cells.getTileById(key) && !this.blocked.has(key) && !this.occupancy.has(key);
    }

    public getTile(key: CellKey): PlacedTile | undefined {
        return this.occupancy.get(key);
    }

    public get tileCount(): number {
        return this.occupancy.size;
    }

    public place(tile: PlacedTile): void {
        if (!this.isFree(tile.cell)) {
            throw new Error(`GameModel: cell ${tile.cell} is not free`);
        }
        this.occupancy.set(tile.cell, tile);
    }

    public remove(key: CellKey): void {
        this.occupancy.delete(key);
    }

    public snapshot(): BoardSnapshot {
        return {
            cells: this.getCells(),
            blocked: new Set(this.blocked),
            tiles: [...this.occupancy.values()],
        };
    }
}
