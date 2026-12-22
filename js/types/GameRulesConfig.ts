import { WeightedTile } from "./HexTile.ts";
import { ScoringConfig } from "./ScoringConfig.ts";
import { TimingConfig } from "./TimingConfig.ts";

export interface GameRulesConfig {
  /** Increase after any rule or balance change that makes scores incomparable; older records are kept separately. */
  scoringVersion: number;
  matchSize: number;
  doubleChance: number;
  tilePool: readonly WeightedTile[];
  scoring: ScoringConfig;
  timing: TimingConfig;
}
