import {ReadonlySignal, Signal, signal} from '@preact/signals-core';
import {PlacementResult} from '../types/DominoPiece.ts';
import {RunSetup} from '../types/RunSetup.ts';
import {createSeed, createSeededRandom} from '../utils/SeededRandom.ts';
import {ChallengeService} from './ChallengeService.ts';
import {GamePlayService} from './GamePlayService.ts';
import {LayoutService} from './LayoutService.ts';
import {RecordsService} from './RecordsService.ts';
import {SavedRunService} from './SavedRunService.ts';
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
    /** Seed the current run was dealt with, also when its setup has none. */
    private runSeed = '';
    private resultsTimer?: ReturnType<typeof setTimeout>;

    public constructor(
        private readonly gamePlayService: GamePlayService,
        private readonly layoutService: LayoutService,
        private readonly scoreService: ScoreService,
        private readonly recordsService: RecordsService,
        private readonly settingsService: SettingsService,
        private readonly challengeService: ChallengeService,
        private readonly savedRunService: SavedRunService,
        gameOverDelayMs: number
    ) {
        this.setup = signal(this.createLayoutSetup());
        this.runSetup = this.setup;
        gamePlayService.onMoveCompleted.add((result: PlacementResult) => {
            if (!this.runInProgress) {
                return;
            }
            if (!result.gameOver) {
                // Save every move, because a closed page or a headset that shuts down gives no reliable warning.
                this.saveRun();
                return;
            }
            // Record immediately, so closing the page during the results delay does not lose the score.
            this.recordsService.submit(this.setup.value.recordId, this.scoreService.score.value);
            this.savedRunService.clear();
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
        this.challengeService.refresh();
        this.setup.value = this.challengeService.daily.value;
        this.startOrShowGuide();
    }

    /** Continues the saved run where the player left it. */
    public continueRun(): void {
        const run = this.savedRunService.savedRun.value;
        if (!run) {
            return;
        }
        clearTimeout(this.resultsTimer);
        const layout = this.layoutService.findPlayedLayout(run.layoutId);
        const random = createSeededRandom(run.seed);
        if (!layout || !this.gamePlayService.restoreGame(layout, random, run.moves, run.direction)) {
            console.warn('GameFlowService: the saved run could not be restored', run);
            this.savedRunService.clear();
            return;
        }
        this.setup.value = {
            recordId: run.recordId,
            name: run.name,
            layout,
            seed: run.repeatable ? run.seed : undefined,
        };
        this.runSeed = run.seed;
        this.runInProgress = true;
        this.state.value = GameState.Playing;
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
        this.retrySaves();
        const {layout, seed} = this.setup.value;
        this.runSeed = seed ?? createSeed();
        this.gamePlayService.newGame(layout, createSeededRandom(this.runSeed));
        this.runInProgress = true;
        this.state.value = GameState.Playing;
    }

    /** Holds the current run. A finished run waiting for its results cannot be paused. */
    public pause(): void {
        if (this.state.value === GameState.Playing && this.runInProgress) {
            // Keeps the direction of the current domino too.
            this.saveRun();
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

    /** Catches up with what may have changed while the player was away. */
    public handleReturn(): void {
        this.challengeService.refresh();
        this.retrySaves();
    }

    /** Repeats reads and saves that failed earlier. */
    private retrySaves(): void {
        this.settingsService.retry();
        this.layoutService.retry();
        this.recordsService.retry();
        this.savedRunService.retry();
    }

    /** Abandons the current run without recording it and starts the same setup again. */
    public restart(): void {
        if (this.gamePlayService.moves.length) {
            this.savedRunService.clear();
        }
        this.gamePlayService.clearBoard();
        this.startGame();
    }

    /** Goes back to the menu. An unfinished run stays saved, so the player can continue it. */
    public returnToMenu(): void {
        this.dismissGuide();
        if (this.runInProgress) {
            this.saveRun();
        }
        clearTimeout(this.resultsTimer);
        this.runInProgress = false;
        this.gamePlayService.clearBoard();
        this.retrySaves();
        this.state.value = GameState.Menu;
    }

    /** A run without moves is not worth keeping and must not replace an earlier one. */
    private saveRun(): void {
        const {moves, queue} = this.gamePlayService;
        if (!moves.length || !queue) {
            return;
        }
        const {recordId, name, layout, seed} = this.setup.value;
        this.savedRunService.save({
            recordId,
            name,
            layoutId: layout.definition.id,
            seed: this.runSeed,
            repeatable: seed !== undefined,
            moves: [...moves],
            direction: queue.current.direction,
            score: this.scoreService.score.value,
        });
    }

    private dismissGuide(): void {
        if (this.state.value === GameState.Guide) {
            this.settingsService.set('guideSeen', true);
        }
    }
}
