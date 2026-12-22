export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** Opens storage on every access because browsers can throw on merely reading `localStorage`. */
export type OpenStorage = () => KeyValueStorage;
