export type FluidSegmentedOptions = {
  /** How quickly the front of the marker glides to its target. Default 230. */
  lead?: number;
  /** How quickly the back edge follows. Lower leaves a longer trail. Default 150. */
  follow?: number;
  /** The most the marker may lengthen while it travels, as a share of one option, 0 to 0.6. Default 0.28. */
  stretch?: number;
  /** How far the marker reaches towards the cursor, in options. 0 turns it off. Default 0.25. */
  attract?: number;
  /** Draw the marker on the graphics chip. Default true; falls back by itself. */
  gpu?: boolean;
  /** Build the control from characters in 3D: true, or settings (see ASCII_DEFAULTS in ascii-surface.js). */
  ascii?: boolean | Record<string, unknown>;
  /** Strength of the light on the marker that follows the cursor, 0 to 1. Default 0.35. */
  gloss?: number;
  /** A small drop appears under the option you point at. Default true. */
  bud?: boolean;
};
export function fluidSegmented(control: HTMLElement, options?: FluidSegmentedOptions): () => void;
