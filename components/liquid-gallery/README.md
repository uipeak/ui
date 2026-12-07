# Liquid Gallery

Pictures that pour into each other. Drag, and a thick edge of liquid glass sweeps across, bending both pictures and catching the light. Let go and it carries on with your speed, then settles like a weight on a spring. A drop of glass follows the pointer. Without the script it is a plain row of pictures you can swipe through.

## Add it

```bash
npx github:uipeak/ui add liquid-gallery
```

## React

```tsx
import { LiquidGallery } from "@/components/ux/liquid-gallery/LiquidGallery";

<LiquidGallery
  pictures={[
    { src: "/photo-1.jpg", title: "Highland Escape", text: "Scottish Highlands, Scotland" },
    { src: "/photo-2.jpg", title: "Alpine Morning", text: "Dolomites, Italy" },
  ]}
/>
```

## Plain HTML

See `example.html`. Put `<figure class="ui-lg__slide">` blocks inside `<div class="ui-lg"><div class="ui-lg__track">` and call `liquidGallery()` on it.

## Options

| Name | Default | What it does |
|---|---|---|
| `--ui-lg-ratio` | `1 / 1` | Shape of the frame, such as `4 / 5` or `16 / 10`. |
| `--ui-lg-r` | `28px` | Corner radius. |
| `liquid` | `1` | How thick and lively the glass edge is, from 0 to 2. |
| `split` | `1` | How much fast movement splits the colours, from 0 to 2. |
| `bounce` | `0.35` | How much it overshoots when it settles, from 0 to 1. |
| `lens` | `true` | A drop of glass follows the pointer. |
| `lensSize` | `150` | Its size, in pixels. |
| `autoplay` | `0` | Seconds between pictures; 0 for off. It waits while you point at it. |
| `onChange` | none | Called with the new picture's position. |

Arrows, dots, the arrow keys and swiping all work, and it loops. Pictures from another website need that website to allow sharing (CORS); otherwise the gallery stays a plain swipeable row. People who ask for reduced motion get a cut between pictures. Drawn with WebGL 2, no dependencies.
