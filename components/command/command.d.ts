export type CommandMenuOptions = {
  /** The letter that opens it with ⌘ or Ctrl. Default "k". false for none. */
  shortcut?: string | false;
  /** Tallest the list gets before it scrolls, in pixels. Default 360. */
  maxHeight?: number;
  /** How far the marker reaches towards the pointer, from 0 to 1. Default 0.2. */
  attract?: number;
  /** Called when an item is picked. Return false to keep the menu open. */
  onSelect?: (item: HTMLElement, value: string) => void | false;
};
export type CommandMenuControl = {
  open: () => void;
  close: () => void;
  /** Types into the search box. */
  search: (text: string) => void;
  /** Call after adding, removing or renaming items. */
  refresh: () => void;
  destroy: () => void;
};
/** Pass the <dialog class="ui-cmd">, or a <div class="ui-cmd"> to show it in place. */
export function commandMenu(el: HTMLElement, options?: CommandMenuOptions): CommandMenuControl;
