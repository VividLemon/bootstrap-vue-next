---
title: Combobox
description: 'A field that filters a list of options as you type, with single or multiple selection (as chips), free entry, and a button variant, built on the Bootstrap v6 Combobox.'
migrationGuide: 'v100-bautocomplete'
---

<<< DEMO ./demo/ComboboxOverview.vue

## Overview

`BCombobox` renders Bootstrap v6's Combobox: an editable input that filters a listbox of options
as you type. It positions its `.menu` with [`BMenu`](/docs/components/menu).

- The input keeps focus while <kbd>↑</kbd> / <kbd>↓</kbd> highlight options, and <kbd>Enter</kbd>
  selects the highlighted one. Typing alone does not select anything.
- Editing the text of a selected value clears the value until an option is selected again.
- `v-model` is the selected value, or `null` when nothing is selected. Its type comes from
  `options`.
- Give the input an accessible name: put the combobox in a [`BFormField`](/docs/components/form-field)
  and bind its slot `props` (the label's `for` and the description), or pass `aria-label`.
  Fallthrough attributes go to the input.

`BCombobox` replaces `BAutocomplete` and `BFormChips`: Bootstrap 6.0.0-alpha.2 merged its chip
input into the Combobox, and `multiple` shows the values as chips (see
[Migrating from `BFormChips`](#migrating-from-bformchips)).

## Options

`options` takes strings, numbers, or objects with `value`, `text`, `disabled` and `description`
keys. Use `fields` to read other keys (`{ value: 'id', text: 'name' }`). `{ label, options }`
objects are groups.

### Descriptions and custom content

An option's `description` is shown under its text (`.menu-item-content` and
`.menu-item-description`). The `option` slot replaces an option's content, for example to add a
`.menu-item-icon`. Selected options get `.selected`, which shows the `.menu-item-check` icon.

<<< DEMO ./demo/ComboboxContent.vue

### Groups

Each group starts with a `.menu-header`.

<<< DEMO ./demo/ComboboxGroups.vue{vue-html}

## Multiple selections as chips

With `multiple`, the `v-model` is an array and the values are chips in a `.combobox-control`,
next to a `.form-ghost` input. Selecting an option keeps the menu open; selecting it again removes
the value. A chip's dismiss button is named `"{dismiss-label} {text}"`. `max-items` limits the
count.

<<< DEMO ./demo/ComboboxMultiple.vue

## Free entry

`allow-custom` accepts values that match no option: <kbd>Enter</kbd> adds the typed text. Text
that matches an option's value or text selects that option instead. The menu is optional, so
`options` may be empty.

- Commas stay part of a value. Set `separator` to split typed and pasted text into several
  values.
- `create-on-blur` also adds the text when the input loses focus (off by default).
- With `allow-custom`, the `v-model` type widens by `string`.

<<< DEMO ./demo/ComboboxFreeEntry.vue

## Migrating from `BFormChips`

`BFormChips` is removed. A chips field without a list is `<BCombobox multiple allow-custom>`:

```vue-html
<!-- Before -->
<BFormChips v-model="tags" :max-chips="5" placeholder="Add a tag" />
<!-- After: same separator and blur behavior as before -->
<BCombobox
  v-model="tags"
  multiple
  allow-custom
  separator=","
  create-on-blur
  :max-items="5"
  placeholder="Add a tag"
/>
```

| `BFormChips`                                                               | `BCombobox`                                                                                 |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `max-chips`                                                                | `max-items`                                                                                 |
| `separator` (default `','`)                                                | `separator` (default `null`: commas stay part of a value)                                   |
| `create-on-blur` (default `true`)                                          | `create-on-blur` (default `false`)                                                          |
| `allow-duplicates`                                                         | removed: a value is added once (typing it again does nothing)                               |
| `dismissible`, `chip-attrs`, `color`                                       | removed: render the chips yourself in the `chip` slot (`<BChip v-bind="props" :color="…">`) |
| `input-attrs`, `name`, `required`, `state`, `dismiss-label`, `placeholder` | unchanged                                                                                   |
| `add` / `remove` (`(value, BvEvent)`), `select`                            | unchanged                                                                                   |
| `chip` slot `{value, index, selected, remove, props}`                      | `{option, index, selected, remove, props}` (`option.value`, `option.text`)                  |
| `dismiss-icon` slot `{value, index}`                                       | `{option, index}`                                                                           |
| exposed `add`, `remove`, `clear`, `focus`, `blur`                          | unchanged (`add` needs `allow-custom` for new values)                                       |
| exposed `removeSelected`, `selection`, `element`                           | removed                                                                                     |

The chips are no longer in the tab order (<kbd>Tab</kbd> goes to the input; the arrow keys and
<kbd>Backspace</kbd> reach the chips), as in Bootstrap's Combobox.

## Keyboard

| Key                                                           | Action                                                                          |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| <kbd>↓</kbd> / <kbd>↑</kbd>                                   | Opens the menu and highlights the next / previous option (wraps around)         |
| <kbd>Enter</kbd>                                              | Selects the highlighted option, or with `allow-custom` adds the typed text      |
| <kbd>Escape</kbd>                                             | Closes the menu                                                                 |
| <kbd>Tab</kbd>                                                | Closes the menu and leaves the field without selecting                          |
| <kbd>Backspace</kbd> / <kbd>Delete</kbd> in an empty input    | Selects and focuses the last chip (`multiple`)                                  |
| <kbd>←</kbd> at the start of the input (<kbd>→</kbd> in RTL)  | Selects the last chip                                                           |
| <kbd>←</kbd> / <kbd>→</kbd> on a chip                         | Moves between chips (<kbd>Shift</kbd> selects a range); past the end, the input |
| <kbd>Home</kbd> / <kbd>Shift</kbd> + <kbd>End</kbd> on a chip | Selects the first chip / extends the selection to the last                      |
| <kbd>End</kbd> / <kbd>Escape</kbd> on a chip                  | Clears the chip selection and returns to the input                              |
| <kbd>Backspace</kbd> / <kbd>Delete</kbd> on a chip            | Removes the selected chips                                                      |
| <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>A</kbd>                 | Selects every chip (on a chip, or in an empty input)                            |

Click selects a chip, <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>-click toggles one and <kbd>Shift</kbd>-click
selects a range. IME composition takes precedence over these keys.

Chips are selected by position. When your app changes or reorders the values while chips are
selected, the selection is cleared (`select` is emitted with `[]`), so <kbd>Backspace</kbd> never
removes values the user did not select.

## Filtering

Options match when their text or description contains the query, ignoring case.
`search-normalize` also ignores diacritics. Pass a `filter` function to match differently, or
`:filter="false"` to show every option and filter them yourself: `v-model:query` has the typed
text, so you can load options from a server. Abort the previous request when the query changes
(the watcher's cleanup in the demo), so a slow response for an old query can't replace newer
results.

<<< DEMO ./demo/ComboboxAsync.vue

## Sizing and disabled

`size` adds `.form-control-sm` / `.form-control-lg`. `disabled` disables the field; a disabled
option can't be selected.

<<< DEMO ./demo/ComboboxSizing.vue{vue-html}

The menu is at most 300px high and scrolls. Change that with Bootstrap's CSS variable, for example
`:menu-attrs="{ style: '--bs-menu-max-height: 500px' }"`.

## Button combobox

`button` renders Bootstrap's button variant: a `button.form-control.combobox-toggle` that shows
the selected text in `.combobox-value` (or the `placeholder`) and opens the menu. Arrow keys move
focus onto the options, and <kbd>Enter</kbd> / <kbd>Space</kbd> select one.

- `search` adds a search input at the top of the menu (`.combobox-search`). It is cleared and
  focused when the menu opens, and <kbd>↓</kbd> moves to the first option. When nothing matches,
  `.combobox-no-results` shows `no-results-text` (or the `no-results` slot).
- With `multiple`, options toggle and the menu stays open. The toggle shows `multiple-text`
  (`"2 selected"`) once more than one value is selected.
- The `value` and `caret` slots replace the value text and the caret. Bind the `caret` slot's
  `props` on your icon: `<template #caret="{ props }"><MyIcon v-bind="props" /></template>`.

<<< DEMO ./demo/ComboboxButton.vue{vue-html}

## Opening the menu

The menu opens and closes on its own. `v-model:open` reads or controls it, like the `v-model` of
[`BMenu`](/docs/components/menu): the cancelable `show` / `hide` events are emitted, and a refused
change (prevented, or opening while `disabled`) is written back. The exposed `show()`, `hide()`
and `toggle()` methods do the same; `toggle()` first emits the cancelable `toggle` event, as a click
on the button combobox does.

An editable combobox opens while you type only if an option matches. `v-model:open` and `show()`
open the menu in any case, so check that there are options to show.

<<< DEMO ./demo/ComboboxOpen.vue

## Form submission

Set `name` to submit the value with a form. Hidden inputs are rendered before the field:

- Single selection: one input, empty while nothing is selected.
- `multiple`: one input per value with the same name (`countries=us&countries=ca`), none while
  empty. Commas in values are kept.

Values are converted with `String()`. `required` is set on the input while nothing is selected
(the button combobox gets `aria-required`). In a [`BForm` with `validate`](/docs/components/form),
an empty required input gets `aria-invalid="true"` until a value is selected; browsers don't validate
the button combobox. Set `state` for the validation style.

<<< DEMO ./demo/ComboboxForm.vue

## Accessibility

- The input has `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded` and
  `aria-controls`. The highlighted option is announced through `aria-activedescendant`, and a
  visually hidden live region announces `multiple-text` after a change.
- The button combobox's toggle has `aria-haspopup="listbox"`; focus moves onto the options.
- The menu has `role="listbox"` (`aria-multiselectable` with `multiple`); options have
  `role="option"`, `aria-selected`, and `disabled` / `aria-disabled`. Label the listbox through
  `menu-attrs` (`{ 'aria-label': 'Countries' }`).
- Group headers are `role="presentation"`.

## Differences from Bootstrap

- Options are rendered from `options`; filtered-out options are not rendered (Bootstrap hides
  them with `display: none`).
- Bootstrap's `input` option (bind an existing hidden input) has no counterpart: use `v-model`.
- Values added with `allow-custom` are listed after the options while they are selected, and
  removed from the menu when they are removed.
- The `.combobox-no-results` element of the button combobox has `role="status"`.
