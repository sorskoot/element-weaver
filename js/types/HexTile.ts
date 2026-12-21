/** Coordinate key of a board cell, formatted as `x,y,z` in cube coordinates. */
export type CellKey = string;

/** Nature type shown on a tile face, such as `leaf`. Matching compares kinds. */
export type TileKind = string;

/** Sequence number of a drawn domino. Both halves of one domino share it. */
export type PieceId = number;

export interface TileDefinition {
    id: TileKind;
    name: string;
    prefab: string;
}

export interface WeightedTile {
    id: TileKind;
    weight: number;
}

/** One occupied board cell. */
export interface PlacedTile {
    readonly cell: CellKey;
    readonly kind: TileKind;
    readonly pieceId: PieceId;
    readonly direction: number;
}
