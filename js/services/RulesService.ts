import {GameDefinition} from '../types/GameDefinition.ts';
import {GameRulesConfig} from '../types/GameRulesConfig.ts';
import {WeightedTile} from '../types/HexTile.ts';

export class RulesService  {
    public readonly modeId: string;
    public readonly rules: GameRulesConfig;

    public get doubleChance(): number {
        return this.rules.doubleChance;
    }

    public get tilePool(): readonly WeightedTile[] {
        return this.rules.tilePool;
    }

    public constructor(game: Pick<GameDefinition, 'modes' | 'defaultModeId'>) {
        //TK: Only the default mode is used for now; add mode selection once there is more than one set of rules.
        const mode = game.modes.find(({id}) => id === game.defaultModeId);
        if (!mode) {
            throw new Error(`RulesService: unknown mode ${game.defaultModeId}`);
        }
        this.modeId = mode.id;
        this.rules = mode.rules;
    }
}
