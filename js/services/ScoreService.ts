import {batch, signal} from '@preact/signals-core';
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

    public scoreTurn(groupSizes: readonly number[], cleared: boolean): void {
        const rules = this.config;
        let matchPoints = Math.max(0, groupSizes.length - 1) * rules.additionalGroupBonus;
        for (const size of groupSizes) {
            const bonusTiles = Math.max(0, size - rules.largeMatchStartsAt + 1);
            matchPoints += size * rules.perMatchedTile + bonusTiles * rules.largeMatchBonusPerTile;
        }

        batch(() => {
            const fixedPoints = rules.placement + (cleared ? rules.clearBoardBonus : 0);
            this.score.value += fixedPoints + matchPoints * this.multiplier.value;
            this.multiplier.value = groupSizes.length ? Math.min(this.multiplier.value + 1, rules.maxMultiplier) : 1;
        });
    }
}
