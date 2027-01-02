---
id: v100-bpagination
title: 'v100: BPagination'
description: 'What changes for `BPagination`.'
category: components
components:
  - 'BPagination'
match:
  - 'BPagination'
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

# v100: BPagination

## Summary

What changes for `BPagination`.

## Changes

| Change                                                      | v1                                                                                                                                | v100                                                                                                                             | Migration                                                                                  |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `firstText` / `firstClass` / `firstNumber` → `first` object | `first-text="«"` `first-class="x"` `first-number`                                                                                 | `:first="{text: '«', attrs: {class: 'x'}, number: true}"`                                                                        | Rewrite; `attrs` merged onto the `.page-item`                                              |
| `lastText` / `lastClass` / `lastNumber` → `last` object     | `last-text` `last-class` `last-number`                                                                                            | `:last="{text, attrs, number}"`                                                                                                  | Rewrite                                                                                    |
| `prevText` / `prevClass` → `prev` object                    | `prev-text` `prev-class`                                                                                                          | `:prev="{text, attrs}"`                                                                                                          | Rewrite                                                                                    |
| `nextText` / `nextClass` → `next` object                    | `next-text` `next-class`                                                                                                          | `:next="{text, attrs}"`                                                                                                          | Rewrite                                                                                    |
| `ellipsisText` / `ellipsisClass` → `ellipsis` object        | `ellipsis-text` `ellipsis-class`                                                                                                  | `:ellipsis="{text, attrs}"`                                                                                                      | Rewrite                                                                                    |
| `pageClass` → `pageAttrs`                                   | `page-class="x"`                                                                                                                  | `:page-attrs="{class: 'x'}"`                                                                                                     | Rewrite                                                                                    |
| `label*` props → `labels` object                            | `label-first-page` `label-prev-page` `label-next-page` `label-last-page` `label-page`                                             | `:labels="{firstPage, prevPage, nextPage, lastPage, page}"`                                                                      | Rewrite                                                                                    |
| Slot `first-text` → `first`                                 | `#first-text`                                                                                                                     | `#first`                                                                                                                         | Rename                                                                                     |
| Slot `prev-text` → `prev`                                   | `#prev-text`                                                                                                                      | `#prev`                                                                                                                          | Rename                                                                                     |
| Slot `next-text` → `next`                                   | `#next-text`                                                                                                                      | `#next`                                                                                                                          | Rename                                                                                     |
| Slot `last-text` → `last`                                   | `#last-text`                                                                                                                      | `#last`                                                                                                                          | Rename                                                                                     |
| Slot `ellipsis-text` → `ellipsis`                           | `#ellipsis-text`                                                                                                                  | `#ellipsis`                                                                                                                      | Rename                                                                                     |
| `pills` styling                                             | `.b-pagination-pills .page-link {border-radius: 50rem !important; margin-left: .25rem !important}`                                | `.pagination.b-pagination-pills` sets `--bs-pagination-border-radius: 50rem`; `margin-inline-start: .25rem` without `!important` | Behavior; verify custom overrides / RTL                                                    |
| Bootstrap 6 markup: `<nav>` landmark around the list        | root `ul.pagination[role=menubar]` with `aria-label`                                                                              | root `nav[aria-label]` > `ul.pagination`; fallthrough attrs on the `<nav>`, new `listAttrs` for the `<ul>`                       | Behavior: move attrs meant for the `<ul>` (classes, ids) to `list-attrs`; update selectors |
| Menu roles removed                                          | `li[role=presentation]`, `button[role=menuitem][aria-posinset][aria-setsize]`, ellipsis `li[role=separator]`, `ul[aria-disabled]` | no roles; ellipsis `li.b-pagination-ellipsis`; disabled controls are `span[aria-disabled]`                                       | Behavior: update tests that query roles                                                    |
| Current page                                                | `li.active` only                                                                                                                  | also `aria-current="page"` on its `.page-link`                                                                                   | Behavior                                                                                   |
| Keyboard                                                    | roving tabindex: one tab stop, ←/→/↑/↓ (Shift: first/last) move focus                                                             | every enabled button is a tab stop; no arrow-key handling                                                                        | Behavior                                                                                   |
