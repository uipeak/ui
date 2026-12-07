# OTP Code Input

The boxes for a one-time code, for sign-in and checkout. A liquid ring slides to the next box as you type, each number drops into place, a wrong code shakes and a right one fills in. It is one real `<input>` underneath, so codes from a text message fill in by themselves, pasting works, and it submits with a form before any script runs.

## Add it

```bash
npx github:uipeak/ui add otp
```

## React

```tsx
import { useRef } from "react";
import { OtpInput, type OtpHandle } from "@/components/ux/otp/OtpInput";

const code = useRef<OtpHandle>(null);

<OtpInput
  ref={code}
  label="Enter the code we sent to your phone"
  onComplete={async (value) => ((await verify(value)) ? code.current?.success() : code.current?.error())}
/>
```

## Plain HTML

See `example.html`. Put one `<input maxlength="6">` inside `<div class="ui-otp">` and call `otpInput()` on it.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-variant` | `bordered` (React) | `filled`: white boxes that float. `bordered`: boxes drawn with a 1px line. |
| `data-size` | `md` | `sm`, `md` or `lg`. |
| `maxlength` | `6` | On the input: how many boxes. |
| `chars` | `digits` | `letters` allows letters and digits, shown in capitals. |
| `group` | `0` | Put a small gap after this many boxes, as in 123 456. |
| `stretch` | `1` | How much the ring stretches as it moves, from 0 to 1.5. |
| `onChange` | none | Called with the code after every change. |
| `onComplete` | none | Called once every box is filled. |

The control it returns has `success()`, `error()`, `clear()`, `set(code)`, `reset()` and `focus()`.

Keyboard: type, Backspace, and paste. People who ask for reduced motion get no stretch, drop or shake.
