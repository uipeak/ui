/** Options for confirmWave(). */
export interface ConfirmWaveOptions {
  action?: (() => Promise<unknown> | unknown) | null; strength?: number; duration?: number; echoes?: number; fringe?: number; shade?: number; particles?: number; colors?: string[]; layer?: HTMLElement | null; reset?: number;
  labels?: { busy?: string; done?: string; error?: string }; onDone?: (() => void) | null; onError?: (() => void) | null;
}
export interface ConfirmWave {
  readonly state: "idle" | "busy" | "done" | "error";
  fire(from?: { x: number; y: number }): void; go(): void; done(): void; fail(): void; reset(): void; set(options: ConfirmWaveOptions): void; stop(): void;
}
export const CONFIRM_WAVE_DEFAULTS: Required<ConfirmWaveOptions>;
export function confirmWave(root: HTMLElement, options?: ConfirmWaveOptions): ConfirmWave | null;
