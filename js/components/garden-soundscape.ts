import {Component} from '@wonderlandengine/api';
import {GARDEN_SOUNDSCAPE} from '../config/SoundscapeDefinition.ts';
import {SettingsService} from '../services/SettingsService.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {SoundscapePlayer} from '../utils/SoundscapePlayer.ts';

/** Touch only counts as permission to play audio once the finger lifts, so listen for both. */
const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'keydown'] as const;

/** Plays the garden's music and ambience, following the player's settings. */
export class GardenSoundscape extends Component {
    public static TypeName = 'garden-soundscape';

    private readonly player = new SoundscapePlayer(GARDEN_SOUNDSCAPE);
    private unsubscribeSettings?: () => void;

    public onActivate(): void {
        this.unsubscribeSettings = serviceLocator.get(SettingsService).settings.subscribe(({music, ambience}) => {
            this.player.setMusicEnabled(music);
            this.player.setAmbienceEnabled(ambience);
        });
        UNLOCK_EVENTS.forEach((event) => window.addEventListener(event, this.unlock));
        document.addEventListener('visibilitychange', this.updateSuspended);
        this.engine.onXRSessionStart.add(this.onSessionStart);
        this.engine.onXRSessionEnd.add(this.updateSuspended);
        this.updateSuspended();
    }

    public onDeactivate(): void {
        this.unsubscribeSettings?.();
        this.removeUnlockListeners();
        document.removeEventListener('visibilitychange', this.updateSuspended);
        this.engine.onXRSessionStart.remove(this.onSessionStart);
        this.engine.xr?.session.removeEventListener('visibilitychange', this.updateSuspended);
        this.engine.onXRSessionEnd.remove(this.updateSuspended);
        this.player.setSuspended(true);
    }

    private unlock = async (): Promise<void> => {
        if (await this.player.unlock()) {
            this.removeUnlockListeners();
        }
    };

    private removeUnlockListeners(): void {
        UNLOCK_EVENTS.forEach((event) => window.removeEventListener(event, this.unlock));
    }

    private onSessionStart = (session: XRSession): void => {
        session.addEventListener('visibilitychange', this.updateSuspended);
        this.updateSuspended();
    };

    /** The page can count as hidden while the game runs in a headset, so the session decides there. */
    private updateSuspended = (): void => {
        this.player.setSuspended((this.engine.xr?.session.visibilityState ?? document.visibilityState) === 'hidden');
    };
}
