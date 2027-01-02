import type { ComponentPublicInstance } from 'vue'

/**
 * What happens when a Bootstrap v6 carousel navigates past its first or last slide:
 * `'loop'` continues seamlessly (falls back to `'wrap'` where it can't), `'wrap'` jumps to the
 * other end, `'stop'` stops and disables the prev / next control at the ends
 */
export type CarouselEnds = 'loop' | 'wrap' | 'stop'

/** Props for the previous or next button in the `controls` slot of `BCarousel` */
export interface CarouselStepButtonProps {
  /** With `ends="stop"`, the carousel moves focus off this button before it is disabled */
  ref: (el: Element | ComponentPublicInstance | null) => void
  type: 'button'
  /** Only set when `controlsPrevText` / `controlsNextText` is, so your own text names the button */
  'aria-label'?: string
  disabled: boolean
  onClick: () => void
}

/** Props for the play/pause button in the `controls` slot of `BCarousel` */
export interface CarouselPlayButtonProps {
  type: 'button'
  /** Shows the matching one of `.carousel-icon-play` and `.carousel-icon-pause` in the button */
  class: { 'carousel-control-play-pause': true; paused: boolean }
  /** Only set when `playLabel` / `pauseLabel` is, so your own text names the button */
  'aria-label'?: string
  onClick: () => void
}

/** Props for an indicator in the `controls` slot of `BCarousel` */
export interface CarouselIndicatorProps {
  type: 'button'
  /** Bootstrap styles the indicators in `.carousel-indicators` through this attribute */
  'data-bs-target': string
  class: { active: boolean }
  'aria-current'?: 'true'
  'aria-label': string
  onClick: () => void
}

/** The previous or next button in the `controls` slot of `BCarousel` */
export interface CarouselStepControl {
  /** Bind with `v-bind="prev.props"` or `v-bind="next.props"` on that button */
  readonly props: CarouselStepButtonProps
  /** `true` at that end with `ends="stop"` */
  readonly disabled: boolean
}

/** Scope of the `controls` slot of `BCarousel` */
export interface CarouselControlsSlotProps {
  prev: CarouselStepControl
  next: CarouselStepControl
  play: {
    /** Bind with `v-bind="play.props"` on the play/pause button */
    readonly props: CarouselPlayButtonProps
  }
  /** One entry per slide. Bind with `v-bind="indicator.props"` on its button */
  indicators: readonly { readonly props: CarouselIndicatorProps }[]
  /** Position of the active slide */
  index: number
  /** Number of slides */
  count: number
  /** Whether autoplay is on */
  playing: boolean
  /** Goes to the slide at this position and turns autoplay off, like the indicators */
  to: (index: number) => void
  /** Turns autoplay on */
  cycle: () => void
  /** Turns autoplay off until `cycle()` or the play/pause button */
  pause: () => void
}
