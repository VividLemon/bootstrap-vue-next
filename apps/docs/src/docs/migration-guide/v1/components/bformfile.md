---
id: bformfile
title: 'v1: BFormFile Migration'
description: 'Migration notes for BFormFile from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BFormFile
match:
  - BFormFile
  - useFileDialog
  - useDropZone
  - $path
  - drop-placeholder
  - <BFormFile>
  - '@input'
  - '@change'
  - '@update:model-value'
  - filesTraversed
tags:
  - migration
  - components
  - bformfile
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - native-events
confidence: high
---

# v1: BFormFile Migration

## Summary

Migration notes for BFormFile from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BFormFile

## Breaking Change

BootstrapVueNext has completely rewritten `BFormFile` using [VueUse](https://vueuse.org/) composables (`useFileDialog` and `useDropZone`), resulting in a more modern, maintainable implementation.

The `capture` prop no longer accepts a boolean value. Modern browser specifications require `capture` to be either `'user'` (for front-facing camera) or `'environment'` (for rear-facing camera).

### Directory Mode

The `noTraverse` prop has been **removed**. BootstrapVueNext directory mode always returns files as a flat array, which matches the behavior of the browser's native file input with the `webkitdirectory` attribute.

When using `directory` mode, each `File` object includes the standard `webkitRelativePath` property containing the relative path from the selected directory root. This is a native browser property that's automatically available when using directory selection. This has replaced the deprecated `$path` property.

**Example:**

<<< FRAGMENT ../snippets/FormFileDirectoryPathExample.ts

The `webkitRelativePath` property allows you to reconstruct directory structure or group files by folder as needed.

**BootstrapVue code:**

<<< FRAGMENT ../snippets/FormFileDirectoryBSV.vue#template{vue-html}

**BootstrapVueNext equivalent:**

<<< FRAGMENT ../snippets/FormFileDirectoryMigration.vue{vue}

### Drop Placeholder Slot

The `drop-placeholder` slot no longer receives the `allowed` scope property. VueUse's `useDropZone` handles file type validation internally, and we don't have access to its validation state. The slot now simply displays the drop placeholder text.

The `noDropPlaceholder` prop has been removed as it was only used when `allowed` was `false`, which never occurred.

### Input events

The selected file is no longer passed to `@input`, and `@change` receives an `Event`. See [Native events](/docs/migration-guide/v1/patterns/native-events#form-events) for the replacement.

### File Name Slot

The scope of the `file-name` slot no longer has `filesTraversed`. It has `files` and `names`.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [native-events](/docs/migration-guide/v1/patterns/native-events)
