import {hapticFeedback} from '@sorskoot/wonderland-components';
import {Component} from '@wonderlandengine/api';
import {GamePlayService} from '../services/GamePlayService.ts';
import {SettingsService} from '../services/SettingsService.ts';
import {TileInteractionService} from '../services/TileInteractionService.ts';
import {PlacementResult} from '../types/DominoPiece.ts';
import {CuePlayer} from '../utils/CuePlayer.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';

/** Plays sound and vibration for completed moves. */
export class MoveFeedback extends Component {
    public static TypeName = 'move-feedback';

    private readonly cues = new CuePlayer();

    public onActivate(): void {
        serviceLocator.get(GamePlayService).onMoveCompleted.add(this.onMoveCompleted);
    }

    public onDeactivate(): void {
        serviceLocator.get(GamePlayService).onMoveCompleted.remove(this.onMoveCompleted);
    }

    private onMoveCompleted = (result: PlacementResult): void => {
        const {sound, haptics} = serviceLocator.get(SettingsService).settings.value;
        const groups = result.matched.length;
        if (sound) {
            this.cues.playPlacement();
            if (groups) {
                this.cues.playMatch(groups);
            }
            if (result.cleared) {
                this.cues.playBoardCleared();
            }
        }
        // Only the hand that placed the domino vibrates. The desktop cursor has no input component.
        const cursor = serviceLocator.get(TileInteractionService).lastClickCursor;
        if (haptics && cursor instanceof Component) {
            hapticFeedback(cursor.object, groups ? 0.6 : 0.3, groups ? 120 : 40);
        }
    };
}
