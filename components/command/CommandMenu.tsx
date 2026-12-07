"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type ReactNode } from "react";
import { commandMenu, type CommandMenuControl } from "./command";
import "../tokens.css";
import "./command.css";

export type CommandItem = {
  value: string;
  label: string;
  hint?: ReactNode;
  icon?: ReactNode;
  /** Extra words it should be found by. */
  words?: string;
  /** A link instead of an action. */
  href?: string;
};
export type CommandGroup = { heading?: string; items: CommandItem[] };
export type CommandMenuHandle = Pick<CommandMenuControl, "open" | "close" | "search">;

type Props = {
  groups: CommandGroup[];
  placeholder?: string;
  /** Text shown when nothing matches; the search is added in bold after it. */
  emptyText?: string;
  onSelect?: (value: string) => void;
  /** Show the search-style button that opens it. Default true. */
  trigger?: boolean;
  triggerLabel?: string;
  /** The letter that opens it with ⌘ or Ctrl. Default "k". */
  shortcut?: string | false;
  attract?: number;
  maxHeight?: number;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  className?: string;
};

const Search = () => (
  <svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="8" cy="8" r="5.5" /><path d="M12.2 12.2L16 16" /></svg>
);

export const CommandMenu = forwardRef<CommandMenuHandle, Props>(function CommandMenu(
  { groups, placeholder = "Search or jump to", emptyText = "No results for", onSelect, trigger = true, triggerLabel = "Search",
    shortcut = "k", attract, maxHeight, variant = "filled", size = "md", shape, className = "" },
  ref,
) {
  const id = "cmd-" + useId().replace(/:/g, "");
  const dialog = useRef<HTMLDialogElement>(null);
  const control = useRef<CommandMenuControl | null>(null);
  const handler = useRef(onSelect);
  handler.current = onSelect;

  useEffect(() => {
    if (!dialog.current) return;
    control.current = commandMenu(dialog.current, {
      shortcut, attract, maxHeight,
      onSelect: (_item, value) => handler.current?.(value),
    });
    return () => control.current?.destroy();
    // Rebuild when the items change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shortcut, attract, maxHeight, groups.map((g) => g.heading + g.items.map((i) => i.value).join()).join("|")]);

  useImperativeHandle(ref, () => ({
    open: () => control.current?.open(),
    close: () => control.current?.close(),
    search: (t) => control.current?.search(t),
  }), []);

  return (
    <>
      {trigger && (
        <button className="ui-cmd-trigger" type="button" data-variant={variant} data-shape={shape} data-cmd-open={id}>
          <Search />
          <span>{triggerLabel}</span>
          {shortcut && <kbd>⌘{shortcut.toUpperCase()}</kbd>}
        </button>
      )}
      <dialog ref={dialog} id={id} className={`ui-cmd ${className}`} data-variant={variant} data-size={size} data-shape={shape} aria-label={placeholder}>
        <div className="ui-cmd__panel">
          <label className="ui-cmd__bar">
            <Search />
            <input className="ui-cmd__input" type="search" placeholder={placeholder} aria-label={placeholder} />
            <kbd className="ui-cmd__key">Esc</kbd>
          </label>
          <div className="ui-cmd__list">
            {groups.map((g, gi) => (
              <div className="ui-cmd__group" key={g.heading || gi}>
                {g.heading && <p className="ui-cmd__heading">{g.heading}</p>}
                {g.items.map((it) => {
                  const inner = (
                    <>
                      {it.icon}
                      <span className="ui-cmd__label">{it.label}</span>
                      {it.hint && <span className="ui-cmd__hint">{it.hint}</span>}
                    </>
                  );
                  return it.href ? (
                    <a className="ui-cmd__item" key={it.value} href={it.href} data-value={it.value} data-words={it.words}>{inner}</a>
                  ) : (
                    <button className="ui-cmd__item" key={it.value} type="button" data-value={it.value} data-words={it.words}>{inner}</button>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="ui-cmd__empty" hidden>
            {emptyText} “<span className="ui-cmd__query" />”
          </p>
        </div>
      </dialog>
    </>
  );
});
