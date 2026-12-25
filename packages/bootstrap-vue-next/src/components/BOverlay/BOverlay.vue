<template>
  <ConditionalWrapper
    :tag="props.wrapTag"
    class="b-overlay-wrap position-relative"
    :aria-busy="computedAriaBusy"
    :skip="props.noWrap"
  >
    <slot />
    <component
      :is="props.overlayTag"
      v-if="isActive"
      ref="element"
      class="b-overlay"
      :class="overlayClasses"
      :style="overlayStyles"
      @click="emit('click', $event)"
    >
      <div class="position-absolute" :class="blurClasses" :style="blurStyles" />

      <div class="position-absolute" :style="spinWrapperStyles">
        <slot name="overlay" :props="spinnerProps">
          <BSpinner v-if="!props.noSpinner" v-bind="spinnerProps" />
        </slot>
      </div>
    </component>
  </ConditionalWrapper>
</template>

<script setup lang="ts">
import { resolvePartColor, useThemeClasses } from '../../composables/useThemeClasses'
import { computed, type EmitFn, useTemplateRef } from 'vue'
import { useDefaults } from '../../composables/useDefaults'
import BSpinner from '../BSpinner/BSpinner.vue'
import ConditionalWrapper from '../ConditionalWrapper.vue'
import { useRadiusElementClasses } from '../../composables/useRadiusElementClasses'
import { useCssTransition } from '../../composables/useCssTransition'
import { useId } from '../../composables/useId'
import { useShowHide } from '../../composables/useShowHide'
import type { BOverlayEmits, BOverlayProps, BOverlaySlots, OverlaySpinnerProps } from '../../types'

const _props = withDefaults(defineProps<BOverlayProps>(), {
  bgCss: undefined,
  blur: '2px',
  fixed: false,
  noCenter: false,
  noTransition: false,
  noSpinner: false,
  noWrap: false,
  opacity: 0.85,
  overlayTag: 'div',
  show: false,
  spinner: undefined,
  wrapTag: 'div',
  zIndex: 10,
  // RadiusElementExtendables props
  rounded: false,
  roundedSides: undefined,
  // End RadiusElementExtendables props
  color: undefined,
})
const props = useDefaults(_props, 'BOverlay')
const computedColor = computed(() => resolvePartColor(props.color, { bg: 'body' }))
const emit = defineEmits<BOverlayEmits>()
defineSlots<BOverlaySlots>()

const positionStyles = { top: 0, left: 0, bottom: 0, right: 0 } as const

const element = useTemplateRef<HTMLElement | null>('element')
const computedId = useId(undefined, 'overlay')

// `useShowHide` takes its requests from a model. The overlay has no `v-model`: its model is the
// `show` prop, read-only. Initially `true` renders the overlay at once (also on the server),
// later changes fade it in and out. Nothing but `show` can show or hide an overlay, so the
// composable's write-back always matches the prop and has nothing to do
const showModel = computed({
  get: () => props.show,
  set: () => {},
})

// Bootstrap v6 fades with `.fade` + `.show` and waits for the transition before `shown` /
// `hidden`. The overlay emits only those two: it is not dismissable, so it has no cancelable
// `show` / `hide`
const { run } = useCssTransition(element)
// `isActive`: mounted from the start of a show until `hidden`, so the fade-out can run
const { visible, isActive, instant } = useShowHide(
  {
    modelValue: showModel,
    props: {},
    emit: ((name: string) => {
      if (name === 'shown') emit('shown')
      else if (name === 'hidden') emit('hidden')
    }) as EmitFn,
    element,
    id: computedId,
  },
  { transition: () => run() },
)

const { classes: radiusElementClasses } = useRadiusElementClasses(
  computed(() => ({
    rounded: props.rounded,
    roundedSides: props.roundedSides,
  })),
)

const computedAriaBusy = computed(() => (props.show ? true : null))

const spinnerProps = computed<OverlaySpinnerProps>(() => ({
  type: props.spinner?.type ?? 'border',
  color: props.spinner?.color,
  small: props.spinner?.small ?? false,
}))

const overlayStyles = computed(() => ({
  ...positionStyles,
  zIndex: props.zIndex || 10,
}))

const overlayClasses = computed(() => ({
  // v6 has no `fade-instant`: `noTransition` (and the first render of an initially shown
  // overlay) leaves `.fade` off, so nothing transitions
  fade: !props.noTransition && !instant.value,
  show: visible.value,
  'position-absolute': !props.noWrap || !props.fixed,
  'position-fixed': props.noWrap && props.fixed,
}))

const { classes: colorClasses } = useThemeClasses(
  computed(() => ({
    bg: computedColor.value.bg !== null && !props.bgCss ? computedColor.value.bg : null,
  })),
)
const blurClasses = computed(() => [colorClasses.value, radiusElementClasses.value])

const blurStyles = computed(() => ({
  ...positionStyles,
  opacity: props.opacity,
  backgroundColor: props.bgCss || undefined,
  backdropFilter:
    props.blur &&
    !props.bgCss &&
    (computedColor.value.bg === 'white' || computedColor.value.bg === 'transparent')
      ? `blur(${props.blur})`
      : undefined,
}))

const spinWrapperStyles = computed(() =>
  props.noCenter
    ? positionStyles
    : {
        top: '50%',
        left: '50%',
        transform: 'translateX(-50%) translateY(-50%)',
      },
)
</script>
