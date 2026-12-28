<template>
  <component
    :is="computedTag"
    ref="rootRef"
    class="stepper-item"
    :class="computedClasses"
    :aria-current="isCurrent ? 'step' : undefined"
    v-bind="computedTagAttrs"
    @click="onClick"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
import {
  type ComponentPublicInstance,
  computed,
  inject,
  onBeforeUnmount,
  useTemplateRef,
} from 'vue'
import BLink from '../BLink/BLink.vue'
import { stepperInjectionKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import { useThemeClasses } from '../../composables/useThemeClasses'
import type { BStepperItemEmits, BStepperItemProps, BStepperItemSlots } from '../../types'

const _props = withDefaults(defineProps<BStepperItemProps>(), {
  active: undefined,
  button: false,
  color: undefined,
  current: undefined,
  disabled: false,
  href: undefined,
  tag: 'li',
  to: undefined,
})
const props = useDefaults(_props, 'BStepperItem')
const emit = defineEmits<BStepperItemEmits>()
defineSlots<BStepperItemSlots>()

const rootRef = useTemplateRef<HTMLElement | ComponentPublicInstance>('rootRef')

// The stepper derives this item's state from its place in the list and the stepper's `v-model`
const stepper = inject(stepperInjectionKey, null)
const registration = stepper?.register(rootRef)
onBeforeUnmount(() => registration?.unregister())

const index = computed(() => registration?.index.value ?? -1)
const currentIndex = computed(() => stepper?.currentIndex.value)

const isActive = computed(
  () =>
    // Bootstrap marks every completed step and the current one `.active`
    props.active ??
    (currentIndex.value !== undefined && index.value !== -1 && index.value <= currentIndex.value),
)
const isCurrent = computed(
  () => props.current ?? (index.value !== -1 && index.value === currentIndex.value),
)

const isLink = computed(() => !props.button && (!!props.href || props.to !== undefined))
const isInteractive = computed(() => props.button || isLink.value)

const computedTag = computed(() => (props.button ? 'button' : isLink.value ? BLink : props.tag))

const computedTagAttrs = computed(() =>
  props.button
    ? { type: 'button', disabled: props.disabled || undefined }
    : isLink.value
      ? { href: props.href, to: props.to, disabled: props.disabled || undefined }
      : {},
)

const { classes: colorClasses } = useThemeClasses(() => ({ theme: props.color?.theme }))

const computedClasses = computed(() => [
  colorClasses.value,
  {
    active: isActive.value,
    // Bootstrap has no button reset for stepper items; utilities strip the native button look
    'p-0 border-0 bg-transparent text-start fg-body': props.button,
  },
])

const onClick = (event: MouseEvent) => {
  if (!isInteractive.value || props.disabled) return
  emit('click', event)
}
</script>
