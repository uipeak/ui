export type CopyOptions = {
  /** The text, or a function that returns it. Otherwise data-copy or data-copy-from on the button is used. */
  text?: string | (() => string) | null;
  /** How long the "Copied" state stays, in milliseconds. Default 1600. */
  reset?: number;
  onCopy?: ((text: string) => void) | null;
};
export type CopyControl = {
  /** Copies now. Resolves to false when the browser refused. */
  copy: () => Promise<boolean>;
  destroy: () => void;
};
export const COPY_DEFAULTS: Required<CopyOptions>;
/** Call on a button.ui-copy. */
export function copyButton(el: HTMLElement, options?: CopyOptions): CopyControl;
