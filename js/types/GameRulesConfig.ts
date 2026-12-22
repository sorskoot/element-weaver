import { WeightedTile } from "./HexTile.ts";
import { ScoringConfig } from "./ScoringConfig.ts";
import { TimingConfig } from "./TimingConfig.ts";

export interface GameRulesConfig {
  /**
   * Increase after any rule, balance, dealing or built-in layout change that makes scores incomparable.
   * Older records are kept separately, and daily challenges deal a new sequence.
   */
  scoringVersion: number;
  matchSize: number;
  doubleChance: number;
  tilePool: readonly WeightedTile[];
  scoring: ScoringConfig;
  timing: TimingConfig;
}
