---
id: v100-baccordion
title: 'v100: BAccordion'
description: 'The accordion is rebuilt on native `<details>` elements, and the `BAccordion` `v-model` is the one way to open an item.'
category: components
components:
  - 'BAccordion'
  - 'BAccordionItem'
match:
  - 'BAccordion'
  - 'BAccordionItem'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related: []
confidence: high
---

# v100: BAccordion

## Summary

The accordion is rebuilt on native `<details>` elements, and the `BAccordion` `v-model` is the one way to open an item.

## Example

```vue-html
<!-- v1 -->
<BAccordion>
  <BAccordionItem title="First" visible>…</BAccordionItem>
</BAccordion>

<!-- v100, with `const open = ref('first')` -->
<BAccordion v-model="open">
  <BAccordionItem title="First" value="first">…</BAccordionItem>
</BAccordion>
```

## Changes

| Change                                                   | v1                                                                                                                       | v100                                                                                                                                                                     | Migration                                                                                                                                                    |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Item markup: native `<details>`                          | `div.accordion-item` > `h2.accordion-header` > `button.accordion-button(.collapsed)` + `div.accordion-collapse.collapse` | `details.accordion-item` > `summary.accordion-header` + `div.accordion-body`                                                                                             | Behavior: update CSS / test selectors                                                                                                                        |
| Header ARIA attributes                                   | `aria-expanded` / `aria-controls` / `aria-labelledby`                                                                    | none (native `<details>` semantics)                                                                                                                                      | Behavior                                                                                                                                                     |
| `BAccordion` `v-model:index` removed                     | `v-model:index`                                                                                                          | — (removed)                                                                                                                                                              | Removed: use `v-model` of item ids                                                                                                                           |
| `BAccordion` `v-model` type follows `free`               | `string \| readonly string[]`                                                                                            | `free` → `readonly string[]`; no `free` → `string`; `:free` bound to a boolean → either. Without `free`, an array opens only its first id and is emitted back as that id | Manual: check the model type                                                                                                                                 |
| `BAccordion` `initialAnimation`, `unmountLazy` removed   | `initial-animation`, `unmount-lazy`                                                                                      | — (removed)                                                                                                                                                              | Removed                                                                                                                                                      |
| `BAccordionItem` `show`, `visible` removed               | `visible` / `show`                                                                                                       | in a `BAccordion`: its `v-model` with the key of the item (an array of keys with `free`); a standalone item: the `open` prop                                             | Rewrite: `<BAccordionItem visible>` → `<BAccordion v-model="open">` (`open = ref('a')`) + `<BAccordionItem value="a">`; standalone → `<BAccordionItem open>` |
| `BAccordionItem` header part attrs                       | `buttonAttrs`, `buttonClass`, `headerClass`                                                                              | `headerAttrs` (on the `<summary>`)                                                                                                                                       | Rewrite                                                                                                                                                      |
| `BAccordionItem` body part attrs                         | `bodyClass`                                                                                                              | `bodyAttrs`                                                                                                                                                              | Rewrite                                                                                                                                                      |
| `BAccordionItem` props removed                           | `collapseClass`, `wrapperAttrs`, `headerTag`, `horizontal`, `isNav`, `tag`, `unmountLazy`                                | — (removed; plain attrs fall through to `<details>`)                                                                                                                     | Removed                                                                                                                                                      |
| Item show/hide events removed                            | `show`, `shown`, `hide`, `hidden`, `show-prevented`, `hide-prevented`, `toggle-prevented`                                | — (removed)                                                                                                                                                              | Manual: watch the `BAccordion` `v-model`, or use the native `toggle` event (`event.newState`)                                                                |
| `toggle` event                                           | show/hide `toggle` event                                                                                                 | native `ToggleEvent`, not cancelable                                                                                                                                     | Manual                                                                                                                                                       |
| Toggling items from outside                              | `v-b-toggle` / `useToggle(id)` on items                                                                                  | no longer works                                                                                                                                                          | Manual: use the `BAccordion` `v-model`                                                                                                                       |
| Open/close animation                                     | `BCollapse` height transition                                                                                            | `::details-content` + `interpolate-size` (no animation where unsupported)                                                                                                | Behavior                                                                                                                                                     |
| `BAccordion` `v-model` holds item keys                   | item ids (`string \| string[]`)                                                                                          | the item `value` (new `BAccordionItem` prop, `SelectionKey` = `string \| number`), else its `id`                                                                         | Behavior: unchanged for items without `value`                                                                                                                |
| `AccordionModelValue` type widened                       | `string` / `readonly string[]`                                                                                           | `SelectionKey` / `readonly SelectionKey[]`                                                                                                                               | Manual: code that assumes `string` may need to narrow                                                                                                        |
| Open item's key changed                                  | —                                                                                                                        | the model's key no longer matches, so the item closes (the model is the only source of truth); update the `v-model` along with the key to keep it open                   | Behavior                                                                                                                                                     |
| `BAccordion` `free`: last open item closed               | the model becomes `undefined`                                                                                            | the model becomes `[]` (`undefined` as before without `free`; an initial `undefined` still works)                                                                        | Manual: `!model` → `!model?.length`                                                                                                                          |
| `BAccordionItem` `v-model` removed                       | `v-model` (boolean) on the item, synced with the parent                                                                  | in a `BAccordion`, its `v-model` is the only source of truth; a standalone item is uncontrolled (`open` prop to start open, native `toggle` event)                       | Rewrite: use the `BAccordion` `v-model`; standalone: `v-model="x"` → `:open="x" @toggle="x = $event.newState === 'open'"`                                    |
| `BAccordion` `v-model` update not accepted by the parent | the item stayed open or closed as clicked                                                                                | the item goes back to the state in the model                                                                                                                             | Behavior                                                                                                                                                     |
