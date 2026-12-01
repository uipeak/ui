export type LiquidRangeOptions = {
  /** Turns the number into the text shown, for example (v) => "$" + v. */
  format?: (value: number) => string;
  /** How high the bubble rises above the thumb, in pixels. Default 30. */
  rise?: number;
  /** How closely the bubble follows the thumb. Lower trails further behind. Default 180. */
  trail?: number;
  /** The thumb swells as the cursor comes near. Default true. */
  attract?: boolean;
  /** Build it from characters in 3D: true, or settings (see ASCII_DEFAULTS in ascii-surface.js). */
  ascii?: boolean | Record<string, unknown>;
  /** Called with the new value as the person moves it. */
  onChange?: (value: number) => void;
};
export function liquidRange(
  root: HTMLElement,
  options?: LiquidRangeOptions
): { set: (value: number) => void; destroy: () => void };
