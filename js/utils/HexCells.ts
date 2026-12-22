import {Axial} from '../types/Axial.ts';

/** Lists every cell of a hexagonal board, row by row from the far edge to the near edge. */
export function cellsInRadius(radius: number): Axial[] {
    const cells: Axial[] = [];
    for (let r = -radius; r <= radius; r++) {
        for (let q = Math.max(-radius, -radius - r); q <= Math.min(radius, radius - r); q++) {
            cells.push({q, r});
        }
    }
    return cells;
}

/** Distance in cells from the board center. */
export function distanceFromCenter({q, r}: Axial): number {
    return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
}
