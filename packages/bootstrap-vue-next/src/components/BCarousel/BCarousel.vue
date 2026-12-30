<template>
  <div
    :id="computedId"
    ref="root"
    class="carousel"
    :class="computedClasses"
    :style="computedStyle"
    @keydown="engine.onKeydown"
    @mouseenter="engine.onMouseenter"
    @mouseleave="engine.onMouseleave"
  >
    <div ref="viewport" class="carousel-inner" tabindex="0" @pointerdown="engine.onPointerdown">
      <slot />
    </div>
    <BCarouselAfterSlides>
      <slot name="controls" v-bind="controlsSlotProps">
        <div
          v-if="hasBar"
          :class="
            props.overlay
              ? 'carousel-overlay-controls'
              : 'd-flex justify-content-between align-items-center'
          "
        >
          <div
            v-if="props.indicators"
            class="carousel-indicators"
            :aria-label="props.labelIndicators"
          >
            <button
              v-for="(indicator, i) in controlsSlotProps.indicators"
              :key="i"
              v-bind="indicator.props"
            />
          </div>
          <span v-else />
          <div v-if="props.playPause || props.controls" class="d-flex gap-1">
            <button
              v-if="props.playPause"
              v-bind="controlsSlotProps.play.props"
              class="btn-icon btn-sm"
              :class="buttonClasses"
              :aria-label="
                engine.playing.value ? (props.pauseLabel ?? 'Pause') : (props.playLabel ?? 'Play')
              "
            >
              <span class="carousel-icon-pause" aria-hidden="true" />
              <span class="carousel-icon-play" aria-hidden="true" />
            </button>
            <template v-if="props.controls">
              <button
                v-bind="controlsSlotProps.prev.props"
                class="btn-icon btn-sm"
                :class="buttonClasses"
              >
                <span class="carousel-icon-prev" aria-hidden="true" />
                <span class="visually-hidden">{{ props.controlsPrevText ?? 'Previous' }}</span>
              </button>
              <button
                v-bind="controlsSlotProps.next.props"
                class="btn-icon btn-sm"
                :class="buttonClasses"
              >
                <span class="carousel-icon-next" aria-hidden="true" />
                <span class="visually-hidden">{{ props.controlsNextText ?? 'Next' }}</span>
              </button>
            </template>
          </div>
        </div>
      </slot>
    </BCarouselAfterSlides>
  </div>
</template>

<script setup lang="ts">
import {
  type ComponentPublicInstance,
  computed,
  type CSSProperties,
  nextTick,
  onMounted,
  onUpdated,
  provide,
  ref,
  type ShallowRef,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import { BvCarouselEvent } from '../../utils/classes'
import { useId } from '../../composables/useId'
import { useDefaults } from '../../composables/useDefaults'
import { carouselInjectionKey, type CarouselSlideRegistration } from '../../utils/keys'
import { sortSlotElementsByPosition } from '../../utils/dom'
import type {
  BCarouselEmits,
  BCarouselProps,
  BCarouselSlots,
  CarouselControlsSlotProps,
  SelectionKey,
} from '../../types'
import { type CarouselSlideDetail, useCarouselEngine } from './useCarouselEngine'
import BCarouselAfterSlides from './BCarouselAfterSlides.vue'

const _props = withDefaults(defineProps<Omit<BCarouselProps, 'modelValue'>>(), {
  auto: false,
  autoplay: false,
  center: false,
  controls: false,
  controlsNextText: undefined,
  controlsPrevText: undefined,
  ends: 'loop',
  fade: false,
  id: undefined,
  indicators: false,
  indicatorsButtonLabel: 'Slide',
  interval: 5000,
  keyboard: true,
  labelIndicators: 'Select a slide to display',
  noTransition: false,
  overlay: false,
  pause: 'hover',
  pauseLabel: undefined,
  playLabel: undefined,
  playPause: false,
})
const props = useDefaults(_props, 'BCarousel')
const emit = defineEmits<BCarouselEmits>()
defineSlots<BCarouselSlots>()

/** The active slide's key: its `value`, else its index */
const modelValue = defineModel<BCarouselProps['modelValue']>({ default: undefined })

const computedId = useId(() => props.id, 'carousel')

const root = useTemplateRef<HTMLElement>('root')
const viewport = useTemplateRef<HTMLElement>('viewport')
const prevControl = shallowRef<HTMLElement | null>(null)
const nextControl = shallowRef<HTMLElement | null>(null)
// Stable functions, so Vue doesn't detach and attach the ref on every render. The element may be a
// component of the `controls` slot
const refSetter =
  (target: ShallowRef<HTMLElement | null>) => (el: Element | ComponentPublicInstance | null) => {
    const node: unknown = el instanceof Element ? el : el?.$el
    target.value = node instanceof HTMLElement ? node : null
  }
const setPrevControl = refSetter(prevControl)
const setNextControl = refSetter(nextControl)

// The slides, in render order during setup and in DOM order after updates
const slides = shallowRef<readonly CarouselSlideRegistration[]>([])
const sortSlides = () => {
  const sorted = slides.value.toSorted((a, b) => sortSlotElementsByPosition(a.el.value, b.el.value))
  if (sorted.some((slide, i) => slide !== slides.value[i])) slides.value = sorted
}
onUpdated(sortSlides)

const slideCount = computed(() => slides.value.length)
// Each slide's key: its `value`, else its index. The first slide with a key wins
const keys = computed<readonly SelectionKey[]>(() =>
  slides.value.map((slide, index) => slide.value.value ?? index),
)
const indexOfKey = (key: SelectionKey | undefined) =>
  key === undefined ? -1 : keys.value.indexOf(key)

/** The slide the carousel rests on. The model follows it; the model drives navigation */
const activeIndex = ref(0)
const isMounted = ref(false)
/**
 * The index rendered as active. Before mount (on the server and in the first client render) the
 * slides are still registering: the slide with the model's key, else the first slide
 */
const renderedIndex = computed(() => {
  if (isMounted.value) return activeIndex.value
  return modelValue.value === undefined ? 0 : indexOfKey(modelValue.value)
})

// The model follows the active slide, so a fallback (the first slide, an index key) reaches the parent
const syncModel = () => {
  const key = keys.value[activeIndex.value]
  if (key !== undefined && key !== modelValue.value) modelValue.value = key
}

// The slides have registered: rest on the model's slide, else the first one. Runs before the
// engine's own `onMounted`, which scrolls to it
onMounted(() => {
  const index = indexOfKey(modelValue.value)
  if (index !== -1) activeIndex.value = index
  isMounted.value = true
  syncModel()
})

const buildEvent = (type: 'slide' | 'slid', detail: CarouselSlideDetail) =>
  new BvCarouselEvent(type, {
    componentId: computedId.value,
    cancelable: type === 'slide',
    target: root.value,
    relatedTarget: detail.relatedTarget,
    direction: detail.direction,
    newValue: keys.value[detail.to] ?? detail.to,
    prevValue: keys.value[detail.from] ?? null,
  })

const engine = useCarouselEngine({
  root,
  viewport,
  prevControl,
  nextControl,
  activeIndex,
  count: slideCount,
  autoplay: () => props.autoplay,
  ends: () => props.ends,
  fade: () => props.fade,
  center: () => props.center,
  auto: () => props.auto,
  interval: () => props.interval,
  keyboard: () => props.keyboard,
  pauseOnHover: () => props.pause === 'hover',
  noTransition: () => props.noTransition,
  onSlide: (detail) => {
    const event = buildEvent('slide', detail)
    emit('slide', event)
    return !event.defaultPrevented
  },
  onSlid: (detail) => {
    emit('slid', buildEvent('slid', detail))
  },
})

// Synchronous, so a model watcher still pending (from the mount, say) sees the new key, not a stale one
watch(activeIndex, syncModel, { flush: 'sync' })
// After the render (`post`), so a key set together with the slides is looked up in the new slides:
// adding a slide and selecting it in the same tick finds it (the `keys` watcher then rests on it)
watch(
  modelValue,
  (key) => {
    if (!isMounted.value) return
    const index = indexOfKey(key)
    // During a jump, the slide it started from is a change too
    if (index === engine.headingIndex()) return
    // An unknown key, or a change that is prevented or impossible, reverts the model to the active slide
    const result = index === -1 ? 'invalid' : engine.to(index)
    if (result === 'prevented' || result === 'invalid') syncModel()
  },
  { flush: 'post' },
)
// Slides were added, removed, reordered or given new keys: rest on the model's slide without a
// transition, else stay at the same position. Changing the active slide's key makes the model's key
// unknown, so the carousel stays put and the model gets the new key
watch(keys, () => {
  if (!isMounted.value) return
  const index = indexOfKey(modelValue.value)
  if (index !== -1) activeIndex.value = index
  else if (activeIndex.value >= slideCount.value)
    activeIndex.value = Math.max(slideCount.value - 1, 0)
  syncModel()
})

watch(
  () => props.autoplay,
  (value) => (value ? engine.cycle() : engine.pause()),
)

const computedClasses = computed(() => ({
  'carousel-fade': props.fade,
  'carousel-center': props.center,
  'carousel-auto': props.auto,
  'carousel-overlay': props.overlay,
  'carousel-playing': engine.cycling.value,
}))

const computedStyle = computed<CSSProperties | undefined>(() => {
  const style: Record<string, string> = {}
  if (engine.cycling.value) style['--bs-carousel-interval'] = `${engine.currentInterval.value}ms`
  if (props.noTransition) style['--bs-carousel-fade-duration'] = '0s'
  return Object.keys(style).length ? (style as CSSProperties) : undefined
})

const hasBar = computed(() => props.indicators || props.controls || props.playPause)
const buttonClasses = computed(() => (props.overlay ? 'btn-subtle theme-secondary' : undefined))

// Every control is an explicit interaction: it stops autoplay until `cycle()` (WCAG 2.2.2)
const onControl = (action: () => void) => {
  engine.pause()
  action()
}
const onIndicator = (index: number) => {
  engine.pause()
  engine.to(index)
}

// Re-observe once the slides or the layout mode changed and the new DOM is rendered. `slides` also
// changes when keyed slides are swapped for the same number of new ones
watch([slides, () => props.fade], () =>
  nextTick(() => {
    // Scroll to the active slide first: out of fade (which stacks the slides) the track starts at
    // slide 0, and slides added or removed before it shift it. Otherwise the observer would see
    // another slide and overwrite the model
    engine.syncScroll()
    engine.refresh()
  }),
)

provide(carouselInjectionKey, {
  register: (slide) => {
    slides.value = [...slides.value, slide]
    return {
      // Before mount, the slides before this one have registered: enough to find the first slide with
      // a key
      isActive: computed(() => slides.value.indexOf(slide) === renderedIndex.value),
      unregister: () => {
        slides.value = slides.value.filter((item) => item !== slide)
      },
    }
  },
})

// The built-in bar binds the same objects. The listeners check the disabled state themselves, because
// the element in the slot may not be a native button
const controlsSlotProps = computed<CarouselControlsSlotProps>(() => {
  const playing = engine.playing.value
  const canPrev = engine.canPrev.value
  const canNext = engine.canNext.value
  return {
    prev: {
      disabled: !canPrev,
      props: {
        ref: setPrevControl,
        type: 'button',
        'aria-label': props.controlsPrevText,
        disabled: !canPrev,
        onClick: () => {
          if (engine.canPrev.value) onControl(engine.prev)
        },
      },
    },
    next: {
      disabled: !canNext,
      props: {
        ref: setNextControl,
        type: 'button',
        'aria-label': props.controlsNextText,
        disabled: !canNext,
        onClick: () => {
          if (engine.canNext.value) onControl(engine.next)
        },
      },
    },
    play: {
      props: {
        type: 'button',
        class: { 'carousel-control-play-pause': true, paused: !playing },
        'aria-label': playing ? props.pauseLabel : props.playLabel,
        onClick: () => engine.togglePlay(),
      },
    },
    indicators: Array.from({ length: slideCount.value }, (_, index) => {
      const active = index === renderedIndex.value
      return {
        props: {
          type: 'button',
          'data-bs-target': `#${computedId.value}`,
          class: { active },
          'aria-current': active ? 'true' : undefined,
          'aria-label': `${props.indicatorsButtonLabel} ${index + 1}`,
          onClick: () => onIndicator(index),
        },
      }
    }),
    index: renderedIndex.value,
    count: slideCount.value,
    playing,
    to: onIndicator,
    cycle: engine.cycle,
    pause: engine.pause,
  }
})

defineExpose({
  next: engine.next,
  prev: engine.prev,
  /** Goes to the slide with this key. Does nothing for an unknown key */
  to: (key: SelectionKey) => {
    const index = indexOfKey(key)
    if (index !== -1) engine.to(index)
  },
  /** Turns autoplay on */
  cycle: engine.cycle,
  /** Turns autoplay off until `cycle()`. The end of a hover does not resume it */
  pause: engine.pause,
  nextWhenVisible: engine.nextWhenVisible,
  playing: engine.playing,
})
</script>
