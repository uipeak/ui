export type OtpOptions = {
  /** How many characters. Default: the input's maxlength, or 6. */
  length?: number;
  /** "digits" (default) or "letters" (letters and digits, shown in capitals). */
  chars?: "digits" | "letters";
  /** Put a small gap after this many boxes, as in 123 456. 0 for none. Default 0. */
  group?: number;
  /** How much the ring stretches as it moves, from 0 to 1.5. Default 1. */
  stretch?: number;
  /** Called with the code after every change. */
  onChange?: (code: string) => void;
  /** Called once every box is filled. */
  onComplete?: (code: string) => void;
};
export type OtpControl = {
  /** Fills the boxes without animation. */
  set: (code: string) => void;
  clear: () => void;
  focus: () => void;
  /** Shakes the boxes, then clears them unless { clear: false }. */
  error: (options?: { clear?: boolean }) => void;
  /** Fills the boxes in, one after another. */
  success: () => void;
  /** Takes away the error or success look. */
  reset: () => void;
  destroy: () => void;
};
export function otpInput(input: HTMLInputElement, options?: OtpOptions): OtpControl;
