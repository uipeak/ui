# Search Command Menu

One search box to find a page or run an action, opened with ⌘K or Ctrl K. The list filters as you type, the panel grows and shrinks with the results, and a liquid marker follows the arrow keys and the pointer. It is a real `<dialog>` of normal links and buttons, so every item works without any script.

## Add it

```bash
npx github:uipeak/ui add command
```

## React

```tsx
import { CommandMenu } from "@/components/ux/command/CommandMenu";

<CommandMenu
  groups={[
    { heading: "Pages", items: [{ value: "home", label: "Home", href: "/" }, { value: "pricing", label: "Pricing", href: "/pricing" }] },
    { heading: "Actions", items: [{ value: "copy-link", label: "Copy link", hint: "⌘C" }] },
  ]}
  onSelect={(value) => run(value)}
/>
```

## Plain HTML

See `example.html`. Put the items inside `<dialog class="ui-cmd">` and call `commandMenu()` on it. Any button with `data-cmd-open="its id"` opens it. To show it in place instead of as a dialog, use a `<div class="ui-cmd">`.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-variant` | `filled` | `filled`: a floating panel with a solid marker. `bordered`: drawn with a line, with a soft marker. |
| `data-size` | `md` | Panel width: `sm` 460px, `md` 560px, `lg` 640px. |
| `data-words` | none | On an item: extra words it should be found by. |
| `data-value` | its text | On an item: the value passed to `onSelect`. |
| `shortcut` | `"k"` | The letter that opens it with ⌘ or Ctrl. `false` for none. |
| `maxHeight` | `360` | Tallest the list gets before it scrolls, in pixels. |
| `attract` | `0.2` | How far the marker reaches towards the cursor. |
| `onSelect` | none | Called with the item and its value. Return `false` to keep it open. |

Keyboard: ⌘K or Ctrl K opens it; arrows move; Ctrl Home and Ctrl End jump to the ends; Enter picks; Esc clears the search, then closes. People who ask for reduced motion get a plain fade.
