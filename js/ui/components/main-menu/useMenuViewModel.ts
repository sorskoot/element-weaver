import {useCallback, useMemo, useState} from 'react';
import {GameState} from '../../../services/GameFlowService.ts';
import {
    useChallengeService,
    useGameFlowService,
    useLayoutService,
    useRecordsService,
    useSavedRunService,
    useScoreService,
    useSettingsService,
} from '../../GameServicesProvider.tsx';
import {useSignalValue} from '../../hooks/useSignalValue.ts';

export type MenuScreen = 'home' | 'settings' | 'editor';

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
    const runName = useSignalValue(flow.runSetup).name;
    const savedRuns = useSavedRunService();
    const savedRun = useSignalValue(savedRuns.savedRun);
    const allSaved = [
        useSignalValue(layouts.customLayoutsSaved),
        useSignalValue(savedRuns.saved),
        useSignalValue(useSettingsService().saved),
    ].every(Boolean);
    const daily = useSignalValue(useChallengeService().daily);
    const dailyBest = useMemo(
        () => records.getLeaderboard(daily.recordId)[0]?.score,
        [records, daily.recordId, lastRun]
    );
    const [screen, setScreen] = useState<MenuScreen>('home');
    const showHome = useCallback(() => setScreen('home'), []);
    const openSettings = useCallback(() => setScreen('settings'), []);
    const openEditor = useCallback(() => setScreen('editor'), []);
    const replay = useCallback(() => flow.startGame(), [flow]);
    const playDaily = useCallback(() => flow.playDaily(), [flow]);
    const continueRun = useCallback(() => flow.continueRun(), [flow]);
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
        runName,
        savedRun,
        allSaved,
        canEdit: layout.definition.custom || layouts.canAddCustom,
        daily,
        dailyBest,
        screen,
        showHome,
        openSettings,
        openEditor,
        continueRun,
        play,
        replay,
        playDaily,
        guide,
        menu,
        previousLayout,
        nextLayout,
    };
}
