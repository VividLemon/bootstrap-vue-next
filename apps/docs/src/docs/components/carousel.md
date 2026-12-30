---
title: Carousel
description: >
  A slideshow for cycling through images, text or custom markup, built on Bootstrap v6's
  scroll-snap carousel with optional controls, indicators, autoplay and multi-item layouts.
---

## Basic usage

`BCarousel` renders Bootstrap v6's scroll-snap carousel: `.carousel-inner` is a horizontal scroller
that the browser owns (swiping, dragging, momentum, keyboard scrolling) and each `BCarouselSlide` is
a `.carousel-item` snap point. `controls`, `indicators` and `play-pause` render one bar below the
slides.

<<< DEMO ./demo/CarouselBasic.vue#template{vue-html}

### Slide content

A slide renders whatever is in its default slot. `img-src`, `img-srcset` and `img-alt` add an
`<img class="d-block w-100">` (through [`BImg`](/docs/components/image)); the `img` slot replaces it
(bind its `props` on your image to keep those classes).
Captions are plain content in the default slot. Carousels don't normalize slide dimensions, so give
images the same aspect ratio.

<<< DEMO ./demo/CarouselResponsiveImages.vue#template{vue-html}

### Indicators

`indicators` renders one button per slide. The active one is wider and, while autoplay runs, fills
like a progress bar over the slide's interval. Labels are 1-based (`Slide 1`).

<<< DEMO ./demo/CarouselIndicators.vue#template{vue-html}

### Overlay

`overlay` places the control bar over the slides (`.carousel-overlay-controls`) with subtle buttons.

<<< DEMO ./demo/CarouselOverlay.vue#template{vue-html}

### Dark variant

Bootstrap v6 has no `.carousel-dark` class: set `data-bs-theme="dark"` on the carousel (or an
ancestor) and its controls and indicators switch to the dark color mode, for light slides.

<<< DEMO ./demo/CarouselDark.vue#template{vue-html}

### Crossfade

`fade` stacks the slides and crossfades the active one (`.carousel-fade`). Non-active slides are
hidden and not focusable.

<<< DEMO ./demo/CarouselCrossfade.vue#template{vue-html}

## Ends

`ends` decides what happens past the first or last slide:

- `'loop'` (default) continues seamlessly through a temporary copy of the destination slide. It only
  applies to single-slide layouts without peek, `center` or `auto`, and not with reduced motion or
  `no-transition`; otherwise it behaves like `'wrap'`.
- `'wrap'` jumps to the other end.
- `'stop'` stops at the ends and disables the prev / next control there. Autoplay
  [ends on the last slide](#autoplay-with-ends-stop).

<<< DEMO ./demo/CarouselEnds.vue

## Layouts

### Multiple items and peek

Set Bootstrap's CSS variables on the carousel: `--bs-carousel-items` (slides per view),
`--bs-carousel-items-gap` and `--bs-carousel-items-peek` (a sliver of the neighbours).

<<< DEMO ./demo/CarouselMultiItem.vue#template{vue-html}

### Centered

`center` snaps slides to the center (`.carousel-center`).

<<< DEMO ./demo/CarouselCenter.vue#template{vue-html}

### Variable width

`auto` lets each slide keep its own width (`.carousel-auto`).

<<< DEMO ./demo/CarouselAuto.vue#template{vue-html}

## Autoplay

`autoplay` advances the slides every `interval` milliseconds (default `5000`). It pauses while the
pointer is over the carousel (set `:pause="false"` to keep playing), skips ticks while the page or
the carousel is hidden, and stops once the user interacts: a control, an indicator, the keyboard, or
touching the slides. It then stays off until the play/pause button or `cycle()` starts it. Moving
keyboard focus into the carousel does not pause it. Autoplay is required to be pausable (WCAG 2.2.2), so use
`play-pause` with it; it renders a play/pause button labelled with `play-label` / `pause-label`.

<<< DEMO ./demo/CarouselAutoplay.vue#template{vue-html}

### Pause and cycle

`cycle()` turns autoplay on, also without the `autoplay` prop, and `pause()` turns it off. Both are
[exposed](#exposed-methods) and in the scope of the `controls` slot. They change the same state as the
play/pause button and `playing`: after `pause()` the button shows Play.

- `pause()` lasts until `cycle()` or the play/pause button is used, or `autoplay` changes to `true`.
- Hovering only holds autoplay: `playing` stays `true`, and it resumes when the pointer leaves. It
  does not resume after a `pause()`.

This differs from Bootstrap, whose `pause()` only stops the timer, so autoplay resumes there the next
time the pointer leaves the carousel.

### Autoplay with `ends="stop"`

With `ends="stop"`, autoplay ends once the last slide was shown for its interval. That counts as a
pause: `playing` is `false`, the button shows Play, and hovering does not start it again. Play (or
`cycle()`) on the last slide starts again from the first one. In Bootstrap the button keeps showing
Pause there, and the end of a hover starts the timer again.

### Interval per slide

`interval` on a `BCarouselSlide` overrides the carousel interval for that slide.

<<< DEMO ./demo/CarouselInterval.vue#template{vue-html}

## Usage with v-model

`v-model` holds the active slide's key: its `value`, else its index. Give the slides a `value` when
you bind the model, so the key stays with the slide when slides are added, removed or reordered.
The model updates once a slide settles, including when the user scrolls or swipes. Setting it
navigates to that slide; the initial value is rendered as `.active` on the server and scrolled to on
mount without animation. Without a model, or with a key that no slide has, the carousel rests on the
first slide (on the current slide once mounted) and emits that slide's key. `value` is only a key:
slide ids and the indicators do not depend on it.

When the slides change, the carousel rests on the model's slide without a transition or a `slide`
event. You can add a slide and set the model to its key in the same tick.

<<< DEMO ./demo/CarouselModel.vue

## Events

`slide` fires before the carousel navigates and can be canceled with `preventDefault()`; a canceled
change caused by `v-model` reverts the model. `slid` fires when the slide has settled. Both receive a
`BvCarouselEvent` with `newValue` (the key of the target slide), `prevValue` (the key of the slide it
leaves, `null` when no slide was active), `direction` and `relatedTarget`. `slide` is only emitted for
navigation the carousel starts (controls, indicators, keyboard, autoplay, `to()`, `v-model`), not for
free scrolling.

Going from slide 1 to slide 4 with an indicator, `to()` or `v-model` reports only slide 4: one `slid`,
and one `v-model` update. This differs from Bootstrap, which also reports the slides it passes. A
second jump during the first replaces it, and only its slide is reported. If that is the slide the
carousel started from, there is no `slid`. When the user swipes or scrolls, `slid` and `v-model` do
report each slide on the way.

<<< DEMO ./demo/CarouselEvents.vue

## Custom controls

The `controls` slot replaces the control bar. It has a group for each button, whose `props` you bind
to your own element: `prev.props`, `next.props`, `play.props`, and `indicators`, a list with one
`{props}` per slide. They hold what makes the button work (`type`, the disabled state, the click
listener, ARIA attributes) and leave its looks to you. Next to them are `index`, `count`, `playing`,
`to()`, `cycle()` and `pause()`, and `prev.disabled` / `next.disabled`. Like the indicators, `to()` and
`index` are positions, not keys.

<<< DEMO ./demo/CarouselCustomControls.vue#template{vue-html}

The slot can also rearrange the pieces, here with the indicators stacked above centered previous /
next buttons. Bootstrap styles the indicators inside a `.carousel-indicators` element:

<<< DEMO ./demo/CarouselStackedControls.vue#template{vue-html}

Your text names the button. For a button with only an icon, set `controls-prev-text`,
`controls-next-text`, `play-label` and `pause-label`: `props` then has them as `aria-label`. The
indicators are always labelled (`indicators-button-label`). For Bootstrap's icons, put
`<span class="carousel-icon-prev" aria-hidden="true" />` in the button (or `-next`; for `play.props`,
both `-play` and `-pause`, and the matching one shows).

## Exposed methods

Through a template ref: `next()`, `prev()`, `to(key)`, `cycle()`, `pause()`, `nextWhenVisible()` and
the readonly `playing` ref. `pause()` lasts until `cycle()`, see [Pause and cycle](#pause-and-cycle). `to()` takes a slide key, like `v-model`, and does nothing for a key that
no slide has.

<<< DEMO ./demo/CarouselMethods.vue

## Accessibility

- Arrow keys navigate when the carousel has focus (unless `:keyboard="false"`), mirrored in RTL;
  they are ignored in inputs and textareas.
- The slide scroller is focusable so keyboard users can scroll it.
- Controls have visually hidden labels (`controls-prev-text`, `controls-next-text`) and indicators
  have `aria-label`s (`indicators-button-label`, `label-indicators`).
- With `prefers-reduced-motion`, scrolling is instant, `'loop'` falls back to `'wrap'` and the
  indicator does not fill.
- The markup matches Bootstrap; it adds no carousel `role` or live region. Add a label to the
  carousel (for example `aria-label`) if it needs one.

## Internationalization

<Internationalization />
