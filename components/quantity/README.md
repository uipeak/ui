# Quantity Stepper

An Add button that splits like liquid into minus, count and plus, and joins back at zero.

## Add it

```bash
npx github:uipeak/ui add quantity
```

## React

```tsx
import { Quantity } from "@/components/ux/quantity/Quantity";

<Quantity value={count} onChange={setCount} max={10}>Add to bag</Quantity>
```

## Plain HTML

See `example.html` in this folder. Link `tokens.css` and `quantity.css`, then import `quantity.js`.

## Options

Every option is listed, with its default, at the top of `quantity.js` and in `quantity.d.ts`. The library site has sliders for each one and writes the code for you.

Colours, corners, height and speed come from `tokens.css`.
