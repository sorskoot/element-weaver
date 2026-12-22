import {WonderlandEngine} from '@wonderlandengine/api';

/**
 * Reports when the player can no longer play and when they are back: a hidden page, a system menu over the game, a
 * headset taken off or the end of an XR session.
 */
export function watchInterruptions(engine: WonderlandEngine, onInterrupted: () => void, onReturned: () => void): void {
    const report = (interrupted: boolean): void => (interrupted ? onInterrupted() : onReturned());
    // The page can count as hidden while the game runs in a headset, where the session has its own visibility.
    document.addEventListener('visibilitychange', () => {
        if (!engine.xr) {
            report(document.hidden);
        }
    });
    engine.onXRSessionStart.add((session: XRSession) => {
        session.addEventListener('visibilitychange', () => report(session.visibilityState !== 'visible'));
    });
    engine.onXRSessionEnd.add(onInterrupted);
}
