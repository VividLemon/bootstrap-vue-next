---
title: Chip
description: 'Compact chips for tags, filters and selected values, built on the Bootstrap v6 Chip component.'
---

<<< DEMO ./demo/ChipOverview.vue#template{vue-html}

## Overview

`BChip` renders Bootstrap v6's standalone `.chip`. Use `active` for the selected style, `color` to
change the theme, the `icon` and `img` slots for a leading icon or image (bind the `img` slot's
`props` on your image: `<template #img="{ props }"><img v-bind="props" src="..." alt="" /></template>`),
and `dismissible` for a dismiss button that emits `remove` with the `value` (`undefined` without one).

For a field that collects values as chips, use [`BCombobox`](/docs/components/combobox) with
`multiple` (and `allow-custom` for free entry); it renders its chips with `BChip`.

`BChip` replaces `BFormTag`.
