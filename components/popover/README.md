# Popover

A small panel attached to a button, for a few extra choices or details. It is pulled out of the button on a liquid neck that pinches off and settles into a small pointer.

## Add it

```bash
npx github:uipeak/ui add popover
```

## React

```tsx
import { Popover } from "@/components/ux/popover/Popover";

<Popover label="Share" variant="bordered">
  <strong className="ui-popover__title">Share this page</strong>
  <p className="ui-popover__text">Anyone with the link can view it.</p>
</Popover>
```

## Plain HTML

See `example.html`. A button with `popovertarget="id"` opens the `<div popover id="id">` on its own; `createPopover()` adds the placement and the motion.

## Options

| Name | Default | What it does |
|---|---|---|
| `variant` | `bordered` (React) | `filled`: a dark panel. `bordered`: a light panel drawn with a 1px line, neck included. |
| `size` | `md` | `sm`, `md` or `lg` padding and text. |
| `side` | `bottom` | `bottom` or `top`. It flips when there is no room. |
| `align` | `center` | `center`, `start` or `end`. |
| `offset` | `12` | Gap between button and panel, in pixels. |
| `neck` | `1` | How liquid the opening is, 0 (no neck) to 1.5. |
| `onOpenChange` | none | Called with `{ reason, event, cancel }`. Reasons: trigger, api, outside, escape. `cancel()` stops it opening. |

It is the browser's own popover: Esc and clicking outside close it, the button reports whether it is open, and keyboard users go straight into the panel. People who ask for reduced motion get a plain fade.
