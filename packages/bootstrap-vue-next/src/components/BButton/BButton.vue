<template>
  <component
    :is="computedTag"
    ref="element"
    class="btn"
    v-bind="linkProps"
    :class="computedClasses"
    :aria-disabled="computedAriaDisabled"
    :aria-pressed="isToggle ? pressedValue : null"
    :autocomplete="isToggle ? 'off' : null"
    :disabled="isButton ? props.disabled : null"
    :href="isDisabledAnchor ? undefined : props.href"
    :tabindex="isDisabledAnchor ? '-1' : undefined"
    :rel="computedLink ? props.rel : null"
    :role="nonStandardTag || computedLink ? 'button' : null"
    :target="computedLink ? props.target : null"
    :type="isButton ? props.type : null"
    :to="!isButton ? props.to : null"
    @click="clicked"
  >
    <slot v-if="props.loading" name="loading">
      <template v-if="!props.loadingFill">
        {{ props.loadingText }}
      </template>
      <!-- Outside the spinner slot, so a custom spinner keeps the button's accessible name -->
      <span v-else class="visually-hidden">{{ props.loadingText }}</span>
      <slot name="loading-spinner" :props="spinnerProps">
        <BSpinner v-bind="spinnerProps" />
      </slot>
    </slot>
    <slot v-else />
  </component>
</template>

<script setup lang="ts">
import { resolvePartColor, useButtonThemeClasses } from '../../composables/useThemeClasses'
import { computed, inject, useTemplateRef } from 'vue'
import BSpinner from '../BSpinner/BSpinner.vue'
import { useBLinkHelper } from '../../composables/useBLinkHelper'
import BLink from '../BLink/BLink.vue'
import { useLinkClasses } from '../../composables/useLinkClasses'
import { onKeyStroke } from '@vueuse/core'
import { useDefaults } from '../../composables/useDefaults'
import { inputGroupKey } from '../../utils/keys'
import type { BButtonEmits, BButtonProps, BButtonSlots, ButtonSpinnerProps } from '../../types'

const _props = withDefaults(defineProps<Omit<BButtonProps, 'pressed'>>(), {
  loading: false,
  loadingFill: false,
  loadingText: 'Loading...',
  pill: false,
  size: undefined,
  styled: false,
  squared: false,
  tag: 'button',
  type: 'button',
  // Link props
  active: false, // Why is this active: false?
  variant: 'solid',
  // All others use defaults
  activeClass: undefined,
  disabled: undefined,
  exactActiveClass: undefined,
  hoverLift: false,
  stretched: false,
  href: undefined,
  icon: false,
  opacity: undefined,
  rel: undefined,
  replace: undefined,
  routerComponentName: undefined,
  target: undefined,
  to: undefined,
  underline: undefined,
  // End link props
  color: undefined,
})
const props = useDefaults(_props, 'BButton')
const computedColor = computed(() => resolvePartColor(props.color, { theme: 'secondary' }))
const emit = defineEmits<BButtonEmits>()
defineSlots<BButtonSlots>()

const spinnerProps = computed<ButtonSpinnerProps>(() => ({
  small: props.size !== 'lg',
}))

const element = useTemplateRef<HTMLButtonElement | null>('element')

const pressedValue = defineModel<BButtonProps['pressed']>('pressed', { default: undefined })

const { computedLink, computedLinkProps } = useBLinkHelper(props, [
  'activeClass',
  'exactActiveClass',
  'hoverLift',
  'replace',
  'routerComponentName',
  'prefetch',
  'prefetchOn',
  'prefetchedClass',
])

const isToggle = computed(() => typeof pressedValue.value === 'boolean')
const isButton = computed(
  () => props.tag === 'button' && props.href === undefined && props.to === undefined,
)
const isBLink = computed(() => props.to !== undefined)
const nonStandardTag = computed(() => (props.href !== undefined ? false : !isButton.value))

const linkProps = computed(() => (isBLink.value ? computedLinkProps.value : []))
// A disabled link button drops its `href` and leaves the tab order, as `BLink` and Bootstrap's
// disabled link buttons do
const isDisabledAnchor = computed(() => !!props.disabled && !isBLink.value && !!props.href)
const computedAriaDisabled = computed(() => {
  if (isDisabledAnchor.value) return true

  return nonStandardTag.value ? props.disabled : null
})

const variantIsLinkType = computed(() => props.variant === 'link')
const { classes: linkValueClasses } = useLinkClasses(
  computed(() => ({
    ...(variantIsLinkType.value
      ? {
          icon: props.icon,
          opacity: props.opacity,
          underline: props.underline,
          color: {
            theme: null,
            bg: computedColor.value.bg,
            fg: computedColor.value.fg,
          },
        }
      : undefined),
  })),
)
const { classes: buttonThemeClasses } = useButtonThemeClasses(
  computed(() => ({ ...computedColor.value, variant: props.variant, styled: props.styled })),
)
// Bootstrap v6 stacks a button inside an input group with `.input-group-btn`
const inInputGroup = inject(inputGroupKey, false)

const computedClasses = computed(() => [
  variantIsLinkType.value === true && computedLink.value === false
    ? linkValueClasses.value
    : undefined,
  buttonThemeClasses.value,
  {
    [`btn-${props.size}`]: props.size !== undefined,
    'input-group-btn': inInputGroup,
    active: props.active || pressedValue.value,
    // With `to`, `BLink` renders the button and adds the class
    'hover-lift': props.hoverLift && !isBLink.value,
    'rounded-pill': props.pill,
    'rounded-0': props.squared,
    disabled: props.disabled,
  },
])

const computedTag = computed(() => (isBLink.value ? BLink : props.href ? 'a' : props.tag))

const clicked = (e: Readonly<MouseEvent>): void => {
  if (props.disabled) {
    e.preventDefault()
    e.stopPropagation()
    return
  }
  emit('click', e)
  if (isToggle.value) pressedValue.value = !pressedValue.value
}

onKeyStroke(
  [' ', 'enter'],
  (e) => {
    if (props.href === '#') {
      e.preventDefault()
      element.value?.click()
    }
  },
  { target: element },
)
</script>
