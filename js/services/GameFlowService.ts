import {ReadonlySignal, signal} from '@preact/signals-core';
import {PlacementResult} from '../types/DominoPiece.ts';
import {GamePlayService} from './GamePlayService.ts';
import {LayoutService} from './LayoutService.ts';

export enum GameState {
    TitleScreen = 'title-screen',
    Menu = 'menu',
    Playing = 'playing',
    Paused = 'paused',
    GameOver = 'game-over',
}

export class GameFlowService {
    public readonly tileStatus = signal<'loading' | 'ready' | 'failed'>('loading');
    private readonly state = signal<GameState>(GameState.Menu);
    public readonly gameState: ReadonlySignal<GameState> = this.state;
    private resultsTimer?: ReturnType<typeof setTimeout>;

    public constructor(
        private readonly gamePlayService: GamePlayService,
        private readonly layoutService: LayoutService,
        gameOverDelayMs: number
    ) {
        gamePlayService.onMoveCompleted.add((result: PlacementResult) => {
            if (!result.gameOver) {
                return;
            }
            // Leave the last placement visible briefly before clearing the table for the results.
            this.resultsTimer = setTimeout(() => {
                this.gamePlayService.clearBoard();
                this.state.value = GameState.GameOver;
            }, gameOverDelayMs);
        });
    }

    public startGame(): void {
        clearTimeout(this.resultsTimer);
        this.gamePlayService.newGame(this.layoutService.selectedLayout.value);
        this.state.value = GameState.Playing;
    }

    public returnToMenu(): void {
        clearTimeout(this.resultsTimer);
        this.gamePlayService.clearBoard();
        this.state.value = GameState.Menu;
    }
}
