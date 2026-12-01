export type HoldConfirmOptions = {
  /** How long to hold, in milliseconds. Default 1200. */
  duration?: number;
  /** How fast it empties when let go. Higher is faster. Default 5. */
  drain?: number;
  /** How big the wave on the liquid's edge is, in pixels. 0 for a straight edge. Default 7. */
  wave?: number;
  /** How long the finished wording shows before the button resets. Default 1800. */
  rest?: number;
  /** Strength of the soft light that follows the cursor, 0 to 1. 0 turns it off. Default 0.35. */
  gloss?: number;
};
export function holdConfirm(
  button: HTMLButtonElement,
  onConfirm: () => unknown | Promise<unknown>,
  options?: HoldConfirmOptions
): () => void;
