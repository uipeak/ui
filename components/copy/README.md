# Copy Button

Press it and the text is on the clipboard. A drop of ink spreads from where you pressed, the icon turns into a tick that draws itself, and the label says "Copied". Then it resets. The button keeps one width the whole time, so nothing beside it moves.

## Add it

```bash
npx github:uipeak/ui add copy
```

## React

```tsx
import { CopyButton } from "@/components/ux/copy/CopyButton";

<CopyButton text="hello@example.com">Copy email</CopyButton>
<CopyButton text={command} iconOnly label="Copy the command" variant="bordered" size="sm" />
```

## Plain HTML

See `example.html`. Put the text in `data-copy`, or point at another element with `data-copy-from="#its-id"`.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-copy` | none | The text to copy. |
| `data-copy-from` | none | A selector for the element whose text (or value) is copied. |
| `data-copied` | `Copied` | What the label says afterwards. |
| `data-icon-only` | off | A round button with only the icon. Give it an `aria-label`. |
| `data-variant` | `filled` | `filled` or `bordered`. |
| `data-size` | `md` | `sm`, `md` or `lg`. |
| `reset` | `1600` | How long the "Copied" state stays, in milliseconds. |
| `onCopy` | none | Called with the copied text. |

Screen readers hear "Copied". If the browser refuses, the label asks the person to press ⌘C. `.ui-copy-line` is an optional row for a command or link with the button at its end.
