import {Axial} from './Axial.ts';

export interface LayoutDefinition {
    id: string;
    name: string;
    subtitle: string;
    description: string;
    difficulty: 1 | 2 | 3 | 4 | 5;
    radius: number;
    blocked: readonly Axial[];
    accent: string;
    icon: string;
}

export interface LayoutCell extends Axial {
    readonly blocked: boolean;
}

/** A validated layout with every board cell listed. The board and the menu thumbnail both use this list. */
export interface ResolvedLayout {
    readonly definition: LayoutDefinition;
    readonly cells: readonly LayoutCell[];
    readonly playableCount: number;
}
