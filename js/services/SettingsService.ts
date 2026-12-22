import {ReadonlySignal, Signal, signal} from '@preact/signals-core';
import {OpenStorage} from '../types/KeyValueStorage.ts';
import {Settings} from '../types/Settings.ts';

const STORAGE_KEY = 'element-weaver.settings';

/** Holds the player's settings and saves changes. Without storage, changes last until the page closes. */
export class SettingsService {
    public readonly settings: ReadonlySignal<Settings>;
    private readonly current: Signal<Settings>;

    public constructor(private readonly openStorage: OpenStorage, defaults: Settings) {
        this.current = signal({...defaults, ...this.read(defaults)});
        this.settings = this.current;
    }

    public set(key: keyof Settings, value: boolean): void {
        if (this.current.value[key] === value) {
            return;
        }
        this.current.value = {...this.current.value, [key]: value};
        try {
            this.openStorage().setItem(STORAGE_KEY, JSON.stringify(this.current.value));
        } catch (error) {
            console.warn('SettingsService: could not save settings', error);
        }
    }

    public toggle(key: keyof Settings): void {
        this.set(key, !this.current.value[key]);
    }

    private read(defaults: Settings): Partial<Settings> {
        try {
            const data: unknown = JSON.parse(this.openStorage().getItem(STORAGE_KEY) ?? '{}');
            if (typeof data !== 'object' || data === null) {
                return {};
            }
            return Object.fromEntries(
                Object.entries(data).filter(([key, value]) => key in defaults && typeof value === 'boolean')
            );
        } catch {
            return {};
        }
    }
}
