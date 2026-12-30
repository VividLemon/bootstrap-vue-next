---
title: Form Adorn
description: 'Place icons and text inside a form control, around a borderless input, with the Bootstrap v6 Form adorn.'
---

<<< DEMO ./demo/FormAdornOverview.vue#template{vue-html}

## Overview

`BFormAdorn` renders Bootstrap v6's `<label class="form-control form-adorn">` wrapper. The wrapper
draws the border, background, padding and focus ring, and the control inside it becomes a
borderless "ghost" input: a `BFormInput` in `BFormAdorn` renders `.form-ghost` instead of
`.form-control`.

Content of the `start` and `end` slots is wrapped in `.form-adorn-icon` and hidden from assistive
technology (`aria-hidden="true"`). The wrapper is a `<label>`, so clicking an adornment focuses the
input.

::: warning
Don't put interactive content (buttons, links) in the `start` and `end` slots: adornments ignore
pointer events and are hidden from assistive technology. The default wrapper is also a `<label>`,
which can't hold a button. For a small button in the field, follow [With a button](#with-a-button);
for other buttons and addons, use [`BInputGroup`](/docs/components/input-group).
:::

## Position

Use the `start` slot for an adornment before the control and the `end` slot for one after it. When
there is only an end adornment, `BFormAdorn` adds `.form-adorn-end` (as Bootstrap does); both slots
can be used together.

<<< DEMO ./demo/FormAdornPosition.vue#template{vue-html}

## Text adornments

`start-text` and `end-text` render text adornments (`.form-adorn-text`), for currency symbols, units
and domain parts.

<<< DEMO ./demo/FormAdornText.vue#template{vue-html}

## With a button

Bootstrap styles a `.btn-icon` button that is a direct child of the wrapper, for example to clear the
field. Three things differ from an adornment:

- Set `tag="div"`, and give the input its own `<label for>`: a `<label>` can't hold a button.
- Put the button in the default slot, after the input, not in the `end` slot.
- Give the button an `aria-label`, and move the focus back to the input if the button disappears.

<<< DEMO ./demo/FormAdornButton.vue

With `tag="div"`, a click on a `start` adornment no longer focuses the input.

## With a label

Adornments are hidden from assistive technology, so give the input its own label. Inside a
[`BFormField`](/docs/components/form-field), bind the slot's `props` on the input to link it to the
label.

<<< DEMO ./demo/FormAdornLabel.vue#template{vue-html}

## Sizing

Set `size` to `sm` or `lg` on `BFormAdorn` (not on the input) to size the control.

<<< DEMO ./demo/FormAdornSize.vue#template{vue-html}

## Validation

Set `state` on the inner control. Bootstrap styles the wrapper through
`.form-adorn:has(.form-ghost.is-invalid)`, and inside a `BForm` with `validate` through native
`:user-invalid`.

<<< DEMO ./demo/FormAdornState.vue#template{vue-html}
