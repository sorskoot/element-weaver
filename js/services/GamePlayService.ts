import {HexagonTile} from '../classes/HexagonTile.ts';
import {BOARD_RADIUS} from '../config/LayoutDefinitions.ts';
import {BoardSnapshot, GameModel} from '../models/GameModel.ts';
import {DominoPiece, MatchedGroup, PieceQueue, PlacementResult} from '../types/DominoPiece.ts';
import {CellKey, PlacedTile, TileKind} from '../types/HexTile.ts';
import {EventEmitter} from '../utils/Events.ts';
import {DominoService} from './DominoService.ts';
import {ScoreService} from './ScoreService.ts';

export class GamePlayService {
    public readonly onBoardCleared = new EventEmitter<[]>();
    public readonly onBoardCreated = new EventEmitter<[]>();
    /** Published once per legal move, after placement, removal, scoring and the end check. */
    public readonly onMoveCompleted = new EventEmitter<[PlacementResult]>();
    /** Published whenever the current or next piece changes; `undefined` means no run is active. */
    public readonly onQueueChanged = new EventEmitter<[PieceQueue | undefined]>();
    public readonly onPieceRotated = new EventEmitter<[DominoPiece]>();

    private pieces?: PieceQueue;

    public constructor(
        private readonly dominoService: DominoService,
        private readonly scoreService: ScoreService,
        private readonly gameModel: GameModel,
        private readonly matchSize: number
    ) {}

    public get queue(): PieceQueue | undefined {
        return this.pieces;
    }

    public getBoard(): BoardSnapshot {
        return this.gameModel.snapshot();
    }

    public getCell(key: CellKey): HexagonTile | undefined {
        return this.gameModel.getCell(key);
    }

    public clearBoard(): void {
        this.pieces = undefined;
        this.gameModel.clear();
        this.onBoardCleared.emit();
        this.onQueueChanged.emit(undefined);
    }

    public newGame(): void {
        this.clearBoard();
        this.scoreService.clearScore();
        for (let x = -BOARD_RADIUS; x <= BOARD_RADIUS; x++) {
            for (let z = -BOARD_RADIUS; z <= BOARD_RADIUS; z++) {
                const y = -x - z;
                if (Math.abs(y) <= BOARD_RADIUS) {
                    this.gameModel.addCell(x, y, z);
                }
            }
        }
        this.onBoardCreated.emit();
        this.pieces = {current: this.dominoService.nextPiece(), next: this.dominoService.nextPiece()};
        this.onQueueChanged.emit(this.pieces);
    }

    /** Returns the two cells the current piece would occupy from this anchor, or nothing if the move is illegal. */
    public getPlacement(anchor: CellKey): [HexagonTile, HexagonTile] | undefined {
        if (!this.pieces) {
            return;
        }
        return this.findPair(anchor, this.pieces.current.direction);
    }

    private findPair(anchor: CellKey, direction: number): [HexagonTile, HexagonTile] | undefined {
        const first = this.gameModel.getCell(anchor);
        if (!first || !this.gameModel.isFree(anchor)) {
            return;
        }
        const {x, y, z} = first.neighbors()[direction];
        const second = this.gameModel.getCellAt(x, y, z);
        if (second && this.gameModel.isFree(second.id)) {
            return [first, second];
        }
    }

    private hasLegalMove(): boolean {
        return this.gameModel.getCells().some((cell) => {
            for (let direction = 0; direction < 6; direction++) {
                if (this.findPair(cell.id, direction)) {
                    return true;
                }
            }
            return false;
        });
    }

    public placePiece(anchor: CellKey): boolean {
        const pair = this.getPlacement(anchor);
        if (!pair || !this.pieces) {
            return false;
        }
        const {current: piece, next} = this.pieces;
        const placed = pair.map(
            (cell, index): PlacedTile => ({
                cell: cell.id,
                kind: index === 0 ? piece.first : piece.second,
                pieceId: piece.id,
                direction: piece.direction,
            })
        );
        for (const tile of placed) {
            this.gameModel.place(tile);
        }

        // Equal halves are connected, so their component must only be counted once.
        const groups = [this.collectMatchingGroup(pair[0], piece.first)];
        if (piece.first !== piece.second) {
            groups.push(this.collectMatchingGroup(pair[1], piece.second));
        }
        const matched = groups.filter((group) => group.cells.length >= this.matchSize);
        const removed = matched.flatMap((group) => group.cells);
        for (const key of removed) {
            this.gameModel.remove(key);
        }

        const cleared = this.gameModel.tileCount === 0;
        const gameOver = !this.hasLegalMove();
        const score = this.scoreService.scoreTurn(
            matched.map((group) => group.cells.length),
            cleared
        );
        this.pieces = gameOver ? undefined : {current: next, next: this.dominoService.nextPiece()};

        this.onMoveCompleted.emit({piece, placed, matched, removed, score, cleared, gameOver});
        this.onQueueChanged.emit(this.pieces);
        return true;
    }

    public rotatePreviewTileCounterClockwise(): void {
        this.rotate(-1);
    }

    public rotatePreviewTileClockwise(): void {
        this.rotate(1);
    }

    private rotate(step: number): void {
        if (!this.pieces) {
            return;
        }
        const current = {...this.pieces.current, direction: (this.pieces.current.direction + step + 6) % 6};
        this.pieces = {...this.pieces, current};
        this.onPieceRotated.emit(current);
    }

    private collectMatchingGroup(start: HexagonTile, kind: TileKind): MatchedGroup {
        const cells = new Set<CellKey>([start.id]);
        const pending = [start];
        for (const cell of pending) {
            for (const {x, y, z} of cell.neighbors()) {
                const neighbor = this.gameModel.getCellAt(x, y, z);
                if (neighbor && !cells.has(neighbor.id) && this.gameModel.getTile(neighbor.id)?.kind === kind) {
                    cells.add(neighbor.id);
                    pending.push(neighbor);
                }
            }
        }
        return {kind, cells: [...cells]};
    }
}
