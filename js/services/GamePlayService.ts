import {batch} from '@preact/signals-core';
import {HexagonTile} from '../classes/HexagonTile.ts';
import {BoardSnapshot, GameModel} from '../models/GameModel.ts';
import {DominoPiece, MatchedGroup, PieceQueue, PlacementResult, PlacementTarget} from '../types/DominoPiece.ts';
import {CellKey, PlacedTile, TileKind} from '../types/HexTile.ts';
import {ResolvedLayout} from '../types/LayoutDefinition.ts';
import {EventEmitter} from '../utils/Events.ts';
import {Move} from '../types/SavedRun.ts';
import {Random} from '../utils/SeededRandom.ts';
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
    private moveLog: Move[] = [];

    public constructor(
        private readonly dominoService: DominoService,
        private readonly scoreService: ScoreService,
        private readonly gameModel: GameModel,
        private readonly matchSize: number
    ) {}

    public get queue(): PieceQueue | undefined {
        return this.pieces;
    }

    /** Legal moves of the current run in order. Together with the seed they describe the whole run. */
    public get moves(): readonly Move[] {
        return this.moveLog;
    }

    public getBoard(): BoardSnapshot {
        return this.gameModel.snapshot();
    }

    public getCell(key: CellKey): HexagonTile | undefined {
        return this.gameModel.getCell(key);
    }

    public clearBoard(): void {
        this.pieces = undefined;
        this.moveLog = [];
        this.gameModel.clear();
        this.onBoardCleared.emit();
        this.onQueueChanged.emit(undefined);
    }

    public newGame(layout: ResolvedLayout, random: Random): void {
        this.setUpRun(layout, random);
        this.publishRun();
    }

    /**
     * Rebuilds an unfinished run by repeating its moves with the same dominoes. Observers only see the outcome, so
     * nothing is animated or recorded twice. Returns false and leaves no run when the moves do not fit.
     */
    public restoreGame(layout: ResolvedLayout, random: Random, moves: readonly Move[], direction: number): boolean {
        const restored = batch(() => {
            this.setUpRun(layout, random);
            return moves.every((move) => {
                this.turnTo(move.direction);
                const result = this.resolveMove(move.anchor);
                return result && !result.gameOver;
            });
        });
        if (!restored) {
            this.clearBoard();
            this.scoreService.clearScore();
            return false;
        }
        this.turnTo(direction);
        this.publishRun();
        return true;
    }

    private setUpRun(layout: ResolvedLayout, random: Random): void {
        this.clearBoard();
        this.scoreService.clearScore();
        for (const {q, r, blocked} of layout.cells) {
            this.gameModel.addCell(q, -q - r, r, blocked);
        }
        this.dominoService.startSequence(random);
        this.pieces = {current: this.dominoService.nextPiece(), next: this.dominoService.nextPiece()};
    }

    private publishRun(): void {
        this.onBoardCreated.emit();
        this.onQueueChanged.emit(this.pieces);
    }

    /** Returns the two cells the current piece would occupy from this anchor, or nothing if the move is illegal. */
    public getPlacement(anchor: CellKey): [HexagonTile, HexagonTile] | undefined {
        if (!this.pieces) {
            return;
        }
        return this.findPair(anchor, this.pieces.current.direction);
    }

    /** Describes both landing cells from this anchor, legal or not, so the player can see what is in the way. */
    public getTargets(anchor: CellKey): [PlacementTarget, PlacementTarget] | undefined {
        const first = this.gameModel.getCell(anchor);
        if (!this.pieces || !first) {
            return;
        }
        const {x, y, z} = first.neighbors()[this.pieces.current.direction];
        return [this.toTarget(first), this.toTarget(new HexagonTile(x, y, z))];
    }

    private toTarget(cell: HexagonTile): PlacementTarget {
        if (!this.gameModel.getCell(cell.id)) {
            return {cell, status: 'outside'};
        }
        if (this.gameModel.isBlocked(cell.id)) {
            return {cell, status: 'blocked'};
        }
        return {cell, status: this.gameModel.isFree(cell.id) ? 'free' : 'taken'};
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
        const result = this.resolveMove(anchor);
        if (!result) {
            return false;
        }
        this.onMoveCompleted.emit(result);
        this.onQueueChanged.emit(this.pieces);
        return true;
    }

    /** Applies a move completely without telling anyone. Returns nothing if the move is illegal. */
    private resolveMove(anchor: CellKey): PlacementResult | undefined {
        const pair = this.getPlacement(anchor);
        if (!pair || !this.pieces) {
            return;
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
        this.moveLog.push({anchor, direction: piece.direction});
        return {piece, placed, matched, removed, score, cleared, gameOver};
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
        this.turnTo((this.pieces.current.direction + step + 6) % 6);
        this.onPieceRotated.emit(this.pieces.current);
    }

    private turnTo(direction: number): void {
        if (this.pieces) {
            this.pieces = {...this.pieces, current: {...this.pieces.current, direction}};
        }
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
