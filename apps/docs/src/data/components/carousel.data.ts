import type {
  BCarouselEmits,
  BCarouselProps,
  BCarouselSlideProps,
  BCarouselSlideSlots,
  BCarouselSlots,
} from 'bootstrap-vue-next'
import {
  type ComponentReference,
  type EmitRecord,
  type ExposedRecord,
  type PropRecord,
  type SlotRecord,
  StyleKind,
} from '../../types'
import { pick } from '../../utils/objectUtils'
import { buildCommonProps } from '../../utils/commonProps'

const navArgs = {
  value: {
    type: 'BvCarouselEvent',
    description:
      "The slide `direction`, the key of the target slide (`newValue`) and of the slide it leaves (`prevValue`, `null` when no slide was active), and the target slide as `relatedTarget`. A key is the slide's `value`, else its index",
  },
}

export default {
  load: (): ComponentReference => ({
    BCarousel: {
      styleSpec: { kind: StyleKind.OverrideClass, value: '.carousel' },
      props: {
        ...pick(buildCommonProps(), ['id']),
        auto: {
          type: 'boolean',
          default: false,
          description: 'Slides keep their own width (`.carousel-auto`)',
        },
        autoplay: {
          type: 'boolean',
          default: false,
          description:
            "Advances the slides every `interval`. Stops once the user interacts with the carousel, or on the last slide with `ends: 'stop'`, until it is started again. Use with `play-pause` (WCAG 2.2.2)",
        },
        center: {
          type: 'boolean',
          default: false,
          description: 'Snaps slides to the center (`.carousel-center`)',
        },
        controls: {
          type: 'boolean',
          default: false,
          description: 'Renders the previous and next buttons in the control bar',
        },
        controlsNextText: {
          type: 'string',
          default: undefined,
          description:
            "Label of the next button. The built-in button falls back to `'Next'`; the `controls` slot gets it only when it is set",
        },
        controlsPrevText: {
          type: 'string',
          default: undefined,
          description:
            "Label of the previous button. The built-in button falls back to `'Previous'`; the `controls` slot gets it only when it is set",
        },
        ends: {
          type: 'CarouselEnds',
          default: 'loop',
          description:
            "Behavior past the first or last slide: `'loop'` continues seamlessly (falls back to `'wrap'` where it can't), `'wrap'` jumps to the other end, `'stop'` stops and disables the prev / next button; autoplay then ends paused on the last slide",
        },
        fade: {
          type: 'boolean',
          default: false,
          description: 'Crossfades slides instead of scrolling (`.carousel-fade`)',
        },
        indicators: {
          type: 'boolean',
          default: false,
          description: 'Renders one indicator button per slide in the control bar',
        },
        indicatorsButtonLabel: {
          type: 'string',
          default: 'Slide',
          description: 'Prefix of the indicator labels, followed by the 1-based slide number',
        },
        interval: {
          type: 'number',
          default: 5000,
          description:
            'Autoplay delay in milliseconds. A slide `interval` overrides it for that slide',
        },
        keyboard: {
          type: 'boolean',
          default: true,
          description: 'Navigates with the left and right arrow keys (mirrored in RTL)',
        },
        labelIndicators: {
          type: 'string',
          default: 'Select a slide to display',
          description: '`aria-label` of the indicator group',
        },
        modelValue: {
          type: 'SelectionKey',
          default: undefined,
          description:
            "The active slide's key: its `value`, else its index. Updates when a slide settles (also on user scrolling); setting it navigates. Without a value, or with a key that no slide has, the carousel rests on the first slide (on the active slide once mounted) and the model emits that slide's key",
        },
        noTransition: {
          type: 'boolean',
          default: false,
          description:
            "Scrolls instantly and sets `--bs-carousel-fade-duration: 0s`. `ends: 'loop'` behaves like `'wrap'`",
        },
        overlay: {
          type: 'boolean',
          default: false,
          description:
            'Places the control bar over the slides (`.carousel-overlay`, `.carousel-overlay-controls`) with subtle buttons',
        },
        pause: {
          type: "'hover' | false",
          default: 'hover',
          description:
            'Pauses autoplay while the pointer is over the carousel. Leaving resumes it, unless it was turned off (`pause()`, or user interaction)',
        },
        pauseLabel: {
          type: 'string',
          default: undefined,
          description:
            "Label of the play/pause button while playing. The built-in button falls back to `'Pause'`; the `controls` slot gets it only when it is set",
        },
        playLabel: {
          type: 'string',
          default: undefined,
          description:
            "Label of the play/pause button while paused. The built-in button falls back to `'Play'`; the `controls` slot gets it only when it is set",
        },
        playPause: {
          type: 'boolean',
          default: false,
          description:
            'Renders a play/pause button (`.carousel-control-play-pause`) in the control bar',
        },
      } satisfies PropRecord<keyof BCarouselProps>,
      emits: {
        'update:model-value': {
          description: 'Emitted when the active slide changes',
          args: {
            value: {
              description: "The active slide's `value`, else its index",
              type: 'SelectionKey',
            },
          },
        },
        slide: {
          description:
            'Fired before the carousel navigates; call `preventDefault()` to cancel. Not fired for free scrolling by the user',
          args: navArgs,
        },
        slid: {
          description:
            "Fired when the slide has settled. A jump over several slides (an indicator, `to()`, `v-model`) fires it once, for the slide it lands on, unlike in Bootstrap. The user's own scrolling fires it for each slide on the way",
          args: navArgs,
        },
      } satisfies EmitRecord<keyof BCarouselEmits | 'update:model-value'>,
      slots: {
        default: {
          description: 'The `BCarouselSlide` components',
        },
        controls: {
          description: 'Replaces the control bar (indicators, play/pause, prev/next)',
          scope: {
            prev: {
              type: 'CarouselStepControl',
              description:
                "The previous button. Bind `prev.props` on yours (type, label, disabled state, click listener, and a ref to keep keyboard focus in the carousel when it gets disabled). `prev.disabled` is `true` at the start with `ends: 'stop'`",
            },
            next: {
              type: 'CarouselStepControl',
              description:
                "The next button, like `prev`. `next.disabled` is `true` at the end with `ends: 'stop'`",
            },
            play: {
              type: '{props: CarouselPlayButtonProps}',
              description:
                'The play/pause button. Bind `play.props` on yours (type, label, click listener, and the classes that show `.carousel-icon-play` or `.carousel-icon-pause` in it)',
            },
            indicators: {
              type: 'readonly {props: CarouselIndicatorProps}[]',
              description:
                'One entry per slide. Bind its `props` on a button in a `.carousel-indicators` element (type, label, `data-bs-target`, `.active`, `aria-current`, click listener)',
            },
            index: { type: 'number', description: 'Position of the active slide' },
            count: { type: 'number', description: 'Number of slides' },
            playing: { type: 'boolean', description: 'Whether autoplay is on' },
            to: {
              type: '(index: number) => void',
              description:
                'Goes to the slide at this position and turns autoplay off, like the indicators',
            },
            cycle: { type: '() => void', description: 'Turns autoplay on' },
            pause: {
              type: '() => void',
              description: 'Turns autoplay off until `cycle()` or the play/pause button',
            },
          },
        },
      } satisfies SlotRecord<keyof BCarouselSlots>,
      exposed: {
        next: { type: '() => void', description: 'Goes to the next slide' },
        prev: { type: '() => void', description: 'Goes to the previous slide' },
        to: {
          type: '(key: SelectionKey) => void',
          description:
            'Goes to the slide with this key (its `value`, else its index). Does nothing for a key that no slide has',
        },
        cycle: {
          type: '() => void',
          description:
            "Turns autoplay on. On the last slide with `ends: 'stop'`, it starts again from the first",
        },
        pause: {
          type: '() => void',
          description:
            'Turns autoplay off until `cycle()` (or the play/pause button). The end of a hover does not resume it, unlike in Bootstrap',
        },
        nextWhenVisible: {
          type: '() => void',
          description: 'Goes to the next slide only when the page and the carousel are visible',
        },
        playing: {
          type: 'Readonly<Ref<boolean>>',
          description:
            "Whether autoplay is on. `false` once it ended on the last slide with `ends: 'stop'`",
        },
      } satisfies ExposedRecord,
    },
    BCarouselSlide: {
      styleSpec: { kind: StyleKind.OverrideClass, value: '.carousel-item' },
      props: {
        ...pick(buildCommonProps(), ['id']),
        imgAlt: {
          type: 'string',
          default: undefined,
          description: 'Alt text of the slide image',
        },
        imgSrc: {
          type: 'string',
          default: undefined,
          description: 'URL of an `<img class="d-block w-100">` rendered in the slide',
        },
        imgSrcset: {
          type: 'string | readonly string[]',
          default: undefined,
          description: 'Candidate image sources (`srcset`) of the slide image',
        },
        interval: {
          type: 'number',
          default: undefined,
          description: 'Autoplay delay of this slide in milliseconds (`data-bs-interval`)',
        },
        value: {
          type: 'SelectionKey',
          default: undefined,
          description:
            "The key the BCarousel `v-model` holds when this slide is active. Without it, the slide's index. Unique within its BCarousel",
        },
      } satisfies PropRecord<keyof BCarouselSlideProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content of the slide, including any caption',
        },
        img: {
          description: 'Replaces the image rendered by `img-src`. Bind `props` on yours',
          scope: {
            props: {
              type: 'CarouselSlideImgProps',
              description:
                'Bind with `v-bind="props"` on the image for the classes that make it fill the slide (`d-block w-100`)',
            },
          },
        },
      } satisfies SlotRecord<keyof BCarouselSlideSlots>,
    },
  }),
}
