export type ProgressOptions = {
  /** 0 to 100. Left out, it reads aria-valuenow from the element. */
  value?: number | null;
  /** Called when it reaches 100. */
  onDone?: (() => void) | null;
};
export type ProgressControl = {
  readonly value: number;
  /** 0 to 100, or null when the length of the wait is not known. */
  set: (value: number | null) => void;
  destroy: () => void;
};
export type StepsOptions = {
  /** Which step is current, counted from 1. One more than the number of steps means all done. */
  step?: number | null;
  onChange?: ((step: number) => void) | null;
};
export type StepsControl = {
  readonly step: number;
  set: (step: number) => void;
  next: () => void;
  prev: () => void;
  destroy: () => void;
};
export const PROGRESS_DEFAULTS: Required<ProgressOptions>;
export const STEPS_DEFAULTS: Required<StepsOptions>;
/** Call on a div.ui-progress. */
export function progress(el: HTMLElement, options?: ProgressOptions): ProgressControl;
/** Call on an ol.ui-steps with one li per step. */
export function steps(el: HTMLElement, options?: StepsOptions): StepsControl;
