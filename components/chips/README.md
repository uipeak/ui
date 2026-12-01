# Merging Chips

Multi-select chips where chosen neighbours join into one liquid shape.

## Add it

```bash
npx github:uipeak/ui add chips
```

## React

```tsx
import { Chips } from "@/components/ux/chips/Chips";

<Chips label="Sizes" name="size" options={options} value={chosen} onChange={setChosen} />
```

## Plain HTML

See `example.html` in this folder. Link `tokens.css` and `chips.css`, then import `chips.js`.

## Options

Every option is listed, with its default, at the top of `chips.js` and in `chips.d.ts`. The library site has sliders for each one and writes the code for you.

Colours, corners, height and speed come from `tokens.css`.
