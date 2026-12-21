import {batch, signal} from '@preact/signals-core';
import {ScoreBreakdown} from '../types/DominoPiece.ts';
import {ScoringConfig} from '../types/ScoringConfig.ts';

export class ScoreService {
    public readonly score = signal(0);
    public readonly multiplier = signal(1);

    public constructor(private readonly config: ScoringConfig) {}

    public clearScore(): void {
        batch(() => {
            this.score.value = 0;
            this.multiplier.value = 1;
        });
    }

    public scoreTurn(groupSizes: readonly number[], cleared: boolean): ScoreBreakdown {
        const rules = this.config;
        const multiplier = this.multiplier.value;
        let matchedTiles = 0;
        let largeGroupBonus = 0;
        for (const size of groupSizes) {
            matchedTiles += size * rules.perMatchedTile;
            largeGroupBonus += Math.max(0, size - rules.largeMatchStartsAt + 1) * rules.largeMatchBonusPerTile;
        }
        const additionalGroupBonus = Math.max(0, groupSizes.length - 1) * rules.additionalGroupBonus;
        const clearBonus = cleared ? rules.clearBoardBonus : 0;
        const total =
            rules.placement + clearBonus + (matchedTiles + largeGroupBonus + additionalGroupBonus) * multiplier;

        batch(() => {
            this.score.value += total;
            this.multiplier.value = groupSizes.length ? Math.min(multiplier + 1, rules.maxMultiplier) : 1;
        });
        return {
            placement: rules.placement,
            matchedTiles,
            largeGroupBonus,
            additionalGroupBonus,
            multiplier,
            clearBonus,
            total,
        };
    }
}
