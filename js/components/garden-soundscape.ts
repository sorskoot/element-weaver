import {Component} from '@wonderlandengine/api';
import {GARDEN_SOUNDSCAPE} from '../config/SoundscapeDefinition.ts';
import {SettingsService} from '../services/SettingsService.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {SoundscapePlayer} from '../utils/SoundscapePlayer.ts';

/** Touch only counts as permission to play audio once the finger lifts, so listen for both. */
const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'keydown'] as const;

/** A player who enters VR without touching the page first gives permission with the trigger or a pinch. */
const SESSION_UNLOCK_EVENTS = ['select', 'selectend'] as const;

/** Plays the garden's music and ambience, following the player's settings. */
export class GardenSoundscape extends Component {
    public static TypeName = 'garden-soundscape';

    private readonly player = new SoundscapePlayer(GARDEN_SOUNDSCAPE);
    private unsubscribeSettings?: () => void;
    private unlocked = false;
    private session?: XRSession;

    public onActivate(): void {
        this.unsubscribeSettings = serviceLocator.get(SettingsService).settings.subscribe(({music, ambience}) => {
            this.player.setMusicEnabled(music);
            this.player.setAmbienceEnabled(ambience);
        });
        if (!this.unlocked) {
            UNLOCK_EVENTS.forEach((event) => window.addEventListener(event, this.unlock));
        }
        document.addEventListener('visibilitychange', this.updateSuspended);
        this.engine.onXRSessionStart.add(this.onSessionStart);
        this.engine.onXRSessionEnd.add(this.onSessionEnd);
        this.updateSuspended();
    }

    public onDeactivate(): void {
        this.unsubscribeSettings?.();
        this.removeUnlockListeners();
        document.removeEventListener('visibilitychange', this.updateSuspended);
        this.engine.onXRSessionStart.remove(this.onSessionStart);
        this.engine.onXRSessionEnd.remove(this.onSessionEnd);
        this.session?.removeEventListener('visibilitychange', this.updateSuspended);
        this.session = undefined;
        this.player.setSuspended(true);
    }

    private unlock = async (): Promise<void> => {
        if (await this.player.unlock()) {
            this.unlocked = true;
            this.removeUnlockListeners();
        }
    };

    private removeUnlockListeners(): void {
        UNLOCK_EVENTS.forEach((event) => window.removeEventListener(event, this.unlock));
        SESSION_UNLOCK_EVENTS.forEach((event) => this.session?.removeEventListener(event, this.unlock));
    }

    private onSessionStart = (session: XRSession): void => {
        this.session = session;
        session.addEventListener('visibilitychange', this.updateSuspended);
        this.updateSuspended();
        if (!this.unlocked) {
            SESSION_UNLOCK_EVENTS.forEach((event) => session.addEventListener(event, this.unlock));
            // Entering VR can already count as permission.
            void this.unlock();
        }
    };

    private onSessionEnd = (): void => {
        this.session = undefined;
        this.updateSuspended();
    };

    /** The page can count as hidden while the game runs in a headset, so the session decides there. */
    private updateSuspended = (): void => {
        this.player.setSuspended((this.engine.xr?.session.visibilityState ?? document.visibilityState) === 'hidden');
    };
}
