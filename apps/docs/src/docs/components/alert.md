---
title: Alert
description: 'Provide contextual feedback messages for typical user actions with the handful of available and flexible alert messages.'
---

## Overview

Alerts are available for any length of text, as well as an optional dismiss button (and optional auto-dismissing).

<<< DEMO ./demo/AlertOverview.vue

### `v-model` Support

You can use the `v-model` directive to create two-way data bindings as in `v-model="showDismissibleAlert"`. This is useful when you use dismissible because when the user closes the alert, your variable will be updated. The v-model prop accepts boolean `true` or `false` to show and hide the alert respectively. It can also be set to a positive integer (representing seconds) to create a self-dismissing alert. See the [Auto Dismissing Alerts](#auto-dismissing-alerts) section below for details. `:model-value="true"` can be used to unconditionally show the alert, as the `show` prop did in `bootstrap-vue`. See the
[migration knowledge base](/docs/migration-guide/v1/components/balert) for details.

## Contextual Themes

For proper styling of `BAlert`, set the `color` prop's `theme` key to one of the Bootstrap theme colors, such as `info`, `success`, `warning`, or `danger`. The default is `info`.
The theme renders the Bootstrap v6 class `.theme-<theme>`, which the alert styles read to set their background, border and text colors. See [Color Themes](/docs/reference/color-variants) for all values, and [registering custom themes](/docs/components/button#custom-themes) to add your own.

<<< DEMO ./demo/AlertVariants.vue#template{vue-html}

### Conveying Meaning to Assistive Technologies

Using color themes to add meaning only provides a visual indication, which will not be conveyed to users of assistive technologies – such as screen readers. Ensure that information denoted by the color is either obvious from the content itself (e.g. the visible text) or is included through alternative means, such as additional text hidden with the `.visually-hidden` class.

## Additional Content Inside Alerts

`BAlerts` can also contain additional HTML elements like headings and paragraphs, which will be styled with the appropriate color matching the theme.

<<< DEMO ./demo/AlertContent.vue#template{vue-html}

### Color of Links Within Alerts

Use the `.alert-link` utility CSS class to quickly provide matching colored links within any alert. Use on `<a>` or `BLink`.

<<< DEMO ./demo/AlertLinkColors.vue#template{vue-html}

### Custom title

Use the `title` slot to render custom markup (icons, badges, styled text) in the alert heading.
When provided, the slot overrides the `title` prop. If neither the `title` slot nor the `title`
prop is set, the heading element is not rendered.

<<< DEMO ./demo/AlertTitleSlot.vue#template{vue-html}

## Dismissible Alerts

Using the `dismissible` prop it is possible to dismiss any `BAlert` inline. The alert must be v-modeled to a reactive value. This will add a close `X` button. Use the `dismiss-label` prop to change the hidden aria-label text associated with the dismiss button.

<<< DEMO ./demo/AlertDismissible.vue

To change what the close button shows, fill the `close` slot. To use your own button, use the
`close-wrapper` slot and bind its `props`; a whole button in `close` would be a button inside a button.
`props` has no `aria-label` unless you set `:close="{ label }"`, so give a button without text its own.

<<< DEMO ./demo/AlertCloseSlots.vue#template{vue-html}

### Auto-dismissing Alerts

To create a `BAlert` that dismisses automatically after a specified duration, set the `v-model` to the number of **milliseconds** you want the `BAlert` to remain visible. By default, the timer updates using `requestAnimationFrame`, which triggers an update approximately every second. Timed Alerts automatically pause when hovered over with a mouse, but you can disable this behavior using the `noHoverPause` prop. Ensure that the `v-model` value is an integer representing milliseconds. Any change to the `v-model` will reset the timer.

The **interval** prop determines how frequently the timer updates. While the default is `requestAnimationFrame`, you can set a custom interval. Negative values for either `v-model` or `interval` will stop the timer. If the `v-model` value does not divide evenly by the interval, the timer will continue to the nearest interval. For example, a `v-model` of 5400 ms with an interval of 1000 ms will run for 6000 ms. To avoid this, choose an interval that divides evenly into the `v-model`, such as 540 ms or 1080 ms.

<<< DEMO ./demo/AlertAutoDismissible.vue

The `trigger` of the `hide` and `hidden` events tells what closed the alert: `'timeout'` (the countdown ended), `'close'` (the close button), `'link'` (the link of a dismissible alert was clicked), `'modelValue'` (`v-model` was set to `false`), or what you passed to `hide()`.

## Transitions

Like Bootstrap's alerts, `BAlert` only animates its exit: when it is dismissed, the `.hiding` class fades it out, then the alert is removed from the DOM and `hidden` is emitted. Showing an alert is instant.

Set the `no-transition` prop to add Bootstrap's `.alert-instant` class, which removes the alert at once. Tune the fade with the `--bs-alert-transition-duration` and `--bs-alert-transition-timing` CSS variables.

<<< DEMO ./demo/AlertFade.vue

## Exposed functions

`BAlert` exposes functions to manipulate the timer state through template refs. See the [Component Reference Exposed section](#comp-reference-balert-exposed) for details.

<<< DEMO ./demo/AlertFunctions.vue

## Accessibility

For information on managing ARIA attributes for alert triggers (when using dismissible alerts), see the [ARIA Trigger Registration for Component Visibility](/docs/reference/accessibility#aria-trigger-registration-for-component-visibility) section in the Accessibility reference.

## Timer Props

- `Immediate`: Setting this property to `false` will cause a timer to not start immediately upon render. A timer that is not started is not rendered. It must manually be started with `resume()` or `restart()`. Default is `true`.

## Internationalization

<Internationalization />
