import {HexagonTile} from '../classes/HexagonTile.ts';
import {BOARD_RADIUS} from '../config/LayoutDefinitions.ts';
import {GameModel} from '../models/GameModel.ts';
import {DominoPiece} from '../types/DominoPiece.ts';
import {HexTilePiece, TileId, TileType} from '../types/HexTile.ts';
import {EventEmitter} from '../utils/Events.ts';
import {DominoService} from './DominoService.ts';
import {ScoreService} from './ScoreService.ts';

export class GamePlayService {
    public readonly onBoardCleared = new EventEmitter<[]>();
    public readonly onTilesChanged = new EventEmitter<[HexTilePiece[]]>();
    public readonly onTilesRemoved = new EventEmitter<[TileId[]]>();
    public readonly onTileRotated = new EventEmitter<[DominoPiece]>();
    public readonly onTilePreviewChanged = new EventEmitter<[DominoPiece, DominoPiece]>();
    public readonly onPlaceholdersUpdated = new EventEmitter<[]>();
    public readonly onGameOver = new EventEmitter<[]>();

    private queue?: {current: DominoPiece; next: DominoPiece};

    public constructor(
        private readonly dominoService: DominoService,
        private readonly scoreService: ScoreService,
        private readonly gameModel: GameModel,
        private readonly matchSize: number
    ) {}

    public clearBoard(): void {
        this.queue = undefined;
        this.gameModel.clearGrid();
        this.onBoardCleared.emit();
    }

    public newGame(): void {
        this.clearBoard();
        this.scoreService.clearScore();
        for (let x = -BOARD_RADIUS; x <= BOARD_RADIUS; x++) {
            for (let z = -BOARD_RADIUS; z <= BOARD_RADIUS; z++) {
                const y = -x - z;
                if (Math.abs(y) <= BOARD_RADIUS) {
                    this.gameModel.addPlaceholderTile(x, y, z);
                }
            }
        }
        this.onPlaceholdersUpdated.emit();
        this.queue = {current: this.dominoService.nextPiece(), next: this.dominoService.nextPiece()};
        this.onTilePreviewChanged.emit(this.queue.current, this.queue.next);
    }

    public getAllPlaceholderTiles(): HexagonTile[] {
        return this.gameModel.getAllPlaceholderTiles();
    }

    public getPlaceholder(tileId: TileId): HexagonTile | undefined {
        return this.gameModel.getPlaceholderById(tileId);
    }

    public getPlacement(anchorId: TileId): [HexagonTile, HexagonTile] | undefined {
        const anchor = this.getPlaceholder(anchorId);
        if (!anchor || !this.queue) {
            return;
        }
        return this.findPair(anchor, this.queue.current.direction);
    }

    private findPair(anchor: HexagonTile, direction: number): [HexagonTile, HexagonTile] | undefined {
        if (this.gameModel.isBlocked(anchor.id) || this.gameModel.getTileById(anchor.id)) {
            return;
        }
        const {x, y, z} = anchor.neighbors()[direction];
        const other = this.gameModel.getPlaceholderAt(x, y, z);
        if (other && !this.gameModel.isBlocked(other.id) && !this.gameModel.getTileById(other.id)) {
            return [anchor, other];
        }
    }

    private hasLegalMove(): boolean {
        return this.getAllPlaceholderTiles().some((anchor) => {
            for (let direction = 0; direction < 6; direction++) {
                if (this.findPair(anchor, direction)) {
                    return true;
                }
            }
            return false;
        });
    }

    public placeTile(tile: HexagonTile): boolean {
        const pair = this.getPlacement(tile.id);
        if (!pair || !this.queue) {
            return false;
        }
        const {current, next} = this.queue;
        const placed = pair.map((cell, index): HexTilePiece => {
            const data: HexTilePiece = {
                id: cell.id,
                type: TileType.piece,
                tileId: index === 0 ? current.first : current.second,
                rotation: current.direction,
            };
            this.gameModel.addTile(cell.x, cell.y, cell.z, data);
            return data;
        });

        // Equal halves are connected, so their component must only be counted once.
        const groups = [this.collectMatchingGroup(pair[0], current.first)];
        if (current.first !== current.second) {
            groups.push(this.collectMatchingGroup(pair[1], current.second));
        }
        const matches = groups.filter((group) => group.length >= this.matchSize);
        const removed = matches.flat();
        for (const id of removed) {
            this.gameModel.removeTile(id);
        }

        this.queue = this.hasLegalMove() ? {current: next, next: this.dominoService.nextPiece()} : undefined;
        this.scoreService.scoreTurn(matches.map((group) => group.length), this.gameModel.getAllTiles().length === 0);
        // The renderer needs both placed pieces even when they immediately matched.
        this.onTilesChanged.emit(placed);
        if (removed.length) {
            this.onTilesRemoved.emit(removed);
        }
        if (this.queue) {
            this.onTilePreviewChanged.emit(this.queue.current, this.queue.next);
        } else {
            this.onGameOver.emit();
        }
        return true;
    }

    public rotatePreviewTileCounterClockwise(): void {
        this.rotate(-1);
    }

    public rotatePreviewTileClockwise(): void {
        this.rotate(1);
    }

    private rotate(step: number): void {
        if (!this.queue) {
            return;
        }
        const {current} = this.queue;
        current.direction = (current.direction + step + 6) % 6;
        this.onTileRotated.emit(current);
    }

    private collectMatchingGroup(start: HexagonTile, kind: TileId): TileId[] {
        const group = new Set<TileId>([start.id]);
        const pending = [start];
        for (const tile of pending) {
            for (const {x, y, z} of tile.neighbors()) {
                const neighbor = this.gameModel.getTileAt(x, y, z);
                if (!neighbor || group.has(neighbor.id)) {
                    continue;
                }
                const data = this.gameModel.getTileDataById(neighbor.id);
                if (data?.type === TileType.piece && data.tileId === kind) {
                    group.add(neighbor.id);
                    pending.push(neighbor);
                }
            }
        }
        return [...group];
    }
}
