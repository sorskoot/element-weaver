import {ReadonlySignal, Signal, batch, computed, signal} from '@preact/signals-core';
import {OpenStorage} from '../types/KeyValueStorage.ts';
import {Settings} from '../types/Settings.ts';
import {JsonStore, StoredValue} from '../utils/JsonStore.ts';

type Choices = Partial<Settings>;
/** Can hold settings this version does not know; those are kept. */
type StoredSettings = Readonly<Record<string, unknown>>;

/**
 * Holds the player's settings. Only the player's own choices are saved, so everything else keeps following its
 * default. Without storage, choices last until the page closes.
 */
export class SettingsService {
    /** The player's choices on top of the defaults. */
    public readonly settings: ReadonlySignal<Settings>;
    private readonly defaults: Signal<Settings>;
    private readonly chosen = signal<Choices>({});
    public readonly choices: ReadonlySignal<Choices> = this.chosen;
    private readonly stored = signal(true);
    /** False when settings could not be read or saved. */
    public readonly saved: ReadonlySignal<boolean> = this.stored;
    private readonly store: JsonStore<StoredSettings>;
    /** Choices that still have to be saved; `undefined` returns a setting to its default. */
    private unsaved: Partial<Record<keyof Settings, boolean | undefined>> = {};

    public constructor(openStorage: OpenStorage, defaults: Settings) {
        this.defaults = signal(defaults);
        this.settings = computed(() => ({...this.defaults.value, ...this.chosen.value}));
        this.store = new JsonStore(openStorage, 'element-weaver.settings', parseSettings);
        const result = this.store.read();
        this.stored.value = !!result;
        this.chosen.value = this.getChoices(result?.value ?? {});
    }

    /** Pass `undefined` to follow the default again. */
    public set(key: keyof Settings, value: boolean | undefined): void {
        if (this.chosen.value[key] === value) {
            return;
        }
        this.unsaved[key] = value;
        this.chosen.value = this.getChoices({...this.chosen.value, [key]: value});
        this.save();
    }

    public toggle(key: keyof Settings): void {
        this.set(key, !this.settings.value[key]);
    }

    /** Changes the value used when the player has not chosen, such as after a change in the system settings. */
    public setDefault(key: keyof Settings, value: boolean): void {
        this.defaults.value = {...this.defaults.value, [key]: value};
    }

    /** Repeats a read or save that failed earlier. */
    public retry(): void {
        if (!this.stored.value) {
            this.save();
        }
    }

    private save(): void {
        // `JSON.stringify` leaves out undefined values, which removes choices that were taken back.
        const result = this.store.update((stored) => ({...stored, ...this.unsaved}));
        batch(() => {
            this.stored.value = !!result;
            if (result) {
                this.unsaved = {};
                this.chosen.value = this.getChoices(result.value);
            }
        });
    }

    private getChoices(data: StoredSettings): Choices {
        return Object.fromEntries(
            Object.entries(data).filter(([key, value]) => key in this.defaults.value && typeof value === 'boolean')
        );
    }
}

function parseSettings(data: unknown): StoredValue<StoredSettings> {
    if (data === undefined) {
        return {value: {}, intact: true};
    }
    const intact = typeof data === 'object' && data !== null && !Array.isArray(data);
    return {value: intact ? (data as StoredSettings) : {}, intact};
}
