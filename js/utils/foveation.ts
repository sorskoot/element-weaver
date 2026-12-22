import {WonderlandEngine} from '@wonderlandengine/api';

/** Strongest level, from 0 (off) to 1. A nearly full board misses frames at 90 Hz on a Quest 3 without it. */
const FOVEATION = 1;

/** Renders the edges of the view at a lower resolution in XR. Browsers without foveation ignore it. */
export function enableFoveation(engine: WonderlandEngine): void {
    engine.onXRSessionStart.add(() => {
        const layer = engine.xr?.baseLayer;
        if (layer) {
            layer.fixedFoveation = FOVEATION;
        }
    });
}
