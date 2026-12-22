import React, {createContext, useContext} from 'react';
import {ChallengeService} from '../services/ChallengeService.ts';
import {GameFlowService} from '../services/GameFlowService.ts';
import {GamePlayService} from '../services/GamePlayService.ts';
import {InputModeService} from '../services/InputModeService.ts';
import {LayoutService} from '../services/LayoutService.ts';
import {RecordsService} from '../services/RecordsService.ts';
import {SavedRunService} from '../services/SavedRunService.ts';
import {ScoreService} from '../services/ScoreService.ts';
import {SettingsService} from '../services/SettingsService.ts';

export interface GameServices {
    challengeService: ChallengeService;
    gameFlowService: GameFlowService;
    gamePlayService: GamePlayService;
    inputModeService: InputModeService;
    layoutService: LayoutService;
    recordsService: RecordsService;
    savedRunService: SavedRunService;
    scoreService: ScoreService;
    settingsService: SettingsService;
}

const GameServicesContext = createContext<GameServices | null>(null);

export interface GameServicesProviderProps {
    services: GameServices;
    children: React.ReactNode;
}

export function GameServicesProvider(props: GameServicesProviderProps) {
    return <GameServicesContext.Provider value={props.services}>{props.children}</GameServicesContext.Provider>;
}

export function useGameServices(): GameServices {
    const services = useContext(GameServicesContext);

    if (!services) {
        throw new Error('useGameServices must be used inside GameServicesProvider');
    }

    return services;
}

// Convenience exports for the services
export function useChallengeService() {
    return useGameServices().challengeService;
}

export function useGameFlowService() {
    return useGameServices().gameFlowService;
}

export function useGamePlayService() {
    return useGameServices().gamePlayService;
}

export function useInputModeService() {
    return useGameServices().inputModeService;
}

export function useLayoutService() {
    return useGameServices().layoutService;
}

export function useRecordsService() {
    return useGameServices().recordsService;
}

export function useSavedRunService() {
    return useGameServices().savedRunService;
}

export function useScoreService() {
    return useGameServices().scoreService;
}

export function useSettingsService() {
    return useGameServices().settingsService;
}
