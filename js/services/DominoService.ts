import {rng} from '@sorskoot/wonderland-components';
import {DominoPiece} from '../types/DominoPiece.ts';
import {TileKind} from '../types/HexTile.ts';
import {RulesService} from './RulesService.ts';

export class DominoService {
    private id: number = 1;

    public constructor(private readonly rulesService: RulesService) {
        const kinds = new Set(rulesService.tilePool.filter((tile) => tile.weight > 0).map((tile) => tile.id));
        if (!kinds.size || (kinds.size < 2 && rulesService.doubleChance < 1)) {
            throw new Error('DominoService: insufficient weighted tile types for the configured double chance.');
        }
    }

    public nextPiece(): DominoPiece {
        const first = this.pickTile();
        const second = rng.getUniform() < this.rulesService.doubleChance ? first : this.pickTile(first);

        return {
            id: this.id++,
            first,
            second,
            direction: rng.getUniformInt(0, 5),
        };
    }

    private pickTile(exclude?: TileKind): TileKind {
        const pool = this.rulesService.tilePool.filter((tile) => tile.id !== exclude && tile.weight > 0);
        const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
        let cursor = rng.getUniform() * total;
        for (const entry of pool) {
            cursor -= entry.weight;
            if (cursor < 0) {
                return entry.id;
            }
        }
        return pool[pool.length - 1].id;
    }
}
