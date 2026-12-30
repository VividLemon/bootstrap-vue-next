---
id: bcarousel
title: BCarousel Migration
description: 'Migration notes for BCarousel from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BCarousel
  - BCarouselSlide
match:
  - BCarousel
  - sliding-start
  - sliding-end
  - label-indicators
  - indicators-button-label
  - caption-html
  - text-html
  - BCarouselSlide
  - <BCarousel>
tags:
  - migration
  - components
  - bcarousel
safeRewrite: true
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: false
related:
  - v-html-props
confidence: high
---

# BCarousel Migration

## Summary

Migration notes for BCarousel from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BCarousel
- BCarouselSlide

## Breaking Change

The `sliding-start` and `sliding-end` events have been renamed to `slide` and `slid`.
The `label-indicators` prop has been renamed to `indicators-button-label`.

`v-model` holds the active slide's key: the `BCarouselSlide` `value` prop (new, `string | number`),
else the slide's index. Slides without `value` behave as before (`v-model="2"` is the third slide).
Give the slides a `value` when the model must stay with a slide that moves, for example
`<BCarouselSlide v-for="item in items" :key="item.id" :value="item.id">`.

- With no `v-model` value, or a key that no slide has, the carousel shows the first slide and the
  model emits that slide's key.
- The exposed `to()` takes a slide key: `to(2)` still goes to the third slide of slides without
  `value`; with values, pass the value (`to('intro')`).
- The `slide` / `slid` payload is a `BvCarouselEvent` with `newValue` (the key of the target slide),
  `prevValue` (the key of the slide it leaves, `null` when no slide was active), `direction` and
  `relatedTarget`. BootstrapVue's `sliding-start` / `sliding-end` received the slide index: use
  `event.newValue`.
- `cycle()` replaces `start()` and turns autoplay on, also without `autoplay`. `pause()` lasts until
  `cycle()`: autoplay does not resume when the pointer leaves the carousel.
- With `ends="stop"` (was `no-wrap`), autoplay turns off after the last slide. `cycle()` or the
  play/pause button then starts again from the first slide.
- The indicators and the `controls` slot's `to(index)` / `index` stay positional.

See the [v-html](/docs/migration-data/patterns/v-html-props) section for information on deprecation of the `caption-html` and `text-html` props
on `BCarouselSlide`.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [v-html-props](/docs/migration-data/patterns/v-html-props)
