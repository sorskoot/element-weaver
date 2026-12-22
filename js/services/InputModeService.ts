import {ReadonlySignal, signal} from '@preact/signals-core';

export type InputMode = 'mouse' | 'touch' | 'controllers' | 'hands';

/** Tracks which kind of input the player is using, so instructions can name the right control. */
export class InputModeService {
    private readonly current = signal<InputMode>('mouse');
    public readonly inputMode: ReadonlySignal<InputMode> = this.current;

    public setInputMode(mode: InputMode): void {
        this.current.value = mode;
    }
}
