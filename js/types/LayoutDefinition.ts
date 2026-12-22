import {Axial} from './Axial.ts';

export interface LayoutDefinition {
    id: string;
    name: string;
    subtitle: string;
    description: string;
    /** Not set for layouts made by the player. */
    difficulty?: 1 | 2 | 3 | 4 | 5;
    custom?: boolean;
    radius: number;
    blocked: readonly Axial[];
    accent: string;
    icon: string;
}

export interface LayoutCell extends Axial {
    readonly blocked: boolean;
}

export interface LayoutAnalysis {
    readonly playableCount: number;
    /** Playable cells without a playable neighbor; no domino can ever cover them. */
    readonly isolated: readonly LayoutCell[];
    readonly hasStartingMove: boolean;
}

/** A validated layout with every board cell listed. The board and the menu thumbnail both use this list. */
export interface ResolvedLayout {
    readonly definition: LayoutDefinition;
    readonly cells: readonly LayoutCell[];
    readonly playableCount: number;
}
