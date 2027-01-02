---
id: bcarousel
title: 'v1: BCarousel Migration'
description: 'Migration notes for BCarousel from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BCarousel
  - BCarouselSlide
match:
  - BCarousel
  - sliding-start
  - sliding-end
  - label-goto-slide
  - label-next
  - label-prev
  - indicators-button-label
  - caption-html
  - text-html
  - BCarouselSlide
  - <BCarousel>
  - setSlide
tags:
  - migration
  - components
  - bcarousel
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
related:
  - v-html-props
confidence: high
---

# v1: BCarousel Migration

## Summary

Migration notes for BCarousel from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BCarousel
- BCarouselSlide

## Breaking Change

The `sliding-start` and `sliding-end` events have been renamed to `slide` and `slid`.

The label props have been renamed:

| BootstrapVue       | BootstrapVueNext          | Default in BootstrapVue | Default in BootstrapVueNext |
| ------------------ | ------------------------- | ----------------------- | --------------------------- |
| `label-goto-slide` | `indicators-button-label` | `Goto slide`            | `Slide`                     |
| `label-next`       | `controls-next-text`      | `Next slide`            | `Next`                      |
| `label-prev`       | `controls-prev-text`      | `Previous slide`        | `Previous`                  |

`label-indicators` is unchanged.

See the [v-html](/docs/migration-guide/v1/patterns/v-html-props) section for information on deprecation of the `caption-html` and `text-html` props
on `BCarouselSlide`.

### Exposed methods

If you call methods through a template ref, `setSlide(index)` is now `slideTo(index)` and `start()` is now `resume()`.
`pause()`, `next()` and `prev()` are unchanged.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [v-html-props](/docs/migration-guide/v1/patterns/v-html-props)
