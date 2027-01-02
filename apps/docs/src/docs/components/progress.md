---
title: Progress
description: >
  Use our custom progress component for displaying simple or complex progress bars, featuring
  support for horizontally stacked bars, animated backgrounds, and text labels.
---

## Basic Usage

<<< DEMO ./demo/ProgressBasic.vue

## Value

Set the maximum value with the `max` prop (default is `100`), and the current value via the `value` prop (default `0`).

When creating multiple bars in a single process, place the value prop on the individual `BProgressBar` sub-components (see the [Multiple Bars](#multiple-bars) section below for more details)

## Labels

Add labels to your progress bars by either enabling `show-progress` (percentage of max) or `show-value` for the current absolute value. You may also set the precision (number of digits after the decimal) via the `precision` prop (default is `0` digits after the decimal).

<<< DEMO ./demo/ProgressLabels.vue

### Custom progress label

Need more control over the label? Provide your own label by using the default slot within a `BProgressBar` sub-component, or by using the `label` property on `BProgressBar`:

<<< DEMO ./demo/ProgressCustomLabels.vue

## Width

`<BProgress>` will always expand to the maximum with of its parent container. To change the width,
place `<BProgress>` in a standard Bootstrap column or apply one of the standard Bootstrap width
classes.

<<< DEMO ./demo/ProgressWidth.vue

## Height

The height of the progress bar can be controlled with the height prop. The height value should be a standard CSS dimension (px, rem, em, etc.). The default height is 1rem.

<<< DEMO ./demo/ProgressHeight.vue

## Backgrounds

Use the `theme` prop to change the color of individual progress bars (it renders Bootstrap v6's `.theme-<theme>` class, which the progress styles read; this replaces v5 `bg-<variant>`). The default theme is `primary`. Use `bg` and `fg` for finer control, for example `bg="subtle-primary"`; see [Color Themes](/docs/reference/color-variants) and [registering custom themes](/docs/components/button#custom-themes).

<<< DEMO ./demo/ProgressBackgrounds.vue

## Striped Background

Set `striped` to apply a stripe via CSS gradient over the progress bar's background color.

<<< DEMO ./demo/ProgressStriped.vue

## Animated Background

The striped gradient can also be animated by setting the `animated` prop.

<<< DEMO ./demo/ProgressAnimated.vue

::: info NOTE
If `animated` is true, `striped` will automatically be enabled.
:::

## Multiple bars

Place several `BProgressBar` sub-components in the default slot of `BProgress` to build a
horizontally stacked set of bars. `BProgress` then renders Bootstrap v6's `.progress-stacked`
wrapper, and each `BProgressBar` renders its own `.progress` element with `role="progressbar"` and
`aria-valuenow` / `aria-valuemin` / `aria-valuemax`, wrapping its `.progress-bar`, so every segment is
announced on its own. Give each bar its own `aria-label`, as in this example.

<<< DEMO ./demo/ProgressMultipleBars.vue

::: warning
An `aria-label` on a `BProgress` with several bars is not rendered: the wrapper is not a progressbar.
Each bar needs its own label.

```vue-html
<!-- Wrong: the label is dropped, and neither bar has a name -->
<BProgress aria-label="Storage">
  <BProgressBar :value="15" />
  <BProgressBar :value="30" />
</BProgress>

<!-- Right -->
<BProgress>
  <BProgressBar :value="15" aria-label="Storage: photos" />
  <BProgressBar :value="30" aria-label="Storage: videos" />
</BProgress>
```

:::

::: info NOTE

- Set `height` on the `BProgress`; the bars fill it.
- A `BProgressBar` does not inherit `value` from `BProgress`; `max` comes from `BProgress` unless the
  bar sets its own.
- In a stacked `BProgress`, attributes on a `BProgressBar` (including `class`) go to its `.progress`
  element, not the inner `.progress-bar`. Use the `color`, `striped` and `animated` props for the bar
  itself.

:::

## Accessibility

A single `BProgress` is the progressbar: name it with `aria-label` (the `ariaLabel` prop) or
`aria-labelledby`. With several bars, the `.progress-stacked` wrapper has no role, and each
`BProgressBar` is a progressbar to name with its own `aria-label`; one on the `BProgress` is dropped.
