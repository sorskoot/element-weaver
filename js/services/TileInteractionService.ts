import {signal} from '@preact/signals-core';
import {HexagonTile} from '../classes/HexagonTile.ts';
import {PlacementResult} from '../types/DominoPiece.ts';
import {CellKey} from '../types/HexTile.ts';
import {EventEmitter} from '../utils/Events.ts';
import {GamePlayService} from './GamePlayService.ts';

export class TileInteractionService {
    public readonly onCellClick = new EventEmitter<[CellKey]>();
    public readonly currentHoveredTile = signal<HexagonTile | null>(null);
    /** Cursor that made the latest accepted click, so feedback can go to the matching hand. */
    public lastClickCursor?: object;
    private readonly hovered = new Map<object, HexagonTile>();

    public constructor(private readonly gamePlayService: GamePlayService) {
        gamePlayService.onBoardCleared.add(this.clear);
        gamePlayService.onMoveCompleted.add(this.onMoveCompleted);
    }

    private clear = (): void => {
        this.hovered.clear();
        this.currentHoveredTile.value = null;
    };

    private onMoveCompleted = (result: PlacementResult): void => {
        if (result.gameOver) {
            this.clear();
        }
    };

    public emitTileHover(cell: CellKey, cursor: object): void {
        const tile = this.gamePlayService.getCell(cell);
        if (tile) {
            this.hovered.delete(cursor);
            this.hovered.set(cursor, tile);
            this.currentHoveredTile.value = tile;
        }
    }

    public emitTileClick(cell: CellKey, cursor: object): void {
        if (this.hovered.get(cursor)?.id === cell && this.currentHoveredTile.value?.id === cell) {
            this.lastClickCursor = cursor;
            this.onCellClick.emit(cell);
        }
    }

    public emitTileUnhover(cell: CellKey, cursor: object): void {
        if (this.hovered.get(cursor)?.id === cell) {
            this.hovered.delete(cursor);
            this.currentHoveredTile.value = [...this.hovered.values()].at(-1) ?? null;
        }
    }
}
