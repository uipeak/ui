export type CheckboxesOptions = {
  /** Press on a checkbox and drag across the others to tick them all. Default true. */
  paint?: boolean;
  /** Called for every checkbox that changes, by a click, a drag or the keyboard. */
  onChange?: (input: HTMLInputElement, checked: boolean) => void;
};
/** Adds drag-to-tick to every <label class="ui-check"> in the container. A label with data-all ticks the rest. */
export function checkboxes(container: HTMLElement, options?: CheckboxesOptions): { destroy: () => void };

export type RadioGroupOptions = {
  /** How far the dot stretches as it flows to a new choice, from 0 to 1.5. Default 1. */
  stretch?: number;
  /** Called with the new value. */
  onChange?: (value: string, input: HTMLInputElement) => void;
};
/** Makes the dot flow between the <label class="ui-radio"> options in the group. */
export function radioGroup(group: HTMLElement, options?: RadioGroupOptions): { set: (value: string) => void; destroy: () => void };
