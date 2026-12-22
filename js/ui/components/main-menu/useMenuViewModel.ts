import {useCallback, useMemo, useState} from 'react';
import {GameState} from '../../../services/GameFlowService.ts';
import {
    useGameFlowService,
    useLayoutService,
    useRecordsService,
    useScoreService,
} from '../../GameServicesProvider.tsx';
import {useSignalValue} from '../../hooks/useSignalValue.ts';

export function useMenuViewModel() {
    const flow = useGameFlowService();
    const gameOver = useSignalValue(flow.gameState) === GameState.GameOver;
    const tileStatus = useSignalValue(flow.tileStatus);
    const score = useSignalValue(useScoreService().score);
    const layouts = useLayoutService();
    const layout = useSignalValue(layouts.selectedLayout);
    const records = useRecordsService();
    const lastRun = useSignalValue(records.lastRun);
    // lastRun is a dependency because each finished run can change the best score.
    const personalBest = useMemo(
        () => records.getLeaderboard(layout.definition.id)[0]?.score,
        [records, layout, lastRun]
    );
    const [settingsOpen, setSettingsOpen] = useState(false);
    const toggleSettings = useCallback(() => setSettingsOpen((open) => !open), []);
    const play = useCallback(() => flow.play(), [flow]);
    const guide = useCallback(() => flow.showGuide(), [flow]);
    const menu = useCallback(() => flow.returnToMenu(), [flow]);
    const previousLayout = useCallback(() => layouts.selectNext(-1), [layouts]);
    const nextLayout = useCallback(() => layouts.selectNext(1), [layouts]);
    return {
        gameOver,
        tileStatus,
        score,
        layout,
        lastRun,
        personalBest,
        settingsOpen,
        toggleSettings,
        play,
        guide,
        menu,
        previousLayout,
        nextLayout,
    };
}
