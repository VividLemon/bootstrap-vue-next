---
id: v100-bformfile
title: 'v100: BFormFile'
description: 'What changes for `BFormFile`.'
category: components
components:
  - 'BFormFile'
match:
  - 'BFormFile'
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

# v100: BFormFile

## Summary

What changes for `BFormFile`.

## Changes

| Change                                                                                              | v1                                                                                          | v100                                                                                     | Migration                                                                                                                          |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `labelClass` replaced by `labelAttrs`                                                               | `labelClass?: ClassValue`                                                                   | `labelAttrs?: Readonly<AttrsValue>`                                                      | Rewrite: `label-class="x"` → `:label-attrs="{class: 'x'}"`                                                                         |
| Custom control also gets `.form-control` (v6 control tokens, sizes, focus ring, validation borders) | `<div class="b-form-file-control">`                                                         | `<div class="b-form-file-control form-control">`                                         | Behavior: custom styling of `.b-form-file-control` may now compete with `.form-control`; sizes/focus ring/borders follow v6 tokens |
| V5 validation icons removed from the custom control                                                 | `.is-invalid` / `.is-valid` showed background-image icons                                   | border colors only, no icons                                                             | Behavior                                                                                                                           |
| Placeholder / file-name text class                                                                  | `.text-muted`                                                                               | `.fg-secondary`                                                                          | Behavior                                                                                                                           |
| Empty passed slot keeps its wrapper                                                                 | an empty `label` / `placeholder` slot hid the label / placeholder                           | rendered when the slot is passed                                                         | Behavior                                                                                                                           |
| `drop-placeholder` slot fills the overlay text                                                      | the slot replaced `.b-form-file-drag-text`                                                  | the slot is inside `.b-form-file-drag-text`, so it gets its color and `font-weight: 500` | Behavior: remove your own `.b-form-file-drag-text` element, and override the color or weight if you want another look              |
| Text style of the `show-file-names` list                                                            | `.small.text-muted` on the text inside `.b-form-file-display`; lost with a `file-name` slot | `.small.fg-secondary` on `.b-form-file-display`, so a `file-name` slot has it too        | Behavior: update CSS / test selectors; reset the style in the slot if you want another look                                        |
