export type AccordionOptions = {
  /** Opening one item closes the others. Default true. */
  single?: boolean;
  /** How quickly answers open. Higher is faster. Default 14. */
  speed?: number;
  /** How far the highlight stretches as it flows, from 0 to 1. Default 0.6. */
  stretch?: number;
  /** How far each plus leans towards the cursor, in pixels. 0 turns it off. Default 3. */
  attract?: number;
  /** Build it from characters in 3D: true, or settings (see ASCII_DEFAULTS in ascii-surface.js). */
  ascii?: boolean | Record<string, unknown>;
  /** Called with the item's position and whether it is now open. */
  onToggle?: (index: number, open: boolean) => void;
};
export function accordion(
  root: HTMLElement,
  options?: AccordionOptions
): { open: (index: number) => void; close: (index: number) => void; destroy: () => void };
