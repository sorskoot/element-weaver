export interface Settings {
    /** Rotate with the left thumbstick instead of the right one. */
    readonly leftHandedRotation: boolean;
    /** Replace bobbing and settling with steady tiles. */
    readonly reducedMotion: boolean;
    /** Raise the table for standing play. It is at seated height otherwise. */
    readonly standingTable: boolean;
    readonly sound: boolean;
    readonly haptics: boolean;
    readonly guideSeen: boolean;
}
