# Hold-to-Confirm Button

Prevents accidental deletes without a pop-up. Hold to fill the button like a glass; let go early and it drains back.

## Add it

```bash
npx github:uipeak/ui add hold-confirm
```

## React

```tsx
import { HoldConfirm } from "@/components/ux/hold-confirm/HoldConfirm";

<HoldConfirm onConfirm={() => deleteProject()} doneLabel="Deleted">Hold to delete</HoldConfirm>
```

## Plain HTML

See `example.html` in this folder. Link `tokens.css` and `hold-confirm.css`, then import `hold-confirm.js`.

## Options

Every option is listed, with its default, at the top of `hold-confirm.js` and in `hold-confirm.d.ts`. The library site has sliders for each one and writes the code for you.

Colours, corners, height and speed come from `tokens.css`.
