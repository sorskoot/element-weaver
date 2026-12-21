import {signal} from '@preact/signals-core';
import {HexagonTile} from '../classes/HexagonTile.ts';
import {EventEmitter} from '../utils/Events.ts';
import {GamePlayService} from './GamePlayService.ts';

export class TileInteractionService {
    public readonly onTileClick = new EventEmitter<[string]>();
    public readonly currentHoveredTile = signal<HexagonTile | null>(null);
    private readonly hovered = new Map<object, HexagonTile>();

    public constructor(private readonly gamePlayService: GamePlayService) {
        gamePlayService.onBoardCleared.add(this.clear);
        gamePlayService.onGameOver.add(this.clear);
    }

    private clear = (): void => {
        this.hovered.clear();
        this.currentHoveredTile.value = null;
    };

    public emitTileHover(tileId: string, cursor: object): void {
        const tile = this.gamePlayService.getPlaceholder(tileId);
        if (tile) {
            this.hovered.delete(cursor);
            this.hovered.set(cursor, tile);
            this.currentHoveredTile.value = tile;
        }
    }

    public emitTileClick(tileId: string, cursor: object): void {
        if (this.hovered.get(cursor)?.id === tileId && this.currentHoveredTile.value?.id === tileId) {
            this.onTileClick.emit(tileId);
        }
    }

    public emitTileUnhover(tileId: string, cursor: object): void {
        if (this.hovered.get(cursor)?.id === tileId) {
            this.hovered.delete(cursor);
            this.currentHoveredTile.value = [...this.hovered.values()].at(-1) ?? null;
        }
    }
}
