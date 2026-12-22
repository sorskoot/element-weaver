import {ReadonlySignal, Signal, signal} from '@preact/signals-core';
import {PlacementResult} from '../types/DominoPiece.ts';
import {RunSetup} from '../types/RunSetup.ts';
import {createSeededRandom} from '../utils/SeededRandom.ts';
import {ChallengeService} from './ChallengeService.ts';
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
    private readonly setup: Signal<RunSetup>;
    /** Setup of the current or latest run. */
    public readonly runSetup: ReadonlySignal<RunSetup>;
    /** Cleared when a run ends so it is only recorded once. */
    private runInProgress = false;
    private resultsTimer?: ReturnType<typeof setTimeout>;

    public constructor(
        private readonly gamePlayService: GamePlayService,
        private readonly layoutService: LayoutService,
        private readonly scoreService: ScoreService,
        private readonly recordsService: RecordsService,
        private readonly settingsService: SettingsService,
        private readonly challengeService: ChallengeService,
        gameOverDelayMs: number
    ) {
        this.setup = signal(this.createLayoutSetup());
        this.runSetup = this.setup;
        gamePlayService.onMoveCompleted.add((result: PlacementResult) => {
            if (!result.gameOver || !this.runInProgress) {
                return;
            }
            // Record immediately, so closing the page during the results delay does not lose the score.
            this.recordsService.submit(this.setup.value.recordId, this.scoreService.score.value);
            this.runInProgress = false;
            // Leave the last placement visible briefly before clearing the table for the results.
            this.resultsTimer = setTimeout(() => {
                this.gamePlayService.clearBoard();
                this.state.value = GameState.GameOver;
            }, gameOverDelayMs);
        });
    }

    /** Plays the selected layout with dominoes that differ every run. */
    public play(): void {
        this.setup.value = this.createLayoutSetup();
        this.startOrShowGuide();
    }

    /** Plays today's challenge, which deals everyone the same dominoes. */
    public playDaily(): void {
        this.setup.value = this.challengeService.getDaily();
        this.startOrShowGuide();
    }

    /** Opens the guide from the menu; continuing from it plays the selected layout. */
    public showGuide(): void {
        this.setup.value = this.createLayoutSetup();
        this.state.value = GameState.Guide;
    }

    /** The guide opens first when the player has never seen it. */
    private startOrShowGuide(): void {
        if (this.settingsService.settings.value.guideSeen) {
            this.startGame();
        } else {
            this.state.value = GameState.Guide;
        }
    }

    private createLayoutSetup(): RunSetup {
        const layout = this.layoutService.selectedLayout.value;
        return {recordId: layout.definition.id, name: layout.definition.name, layout};
    }

    /** Starts a run with the current setup, so a finished challenge can be replayed. */
    public startGame(): void {
        this.dismissGuide();
        clearTimeout(this.resultsTimer);
        const {layout, seed} = this.setup.value;
        this.gamePlayService.newGame(layout, seed === undefined ? undefined : createSeededRandom(seed));
        this.runInProgress = true;
        this.state.value = GameState.Playing;
    }

    /** Holds the current run. A finished run waiting for its results cannot be paused. */
    public pause(): void {
        if (this.state.value === GameState.Playing && this.runInProgress) {
            this.state.value = GameState.Paused;
        }
    }

    public resume(): void {
        if (this.state.value === GameState.Paused) {
            this.state.value = GameState.Playing;
        }
    }

    public togglePause(): void {
        if (this.state.value === GameState.Paused) {
            this.resume();
        } else {
            this.pause();
        }
    }

    /** Abandons the current run without recording it and starts the same setup again. */
    public restart(): void {
        this.gamePlayService.clearBoard();
        this.startGame();
    }

    public returnToMenu(): void {
        this.dismissGuide();
        clearTimeout(this.resultsTimer);
        this.runInProgress = false;
        this.gamePlayService.clearBoard();
        this.state.value = GameState.Menu;
    }

    private dismissGuide(): void {
        if (this.state.value === GameState.Guide) {
            this.settingsService.set('guideSeen', true);
        }
    }
}
