export type QuantityOptions = {
  /** The starting count. Default: the hidden input's value, or 0. */
  value?: number;
  /** The highest count allowed. Default 99. */
  max?: number;
  /** The space between the three parts when split, in pixels. Default 6. */
  gap?: number;
  /** How quickly it splits and joins. Higher is faster. Default 11. */
  speed?: number;
  /** How far plus and minus lean towards the cursor, in pixels. Default 3. */
  attract?: number;
  /** Called with the new count. */
  onChange?: (value: number) => void;
};
export function quantityStepper(
  root: HTMLElement,
  options?: QuantityOptions
): { set: (value: number) => void; destroy: () => void };
