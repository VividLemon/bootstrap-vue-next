<template>
  <component
    :is="props.tag"
    :id="props.id"
    :role="props.role"
    :aria-live="props.ariaLive"
    :aria-atomic="props.ariaLive ? true : undefined"
    :class="computedClasses"
  >
    <slot>
      {{ props.text }}
    </slot>
  </component>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { inputGroupKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import type { BFormValidFeedbackProps, BFormValidFeedbackSlots } from '../../types'

const _props = withDefaults(defineProps<BFormValidFeedbackProps>(), {
  ariaLive: undefined,
  forceShow: false,
  id: undefined,
  role: undefined,
  state: undefined,
  tag: 'div',
  text: undefined,
  tooltip: false,
})
const props = useDefaults(_props, 'BFormValidFeedback')
defineSlots<BFormValidFeedbackSlots>()

const computedShow = computed(() => props.forceShow === true || props.state === true)

// Inside a BInputGroup, v6 `.input-group-ignore` keeps this out of the joined border radii
const inInputGroup = inject(inputGroupKey, false)

const computedClasses = computed(() => ({
  'd-block': computedShow.value,
  'input-group-ignore': inInputGroup,
  'valid-feedback': !props.tooltip,
  'tooltip valid-tooltip': props.tooltip,
}))
</script>
