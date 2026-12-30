---
title: Form Rating
description: 'Custom rating component for entering or displaying values. Fully WAI-ARIA accessible with keyboard control, supporting both interactive and readonly modes with customizable styling and icons.'
---

## Overview

Rating values range from 1 to the configured item count (`length`, default `5`). Since `BFormRating` uses the Bootstrap class `form-control`, it can easily be placed inside [input groups](/docs/components/input-group.html).

`BFormRating` supports two main modes: interactive and readonly.

Interactive mode allows the user to choose a rating from 1 to the configured item count (default 5) in whole number increments.

**Interactive rating (input mode):**

<<< DEMO ./demo/RatingInteractive.vue

Readonly mode is used for displaying an aggregated rating, and supports `half` icon states.

**Readonly (non-interactive) rating:**

<<< DEMO ./demo/RatingNonInteractive.vue

## Styling

### Theme and color

Easily apply one of the Bootstrap theme colors to the rating icons with the `color` prop's `theme` key
(`:color="{ theme: 'warning' }"`, rendered as `.fg-<theme>`). The default is to use the default form
control text color.

<<< DEMO ./demo/RatingVariant.vue

To apply a _custom color_, set the CSS `color` with the `style` attribute (or a class). The icons use
the current text color, so any CSS color name, HEX value (`#...`) or RGB/RGBA (`rgb(...)`/`rgba(...)`)
value works:

<<< DEMO ./demo/RatingCustomColor.vue

**Notes:**

- A CSS `color` set through `style` or a class is overridden by the `theme`, `bg` and `fg` keys
- Themes translate to the `fg-{theme}` utility class on the icon

### Number of items

By default, `<BFormRating>` renders `5` items. You can change the number of rendered items via the
`length` prop. The value must be a positive integer.

<<< DEMO ./demo/RatingStars.vue

### Show value

By default, `<BFormRating>` does not display the current numerical value. To show the current value
simply set the `show-value` prop to `true`. To control the precision (number of digits after the
decimal) simply set the `precision` prop to the number of digits after the decimal to show. The
`precision` setting is useful when showing an aggregated or average rating value in `readonly` mode.

<<< DEMO ./demo/RatingValue.vue

**With precision set:**

<<< DEMO ./demo/RatingPrecision.vue

#### Show maximum value

Optionally, show the maximum rating possible by also setting the prop `show-value-max` to `true`:

<<< DEMO ./demo/RatingValueMax.vue

### Control sizing

Fancy a small or large rating control? Simply set the prop `size` to either `'sm'` or `'lg'`
respectively.

<<< DEMO ./demo/RatingSizing.vue

### Inline mode

By default, `<BFormRating>` occupies 100% width of the parent container. In some situations, you
may prefer the custom input to occupy only the space required for its contents. Simply set the
`inline` prop to `true` to render the component in inline mode:

<<< DEMO ./demo/RatingInline.vue

### Borderless

By default, `BFormRating` has standard Bootstrap form-control styling. To disable the default form-control border, simply set the no-border prop to true.

<<< DEMO ./demo/RatingBorder.vue

### Disabled

If you require additional information before a user can chose a ratings value, simply set the `disabled` prop to `true` to disable any user interactivity on the component:

<<< DEMO ./demo/RatingDisabled.vue

### Readonly

Readonly ratings remain focusable, but are not interactive. This state is useful for displaying an
aggregated or average ratings value. Fractional values are allowed and will result in the displaying
of _half icons_ when the `value` is not a whole number (the half icon threshold is `0.5`).

<<< DEMO ./demo/RatingReadOnly.vue

### Clear button

Optionally show a clear button via the `show-clear` prop. Clicking it sets the value to `0`. Its
accessible name is the `clear-label` prop, "Clear rating" by default.

<<< DEMO ./demo/RatingClear.vue

**Notes:**

- The clear button will not be shown when the props `readonly` or `disabled` are set.
- A button can't be inside the slider, so with `show-clear` the root element is a `<div>` that holds
  the button and the slider. `class` and `style` go to the `<div>`; the `id` and all other attributes
  go to the slider, so a `<label for>` and `aria-describedby` keep working.

#### Custom clear icon

You can replace the default clear icon using the `#icon-clear` slot. For an icon, bind the slot's
`props` on it: they carry the clear icon's class and hide it from assistive technology, because the
button around it has the name. Text doesn't need them, but keep that text part of the `clear-label`.
Don't put a button in the slot: it is already inside one.

<<< DEMO ./demo/RatingCustomClear.vue

### Icons

By default, `BFormRating` uses built-in star-shaped SVG icons:

- Empty icon: outlined star shape
- Half icon: half-filled star shape
- Full icon: filled star shape
- Clear button: x icon

#### Default icons styling

When using the default icons, you can style them with the `color` and `size` props (or a CSS `color` through `style`). These props apply Bootstrap classes and styles to the built-in SVG icons.

#### Custom icons

To use completely custom icons, use the default scoped slot which provides access to `itemIndex`, `isFilled`, `isHalf` and `props`:

<<< DEMO ./demo/RatingCustomIcon.vue

**Important notes for custom icons:**

- Bind `props` on your icon to apply the `color` and `size` props. Without it, set colors and sizes yourself
- The slot fills the rating item, so clicks set the rating and icons grow on hover, as with the default icons. You don't need a click handler

#### Icon props (Advanced)

The `icon-empty`, `icon-half`, `icon-full`, and `icon-clear` props are available for specifying alternate Bootstrap Icon names, but require the corresponding Bootstrap Icon components to be registered. Most users should use the scoped slot approach shown above for custom icons.

## Form submission

If you intend to submit the rating value via standard form submission, set the `name` prop to the
desired form field name. A hidden input will be generated with the current value (or an empty string
if there is no value). You can also use the `form` prop to associate the rating with a form by its
`id` when the rating is not a descendant of the form.

The slider of `BFormRating` is an `<output>` element, which is a form-associated element. It is the root
element, unless `show-clear` is set.

<<< DEMO ./demo/RatingFormSubmission.vue

## Using in input groups

`BFormRating` can be placed inside input groups. Since it uses the Bootstrap `form-control` class, it integrates seamlessly with `BInputGroup` components.

<<< DEMO ./demo/RatingInputGroup.vue

## Implementation notes

The ratings control uses the Bootstrap v6 `form-control*`, `d-*` (display), and
`fg-{theme}` classes, as well as BootstrapVue's custom CSS for proper styling.

## Accessibility

To screen reader users `<BFormRating>` appears as a _slider_ type input input.

Keyboard navigation is employed to select the rating value, and mimics the keyboard controls of
`range` inputs:

- <kbd>Left</kbd> or <kbd>Down</kbd> will decrement the rating value by `1`
- <kbd>Right</kbd> or <kbd>Up</kbd> will increment the rating value by `1`
- <kbd>Tab</kbd> also reaches the clear button of `show-clear`; <kbd>Enter</kbd> or <kbd>Space</kbd>
  clears the rating
- When the [`locale`](#internationalization) resolves to a right-to-left language, the
  <kbd>Left</kbd> and <kbd>Right</kbd> behaviour is reversed. When the browser can't tell the
  locale's direction, the page's `<html dir>` decides.

## Internationalization

<Internationalization />
