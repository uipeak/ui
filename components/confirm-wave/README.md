# Confirm Wave

A confirm button that makes the whole card feel the result. Press it and it shows it is working. When your action succeeds, the button draws a tick and one shockwave runs out from it through the card. The wave bends the card's real, live content, splits its colours a little at the crest, and is followed by a smaller echo. Where it reaches the card's edges, small colourful particles are thrown off and fade in a dither pattern. Then everything is sharp and still again.

If the action fails there is no wave: the card shakes once and the button asks you to try again.

## Add it

```bash
npx github:uipeak/ui add confirm-wave
```

## React

```tsx
import { ConfirmWave } from "@/components/ux/confirm-wave/ConfirmWave";

<ConfirmWave label="Pay $48.00" action={pay} labels={{ busy: "Paying", done: "Paid", error: "Try again" }}>
  <h3>Checkout</h3>
  <p>Total $48.00</p>
</ConfirmWave>
```

## Plain HTML

See `example.html`. The card is `.ui-cw`, the part the wave bends is `.ui-cw__in`, and the button is `.ui-cw__go`.

## Options

| Name | Default | What it does |
|---|---|---|
| `action` | none | Your payment, save or send. Return a promise: the wave fires when it resolves. |
| `strength` | `1` | How far the wave pushes the content. |
| `duration` | `950` | Milliseconds for the wave to cross the card. |
| `echoes` | `1` | Smaller waves after the first: 0 to 2. |
| `fringe` | `1` | Colour split at the crest. 0 turns it off. |
| `shade` | `1` | The soft band of light that travels with the wave. 0 turns it off. |
| `particles` | `1` | Particles thrown off the edges. 0 turns them off. |
| `colors` | six colours | The particle colours, blended round the card. |
| `layer` | the page | An element with position set, to keep the particles inside it. |
| `reset` | `2600` | Milliseconds before the button returns to its first state. 0 keeps it confirmed. |
| `labels` | `Processing`, `Done`, `Try again` | The words for working, done and failed. |
| `onDone`, `onError` | none | Called after success or failure. |

The returned object also has `fire({ x, y })` to send a wave from any point yourself.

## Notes

- The wave is one SVG filter, and the particles are a small 2D canvas that exists only while they fly. There is no WebGL.
- At rest there is no filter at all, so the text is as sharp as ever.
- It is a real button: Tab reaches it, Space or Enter presses it, and screen readers hear each state.
- With reduced motion the states still change, but nothing bends or flies.
- Keep it to a card-sized area: the filter is redrawn every frame while the wave runs.
