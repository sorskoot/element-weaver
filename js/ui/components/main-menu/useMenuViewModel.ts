import {useCallback} from 'react';
import {GameState} from '../../../services/GameFlowService.ts';
import {useGameFlowService, useScoreService} from '../../GameServicesProvider.tsx';
import {useSignalValue} from '../../hooks/useSignalValue.ts';

export function useMenuViewModel() {
    const flow = useGameFlowService();
    const gameOver = useSignalValue(flow.gameState) === GameState.GameOver;
    const tileStatus = useSignalValue(flow.tileStatus);
    const score = useSignalValue(useScoreService().score);
    const play = useCallback(() => flow.startGame(), [flow]);
    const menu = useCallback(() => flow.returnToMenu(), [flow]);
    return {gameOver, tileStatus, score, play, menu};
}
