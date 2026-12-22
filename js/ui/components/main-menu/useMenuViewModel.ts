import {useCallback} from 'react';
import {GameState} from '../../../services/GameFlowService.ts';
import {useGameFlowService, useLayoutService, useScoreService} from '../../GameServicesProvider.tsx';
import {useSignalValue} from '../../hooks/useSignalValue.ts';

export function useMenuViewModel() {
    const flow = useGameFlowService();
    const gameOver = useSignalValue(flow.gameState) === GameState.GameOver;
    const tileStatus = useSignalValue(flow.tileStatus);
    const score = useSignalValue(useScoreService().score);
    const layouts = useLayoutService();
    const layout = useSignalValue(layouts.selectedLayout);
    const play = useCallback(() => flow.startGame(), [flow]);
    const menu = useCallback(() => flow.returnToMenu(), [flow]);
    const previousLayout = useCallback(() => layouts.selectNext(-1), [layouts]);
    const nextLayout = useCallback(() => layouts.selectNext(1), [layouts]);
    return {gameOver, tileStatus, score, layout, play, menu, previousLayout, nextLayout};
}
