---
title: Form OTP
description: 'A single-input OTP field with decorative slots for entering OTP codes, PINs, and verification codes, following the Bootstrap 6 OTP input.'
---

## Overview

`BFormOtp` implements the [Bootstrap 6 OTP input](https://getbootstrap.com/docs/6.0/forms/otp-input/). It renders a **single real `<input>`** with decorative slots on top, so the browser's native selection, autofill (`autocomplete="one-time-code"`), paste, and form submission all work on one field.

<<< DEMO ./demo/FormOtpOverview.vue

`class` and `style` are applied to the `.otp` wrapper. Every other attribute goes to the input, so for
example `autocomplete` can be overridden; use `wrapper-attrs` for other attributes on the wrapper.

### `v-model` Support

The `v-model` binds to a single `string` containing the whole code. Separators are visual only and are never part of the value. As with any `v-model` control, a native form `reset` keeps the current value (Vue mirrors the bound value into the `value` attribute that a reset restores); set the model to `''` or call `clear()` instead (see [Resetting a form](/docs/components/form#resetting-a-form)).

## With a form label

Give the field a visible label and connect any help text through `aria-describedby`. `BFormField` passes both `id` and `aria-describedby` through its slot props. The default `pattern` (`[0-9]*` for `numeric`) accepts a short code, so set a `pattern` with the exact length (or a `minlength`) together with `required` when the browser should block submitting an incomplete code.

<<< DEMO ./demo/FormOtpLabel.vue#template{vue-html}

The input gets `inputmode`, `pattern` and `spellcheck="false"` from `type` unless you set those attributes yourself. `minlength` raises the minimum of the default pattern (`minlength="4"` gives `[0-9]{4,}`), because Chromium checks the pattern after a formatted paste even when it skips `minlength`.

## Input length

By default, `BFormOtp` renders 6 slots. Use the `length` prop to customize the number of slots. Invalid values fall back to 6.

<<< DEMO ./demo/FormOtpLength.vue#template{vue-html}

## Input types

Use `type` to control the accepted characters, the mobile keyboard (`inputmode`), and the validation `pattern`. Disallowed characters are stripped from typed and pasted input.

- `numeric` (default): digits only
- `alphanumeric`: letters and digits
- `alpha`: letters only

<<< DEMO ./demo/FormOtpType.vue#template{vue-html}

## Groups and separators

Use `groups` to split slots into groups, and `separator` to change the text rendered between them (default `·`). The last group size repeats until `length` is filled. Use `connected` to merge the slot borders.

<<< DEMO ./demo/FormOtpGroups.vue#template{vue-html}

A `placeholder` (for example `placeholder="000000"`) draws one character in each empty slot while the field is empty.

Password managers can draw a badge inside the end of the input. Set `badge-space` to add `.otp-badge-space`, which leaves room for it so it doesn't cover the last slot.

## Paste transformer

Pasted text is sanitized for `type` (separators, spaces and other disallowed characters are dropped) before it is limited to `length`. Use `paste-transformer` to rewrite the clipboard text first, for example to uppercase it or fix characters that are easy to confuse. It runs on paste only, not on typing or autofill.

<<< DEMO ./demo/FormOtpPasteTransformer.vue

## Masked input

Use the `mask` prop to render `•` in filled slots. This is visual only; the input value is unchanged.

<<< DEMO ./demo/FormOtpMask.vue

## Sizing

Use the `size` prop with `sm` or `lg`. The default size has no modifier.

<<< DEMO ./demo/FormOtpSize.vue#template{vue-html}

## Validation states

Use the `state` prop to apply `is-valid` or `is-invalid`. Set to `null` or omit for no validation state.

<<< DEMO ./demo/FormOtpState.vue#template{vue-html}

## Disabled and readonly states

Set the `disabled` prop to prevent user interaction, or the `readonly` prop to prevent changes while keeping the input focusable.

<<< DEMO ./demo/FormOtpDisabled.vue#template{vue-html}

## Complete event

The `complete` event is emitted with the code string when the value reaches `length`. It fires once per full code, and again for the same code once the value has been shortened or cleared.

<<< DEMO ./demo/FormOtpComplete.vue

::: warning Keep codes out of logs
Treat a one-time code like a password: it grants access until it expires. Don't log it (including `console.log` in a `complete` handler), don't send it to analytics or error trackers, and don't keep it in storage after it has been verified.
:::

## Accessibility

The slots are `aria-hidden`; assistive technology interacts with the single input. Provide an accessible name with the `aria-label` prop or a `<label for>` that targets the component `id`.

### Keyboard Interactions

Editing is left to the browser, so undo and redo (<kbd>Ctrl</kbd> + <kbd>Z</kbd> / <kbd>Ctrl</kbd> + <kbd>Y</kbd>) work, including for a paste:

- Typing a character replaces the character in the active slot and advances
- <kbd>Backspace</kbd> removes the character in the active slot (or the previous one when the slot is empty); <kbd>Delete</kbd> removes the selected character. Later characters move back one slot. Nothing happens, and no event fires, when there is nothing to remove
- <kbd>ArrowLeft</kbd> / <kbd>ArrowRight</kbd> / <kbd>Home</kbd> / <kbd>End</kbd> move the caret. In a right-to-left layout the arrow keys follow the slots on screen
- <kbd>Ctrl</kbd> + <kbd>V</kbd> pastes; the clipboard goes through `paste-transformer`, is sanitized, then limited to `length`
- Input method (IME) composition updates the value once the composition ends

`readonly` keeps the caret and selection but blocks typing and paste; `disabled` (also through a disabled `fieldset` or `BFormGroup`) blocks all interaction. On touch screens a tap focuses the input natively, so the on-screen keyboard opens, and then moves the caret to the tapped slot.

## Exposed methods

`focus()` (focuses and selects the first empty slot), `blur()`, `clear()` (clears the value and focuses), and `element` (the underlying input).
