export type RatingOptions = {
  /** Pressing the chosen star again clears the rating. Default true. */
  clearable?: boolean;
  /** Called with the new value, or 0 when cleared. */
  onChange?: ((value: number) => void) | null;
};
export type RatingControl = {
  /** The chosen number of stars, 0 when none. */
  readonly value: number;
  set: (value: number) => void;
  destroy: () => void;
};
export const RATING_DEFAULTS: Required<RatingOptions>;
/** The picture for one star. The script adds it to any label that has none. */
export const starSvg: string;
/** Call on a fieldset.ui-rate that holds one radio per star. */
export function rating(el: HTMLElement, options?: RatingOptions): RatingControl | null;
