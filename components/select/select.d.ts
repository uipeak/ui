export type SelectOptions = {
  /** How liquid the opening and closing are, from 0 (a plain fade) to 1.5. Default 1. */
  unfold?: number;
  /** How far the marker reaches towards the pointer, from 0 to 1. Default 0.25. */
  attract?: number;
  /** Tallest the list gets before it scrolls, in pixels. Default 320. */
  maxHeight?: number;
  /** Draw the list inside the component instead of above the page. Default false. */
  inline?: boolean;
  /** Called after a new option is picked. The select also fires a normal change event. */
  onChange?: (value: string, details: { option: HTMLOptionElement; event?: Event }) => void;
};
export type SelectControl = {
  open: (options?: { focus?: boolean }) => void;
  close: () => void;
  /** Picks an option by its value without opening the list. Fires no change event. */
  set: (value: string) => void;
  /** Moves the marker to an option, by its position. For demos and tests. */
  highlight: (index: number) => void;
  /** Picks an option by its position, folding the list closed. */
  pick: (index: number) => void;
  /** Call after adding, removing or renaming options. */
  refresh: () => void;
  destroy: () => void;
};
export function createSelect(select: HTMLSelectElement, options?: SelectOptions): SelectControl;
