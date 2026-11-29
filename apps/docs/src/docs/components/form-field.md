---
title: Form Field
description: '`BFormField` pairs one form control with its label, description and validation feedback, and `BFormGroup` gathers several fields or controls under one label. They render Bootstrap v6 Field markup.'
---

<<< DEMO ./demo/FormFieldOverview.vue

## How it works

`BFormField` renders Bootstrap v6's [Field](https://getbootstrap.com/docs/6.0/forms/field/): a
`div.form-field` holding, in order, a `label.form-label`, your control, the invalid and valid
feedback, and a `.form-text` description. `.form-field` is a grid with a consistent gap; when its
direct child is a check, radio or switch, Bootstrap's CSS lays the control and its label out in two
columns.

The field only connects these parts. It does not pass `state` or `disabled` to the control: set
those on the control itself.

## Linking the control

The default slot passes `props` for the control: its `id` (which the label's `for` points to) and
`aria-describedby` (the description and the feedback that applies). Bind them with `v-bind="props"`
on the control. The field generates the id; set `label-for` to choose it yourself.

<<< DEMO ./demo/FormFieldControl.vue#template{vue-html}

`props` belongs on the one control the field labels. For several controls, use
[`BFormGroup`](#form-group). The slot also passes `labelId`, the label's id, for a custom control
that is labelled with `aria-labelledby` instead of `for`.

## Label

Set the label text with the `label` prop. `label-visually-hidden` hides it visually while keeping it
for screen readers, and `label-attrs` adds attributes to it (its `class` merges with `form-label`).

For richer content, the `label` slot replaces the label. It passes `props` (the label's `id`, `for`
the control, its classes and `label-attrs`): bind them on your `<label>` and it stays linked to the
control.

<<< DEMO ./demo/FormFieldLabelSlot.vue#template{vue-html}

## Description

Set help text with the `description` prop or the `description` slot. It renders a `.form-text`
after the control and is part of the control's `aria-describedby`.

## Validation feedback

Set `invalid-feedback` / `valid-feedback` (or their slots) for the feedback text. Bootstrap shows
the feedback from the control's own state: a control with `state` `false` (`.is-invalid`), or one
that fails native validation inside a [`BForm`](/docs/components/form) with `validate`. The field's
`state` prop shows the matching feedback as well, and adds it to the control's `aria-describedby`,
so a valid control is never described by its error text.

<<< DEMO ./demo/FormFieldValidation.vue#template{vue-html}

Set `tooltip` to render the feedback as a static tooltip, and `feedback-aria-live` to change its
`aria-live` politeness (`'assertive'` by default).

## Form group

`BFormGroup` gathers several fields under one label, Bootstrap v6's
[grouped field](https://getbootstrap.com/docs/6.0/forms/field/#grouped). It renders a
`fieldset.form-group` with a `legend.form-label`, the fields, and an optional `.form-text`
description (set as the fieldset's `aria-describedby`). The `fieldset` and `legend` name the group
for screen readers.

<<< DEMO ./demo/FormGroupGrouped.vue#template{vue-html}

`BFormCheckbox` and `BFormRadio` render their own `.form-field` (the input and its label), so in a
group of checks or radios they go in directly, without a `BFormField` around each:

<<< DEMO ./demo/FormGroupChecks.vue#template{vue-html}

### Disabling a group

Set `disabled` to disable the fieldset and every form control inside it, nested groups included.

<<< DEMO ./demo/FormGroupDisabled.vue#template{vue-html}

### Several inputs under one label

Use a group as well when one label covers several inputs, and give each input its own accessible
name:

<<< DEMO ./demo/FormGroupMultipleInputs.vue#template{vue-html}

## Layout

Bootstrap v6 has no horizontal field. For a label beside its control, lay the field out with the
[grid](/docs/components/grid-system) or flex utilities yourself. For floating labels, use
[`BFormFloatingLabel`](/docs/components/form#floating-labels).
