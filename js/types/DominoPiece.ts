import {CellKey, PieceId, PlacedTile, TileKind} from './HexTile.ts';

export interface DominoPiece {
    readonly id: PieceId;
    readonly first: TileKind;
    readonly second: TileKind;
    readonly direction: number;
}

export interface PieceQueue {
    readonly current: DominoPiece;
    readonly next: DominoPiece;
}

export interface MatchedGroup {
    readonly kind: TileKind;
    readonly cells: readonly CellKey[];
}

export interface ScoreBreakdown {
    readonly placement: number;
    readonly matchedTiles: number;
    readonly largeGroupBonus: number;
    readonly additionalGroupBonus: number;
    /** Multiplier applied to matched tiles and group bonuses only. */
    readonly multiplier: number;
    readonly clearBonus: number;
    readonly total: number;
}

/** Everything observers need about one resolved move, published after all state changes are complete. */
export interface PlacementResult {
    readonly piece: DominoPiece;
    /** Both halves, including halves that were removed by the same move. */
    readonly placed: readonly PlacedTile[];
    readonly matched: readonly MatchedGroup[];
    readonly removed: readonly CellKey[];
    readonly score: ScoreBreakdown;
    readonly cleared: boolean;
    readonly gameOver: boolean;
}
