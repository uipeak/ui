export type ActionButtonOptions = {
  /** Wait this long before showing the loading state, in milliseconds. Default 150. */
  spinnerDelay?: number;
  /** Once shown, loading stays at least this long. Default 500. */
  minBusy?: number;
  /** How long the success state shows before the button returns to rest. Default 1600. */
  hold?: number;
};
export type LiveButtonOptions = {
  /** Roughly how long the work usually takes, in milliseconds. Default 2000. */
  estimate?: number;
  /** The soft light that follows the cursor. Default true. */
  light?: boolean;
  /** Draw the button's body on the graphics chip. Default true; falls back by itself. */
  gpu?: boolean;
  /** Strength of the light on the surface, 0 to 1. Default 0.35. */
  gloss?: number;
  /** How much a press ripple swells the edge, in pixels. 0 turns ripples off. Default 2. */
  ripple?: number;
  /** Build the button entirely from characters in 3D: true, or settings (chars, glyph, spacing, density, speed, movement, reach, hover, depth, tilt, ink, fill) that can change while it runs. Default false. */
  ascii?: boolean | Partial<{ chars: string; glyph: number; spacing: number; density: number; speed: number; movement: number; reach: number; hover: number; depth: number; tilt: number; ink: string | null; fill: string | null }>;
};
export function actionButton(
  button: HTMLButtonElement,
  action: (event: MouseEvent) => Promise<unknown>,
  options?: ActionButtonOptions
): () => void;
export function liveButton(button: HTMLButtonElement, options?: LiveButtonOptions): () => void;
