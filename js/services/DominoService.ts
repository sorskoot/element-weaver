import {DominoPiece} from '../types/DominoPiece.ts';
import {TileKind} from '../types/HexTile.ts';
import {Random} from '../utils/SeededRandom.ts';
import {RulesService} from './RulesService.ts';

export class DominoService {
    private id: number = 1;
    /** Belongs to the dealer alone, so effects or UI can never change which dominoes a seed deals. */
    private random: Random = Math.random;

    public constructor(private readonly rulesService: RulesService) {
        const kinds = new Set(rulesService.tilePool.filter((tile) => tile.weight > 0).map((tile) => tile.id));
        if (!kinds.size || (kinds.size < 2 && rulesService.doubleChance < 1)) {
            throw new Error('DominoService: insufficient weighted tile types for the configured double chance.');
        }
    }

    /** Starts a new sequence. A seeded generator makes it repeatable. */
    public startSequence(random: Random): void {
        this.random = random;
        this.id = 1;
    }

    public nextPiece(): DominoPiece {
        const first = this.pickTile();
        const second = this.random() < this.rulesService.doubleChance ? first : this.pickTile(first);

        return {
            id: this.id++,
            first,
            second,
            direction: Math.floor(this.random() * 6),
        };
    }

    private pickTile(exclude?: TileKind): TileKind {
        const pool = this.rulesService.tilePool.filter((tile) => tile.id !== exclude && tile.weight > 0);
        const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
        let cursor = this.random() * total;
        for (const entry of pool) {
            cursor -= entry.weight;
            if (cursor < 0) {
                return entry.id;
            }
        }
        return pool[pool.length - 1].id;
    }
}
