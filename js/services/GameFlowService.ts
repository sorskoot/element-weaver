import {ReadonlySignal, signal} from '@preact/signals-core';
import {PlacementResult} from '../types/DominoPiece.ts';
import {ResolvedLayout} from '../types/LayoutDefinition.ts';
import {GamePlayService} from './GamePlayService.ts';
import {LayoutService} from './LayoutService.ts';
import {RecordsService} from './RecordsService.ts';
import {ScoreService} from './ScoreService.ts';
import {SettingsService} from './SettingsService.ts';

export enum GameState {
    TitleScreen = 'title-screen',
    Menu = 'menu',
    Guide = 'guide',
    Playing = 'playing',
    Paused = 'paused',
    GameOver = 'game-over',
}

export class GameFlowService {
    public readonly tileStatus = signal<'loading' | 'ready' | 'failed'>('loading');
    private readonly state = signal<GameState>(GameState.Menu);
    public readonly gameState: ReadonlySignal<GameState> = this.state;
    /** Layout of the run in progress; cleared when it ends so a run is only recorded once. */
    private runLayout?: ResolvedLayout;
    private resultsTimer?: ReturnType<typeof setTimeout>;

    public constructor(
        private readonly gamePlayService: GamePlayService,
        private readonly layoutService: LayoutService,
        private readonly scoreService: ScoreService,
        private readonly recordsService: RecordsService,
        private readonly settingsService: SettingsService,
        gameOverDelayMs: number
    ) {
        gamePlayService.onMoveCompleted.add((result: PlacementResult) => {
            if (!result.gameOver || !this.runLayout) {
                return;
            }
            // Record immediately, so closing the page during the results delay does not lose the score.
            this.recordsService.submit(this.runLayout.definition.id, this.scoreService.score.value);
            this.runLayout = undefined;
            // Leave the last placement visible briefly before clearing the table for the results.
            this.resultsTimer = setTimeout(() => {
                this.gamePlayService.clearBoard();
                this.state.value = GameState.GameOver;
            }, gameOverDelayMs);
        });
    }

    /** Starts a run, or opens the guide first when the player has never seen it. */
    public play(): void {
        if (this.settingsService.settings.value.guideSeen) {
            this.startGame();
        } else {
            this.showGuide();
        }
    }

    public showGuide(): void {
        this.state.value = GameState.Guide;
    }

    public startGame(): void {
        this.dismissGuide();
        clearTimeout(this.resultsTimer);
        this.runLayout = this.layoutService.selectedLayout.value;
        this.gamePlayService.newGame(this.runLayout);
        this.state.value = GameState.Playing;
    }

    public returnToMenu(): void {
        this.dismissGuide();
        clearTimeout(this.resultsTimer);
        this.runLayout = undefined;
        this.gamePlayService.clearBoard();
        this.state.value = GameState.Menu;
    }

    private dismissGuide(): void {
        if (this.state.value === GameState.Guide) {
            this.settingsService.set('guideSeen', true);
        }
    }
}
