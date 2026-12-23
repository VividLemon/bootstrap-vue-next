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
      <CarouselSlideTrack @updated="sortRegistered">
        <slot />
      </CarouselSlideTrack>
    </div>
    <AfterSlides>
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
              v-for="i in slideCount"
              :key="i"
              type="button"
              :data-bs-target="`#${computedId}`"
              :class="{ active: i - 1 === renderedIndex }"
              :aria-current="i - 1 === renderedIndex ? 'true' : undefined"
              :aria-label="`${props.indicatorsButtonLabel} ${i}`"
              @click="onIndicator(i - 1)"
            />
          </div>
          <span v-else />
          <div v-if="props.playPause || props.controls" class="d-flex gap-1">
            <button
              v-if="props.playPause"
              type="button"
              class="btn-icon btn-sm carousel-control-play-pause"
              :class="[buttonClasses, { paused: !engine.playing.value }]"
              :aria-label="engine.playing.value ? props.pauseLabel : props.playLabel"
              @click="engine.togglePlay"
            >
              <span class="carousel-icon-pause" aria-hidden="true" />
              <span class="carousel-icon-play" aria-hidden="true" />
            </button>
            <template v-if="props.controls">
              <button
                ref="prev"
                type="button"
                class="btn-icon btn-sm"
                :class="buttonClasses"
                :disabled="!engine.canPrev.value || undefined"
                @click="onControl(engine.prev)"
              >
                <span class="carousel-icon-prev" aria-hidden="true" />
                <span class="visually-hidden">{{ props.controlsPrevText }}</span>
              </button>
              <button
                ref="next"
                type="button"
                class="btn-icon btn-sm"
                :class="buttonClasses"
                :disabled="!engine.canNext.value || undefined"
                @click="onControl(engine.next)"
              >
                <span class="carousel-icon-next" aria-hidden="true" />
                <span class="visually-hidden">{{ props.controlsNextText }}</span>
              </button>
            </template>
          </div>
        </div>
      </slot>
    </AfterSlides>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  type CSSProperties,
  type FunctionalComponent,
  nextTick,
  onMounted,
  onUpdated,
  provide,
  ref,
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
import CarouselSlideTrack from './CarouselSlideTrack'

const _props = withDefaults(defineProps<Omit<BCarouselProps, 'modelValue'>>(), {
  auto: false,
  autoplay: false,
  center: false,
  controls: false,
  controlsNextText: 'Next',
  controlsPrevText: 'Previous',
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
  pauseLabel: 'Pause',
  playLabel: 'Play',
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
const prevControl = useTemplateRef<HTMLElement>('prev')
const nextControl = useTemplateRef<HTMLElement>('next')

// The slides in the order they registered. Re-sorted into DOM order after updates; only used when a
// slide is rendered by a wrapper component and so has no render index
const registered = shallowRef<readonly CarouselSlideRegistration[]>([])
const sortRegistered = () => {
  const sorted = registered.value.toSorted((a, b) =>
    sortSlotElementsByPosition(a.el.value, b.el.value),
  )
  if (sorted.some((slide, i) => slide !== registered.value[i])) registered.value = sorted
}
onUpdated(sortRegistered)

// The slides in slot order: the slide track gives each slide in the slot its position during render
const slides = computed<readonly CarouselSlideRegistration[]>(() =>
  registered.value.every((slide) => slide.renderIndex.value !== undefined)
    ? registered.value.toSorted((a, b) => (a.renderIndex.value ?? 0) - (b.renderIndex.value ?? 0))
    : registered.value,
)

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
    if (index === activeIndex.value) return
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
  (value) => engine.setPlaying(value),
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

// Every control is an explicit interaction: it stops autoplay for good (WCAG 2.2.2)
const onControl = (action: () => void) => {
  engine.pauseFromInteraction()
  action()
}
const onIndicator = (index: number) => {
  engine.pauseFromInteraction()
  engine.to(index)
}

// Re-observe once the slides or the layout mode changed and the new DOM is rendered. `slides` also
// changes when keyed slides are swapped for the same number of new ones
watch(
  () => [slides.value, props.fade] as const,
  () =>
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
    registered.value = [...registered.value, slide]
  },
  unregister: (slide) => {
    registered.value = registered.value.filter((item) => item !== slide)
  },
  // Before mount, the slides before this one have registered: enough to find the first slide with a key
  isActive: (slide) => slides.value.indexOf(slide) === renderedIndex.value,
})

// Renders its slot after the slides before it, on the server and in the first client render, so the
// indicators count the slides that registered
const AfterSlides: FunctionalComponent = (_, { slots }) => slots.default?.()

const controlsSlotProps = computed<CarouselControlsSlotProps>(() => ({
  prev: () => onControl(engine.prev),
  next: () => onControl(engine.next),
  to: (index: number) => onIndicator(index),
  cycle: () => engine.setPlaying(true),
  pause: engine.pause,
  togglePlay: engine.togglePlay,
  playing: engine.playing.value,
  index: renderedIndex.value,
  count: slideCount.value,
  canPrev: engine.canPrev.value,
  canNext: engine.canNext.value,
}))

defineExpose({
  next: engine.next,
  prev: engine.prev,
  /** Goes to the slide with this key. Does nothing for an unknown key */
  to: (key: SelectionKey) => {
    const index = indexOfKey(key)
    if (index !== -1) engine.to(index)
  },
  cycle: () => engine.setPlaying(true),
  pause: engine.pause,
  nextWhenVisible: engine.nextWhenVisible,
  playing: engine.playing,
})
</script>
