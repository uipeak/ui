export type LiquidSwitchOptions = {
  /** How far the thumb stretches as it crosses, from 0 to 1.5. Default 1. */
  stretch?: number;
  /** How far the thumb leans towards the cursor, in pixels. 0 turns it off. Default 3. */
  attract?: number;
  /** Build it from characters in 3D: true, or settings (see ASCII_DEFAULTS in ascii-surface.js). */
  ascii?: boolean | Record<string, unknown>;
  /** Strength of the soft light that follows the cursor, 0 to 1. 0 turns it off. Default 0.35. */
  gloss?: number;
  /** Called with true or false when the person flips it. */
  onChange?: (on: boolean) => void;
};
export function liquidSwitch(root: HTMLElement, options?: LiquidSwitchOptions): () => void;
