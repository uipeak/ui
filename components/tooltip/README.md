# Tooltip

A short label for a button or icon. It grows out of the element you point at, and when you move to a neighbour it does not blink: it glides across, changing its width and words on the way. Give any element `data-tip="Its label"` inside a `.ui-tips` container. With the CSS alone a plain label shows on hover.

## Add it

```bash
npx github:uipeak/ui add tooltip
```

## React

```tsx
import { Tooltips } from "@/components/ux/tooltip/Tooltips";

<Tooltips>
  <button data-tip="Bold" data-tip-key="⌘B"><BoldIcon /></button>
  <button data-tip="Italic" data-tip-key="⌘I"><ItalicIcon /></button>
</Tooltips>
```

## Plain HTML

See `example.html`. Call `tooltips()` on any container, or on `document.body` for the whole page.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-tip` | none | On any element: its label. Icon buttons with no words also get it as their name for screen readers. |
| `data-tip-key` | none | On the element: a shortcut, shown as a small key. |
| `data-tip-place` | `top` | On the element: `top` or `bottom`. It flips when there is no room. |
| `data-variant` | `filled` | On the container: `filled` for a dark tooltip, `bordered` for a light one drawn with a line. |
| `delay` | `450` | How long to point before it shows, in milliseconds. |
| `glide` | `true` | Glide between neighbours instead of hiding and showing again. |
| `gap` | `8` | Space between the element and the tooltip, in pixels. |

Keyboard focus shows it at once; Esc hides it. On touch screens it stays out of the way. People who ask for reduced motion get a plain fade.
