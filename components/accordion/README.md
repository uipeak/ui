# Accordion

Questions that open to show their answers, with a highlight that flows to the open one.

## No code

Open this component on the library site, type your questions and answers, and copy the block under "Paste into my site". Paste it into an Embed or Custom HTML block in Webflow, Framer, WordPress, Wix or Shopify.

## Add it

```bash
npx github:uipeak/ui add accordion
```

## React

```tsx
import { Accordion } from "@/components/ux/accordion/Accordion";

<Accordion
  defaultOpen={0}
  items={[
    { question: "How long does delivery take?", answer: <p>Most orders arrive in 3 to 5 working days.</p> },
    { question: "Can I return an order?", answer: <p>Yes, within 30 days.</p> },
  ]}
/>
```

## Plain HTML

See `example.html` in this folder. Link `tokens.css` and `accordion.css`, then import `accordion.js`.

## Options

| Name | Default | What it does |
|---|---|---|
| `items` | required | A list of `{ question, answer }`. |
| `defaultOpen` | none | Which item starts open. |
| `single` | `true` | Opening one item closes the others. |
| `options.speed` | `14` | How quickly answers open. Higher is faster. |
| `options.stretch` | `0.6` | How far the highlight stretches as it flows, 0 to 1. |
| `options.attract` | `3` | How far each plus leans to the cursor, in pixels. |
| `variant` | `filled` | `filled` or `bordered`. |
| `size` | `md` | `sm`, `md` or `lg`. |
| `shape` | `pill` | `pill` or `rounded`. |
| `block` | off | Fills the width of its container. |
| `onToggle` | none | Called with the item and whether it is now open. |

Colours, corners, height and speed come from `tokens.css`. The library site has sliders for every option and writes the code for you.
