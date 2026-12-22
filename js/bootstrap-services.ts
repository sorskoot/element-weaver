import {ELEMENT_WEAVER} from './config/GameDefinition.ts';
import {DominoService} from './services/DominoService.ts';
import {RulesService} from './services/RulesService.ts';
import {serviceLocator} from './utils/ServiceLocator.ts';
import {GameModel} from './models/GameModel.ts';
import {ConfigModel} from './models/ConfigModel.ts';
import {ConfigService} from './services/ConfigService.ts';
import {GamePlayService} from './services/GamePlayService.ts';
import {GameFlowService} from './services/GameFlowService.ts';
import {TileInteractionService} from './services/TileInteractionService.ts';
import {TilePlayService} from './services/TilePlayService.ts';
import {ChallengeService} from './services/ChallengeService.ts';
import {CustomLayoutStore} from './services/CustomLayoutStore.ts';
import {LayoutService} from './services/LayoutService.ts';
import {RecordsService} from './services/RecordsService.ts';
import {InputModeService} from './services/InputModeService.ts';
import {SavedRunService} from './services/SavedRunService.ts';
import {SettingsService} from './services/SettingsService.ts';
import {ScoreService} from './services/ScoreService.ts';

const openStorage = (): Storage => window.localStorage;

const gameModel = new GameModel();
const configModel = new ConfigModel();
const configService = new ConfigService(configModel);
const rulesService = new RulesService(ELEMENT_WEAVER);
const layoutService = new LayoutService(ELEMENT_WEAVER, new CustomLayoutStore(openStorage));
const challengeService = new ChallengeService(
    layoutService.builtInLayouts,
    rulesService.modeId,
    rulesService.rules.scoringVersion
);
const scoreService = new ScoreService(rulesService.rules.scoring);
const recordsService = new RecordsService(
    rulesService.modeId,
    rulesService.rules.scoringVersion,
    openStorage
);
const savedRunService = new SavedRunService(rulesService.modeId, rulesService.rules.scoringVersion, openStorage);
const systemReducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const settingsService = new SettingsService(openStorage, {
    leftHandedRotation: false,
    reducedMotion: systemReducedMotion?.matches ?? false,
    standingTable: false,
    sound: true,
    music: true,
    ambience: true,
    haptics: true,
    guideSeen: false,
});
systemReducedMotion?.addEventListener('change', ({matches}) => settingsService.setDefault('reducedMotion', matches));
const inputModeService = new InputModeService();
const dominoService = new DominoService(rulesService);
const gamePlayService = new GamePlayService(dominoService, scoreService, gameModel, rulesService.rules.matchSize);
const gameFlowService = new GameFlowService(
    gamePlayService,
    layoutService,
    scoreService,
    recordsService,
    settingsService,
    challengeService,
    savedRunService,
    rulesService.rules.timing.gameOverDelayMs
);
const tileInteractionService = new TileInteractionService(gamePlayService);
const tilePlayService = new TilePlayService(
    gamePlayService,
    gameFlowService,
    tileInteractionService,
    rulesService.rules.timing
);

export function registerServices(): void {
    // Models
    serviceLocator.registerSingleton(ConfigModel, configModel);
    serviceLocator.registerSingleton(GameModel, gameModel);
    // Services
    serviceLocator.registerSingleton(ConfigService, configService);
    serviceLocator.registerSingleton(GamePlayService, gamePlayService);
    serviceLocator.registerSingleton(GameFlowService, gameFlowService);
    serviceLocator.registerSingleton(TileInteractionService, tileInteractionService);
    serviceLocator.registerSingleton(TilePlayService, tilePlayService);
    serviceLocator.registerSingleton(LayoutService, layoutService);
    serviceLocator.registerSingleton(ChallengeService, challengeService);
    serviceLocator.registerSingleton(RecordsService, recordsService);
    serviceLocator.registerSingleton(SavedRunService, savedRunService);
    serviceLocator.registerSingleton(SettingsService, settingsService);
    serviceLocator.registerSingleton(InputModeService, inputModeService);
    serviceLocator.registerSingleton(ScoreService, scoreService);
    serviceLocator.registerSingleton(RulesService, rulesService);
    serviceLocator.registerSingleton(DominoService, dominoService);
}

export {
    configService,
    gamePlayService,
    gameFlowService,
    layoutService,
    challengeService,
    tileInteractionService,
    tilePlayService,
    recordsService,
    savedRunService,
    settingsService,
    inputModeService,
    scoreService,
};
