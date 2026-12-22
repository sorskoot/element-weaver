import {formatNumber} from '@sorskoot/wonderland-components';
import {ScoreBreakdown} from '../../../types/DominoPiece.ts';
import {useScoreService} from '../../GameServicesProvider.tsx';
import {useSignalValue} from '../../hooks/useSignalValue.ts';

/** Lists only the parts that earned points, so an ordinary placement stays a single line. */
function describeTurn(turn: ScoreBreakdown | undefined): string[] {
    if (!turn) {
        return [];
    }
    const lines = [`Placed +${turn.placement}`];
    if (turn.matchedTiles) {
        lines.push(`Matched +${formatNumber(turn.matchedTiles)}`);
    }
    if (turn.largeGroupBonus) {
        lines.push(`Big group +${turn.largeGroupBonus}`);
    }
    if (turn.additionalGroupBonus) {
        lines.push(`Extra group +${turn.additionalGroupBonus}`);
    }
    if (turn.matchedTiles && turn.multiplier > 1) {
        lines.push(`Matches x${turn.multiplier}`);
    }
    if (turn.clearBonus) {
        lines.push(`Board clear +${turn.clearBonus}`);
    }
    if (lines.length > 1) {
        lines.push(`Total +${formatNumber(turn.total)}`);
    }
    return lines;
}

export function useHudViewModel() {
    const scoreService = useScoreService();

    const score = useSignalValue(scoreService.score);
    const multiplier = useSignalValue(scoreService.multiplier);
    const turnLines = describeTurn(useSignalValue(scoreService.lastTurn));
    return {
        score,
        multiplier,
        turnLines,
    };
}
