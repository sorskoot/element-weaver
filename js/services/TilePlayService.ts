import {PlacementResult} from '../types/DominoPiece.ts';
import {CellKey} from '../types/HexTile.ts';
import {TimingConfig} from '../types/TimingConfig.ts';
import {GameFlowService, GameState} from './GameFlowService.ts';
import {GamePlayService} from './GamePlayService.ts';
import {TileInteractionService} from './TileInteractionService.ts';

/**
 * Turns player input into moves. Input only counts while a run is being played, and placing is locked briefly after
 * each move so a double click or the other hand cannot place the next domino while tiles are still being removed.
 */
export class TilePlayService {
    private lockedUntil = 0;

    public constructor(
        private readonly gamePlayService: GamePlayService,
        private readonly gameFlowService: GameFlowService,
        tileInteractionService: TileInteractionService,
        private readonly timing: TimingConfig
    ) {
        tileInteractionService.onCellClick.add(this.onCellClick);
        gamePlayService.onMoveCompleted.add(this.onMoveCompleted);
        gamePlayService.onBoardCreated.add(() => (this.lockedUntil = 0));
    }

    /** Turns the current domino one step. This stays available during the lock because it cannot commit a move. */
    public rotate(clockwise: boolean): void {
        if (!this.isPlaying()) {
            return;
        }
        if (clockwise) {
            this.gamePlayService.rotatePreviewTileClockwise();
        } else {
            this.gamePlayService.rotatePreviewTileCounterClockwise();
        }
    }

    /** How long placing stays locked after a move. Removed tiles must be out of sight by then. */
    public getLockMs(matchedGroups: number): number {
        const {placementLockMs, matchBaseLockMs, matchComboLockMs, maxMatchLockMs} = this.timing;
        return matchedGroups
            ? Math.min(matchBaseLockMs + (matchedGroups - 1) * matchComboLockMs, maxMatchLockMs)
            : placementLockMs;
    }

    private isPlaying(): boolean {
        return this.gameFlowService.gameState.value === GameState.Playing;
    }

    private onCellClick = (cell: CellKey): void => {
        if (this.isPlaying() && performance.now() >= this.lockedUntil) {
            this.gamePlayService.placePiece(cell);
        }
    };

    private onMoveCompleted = ({matched}: PlacementResult): void => {
        this.lockedUntil = performance.now() + this.getLockMs(matched.length);
    };
}
