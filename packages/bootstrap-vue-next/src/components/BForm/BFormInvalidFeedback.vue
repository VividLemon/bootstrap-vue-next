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
import type { BFormInvalidFeedbackProps, BFormInvalidFeedbackSlots } from '../../types'

const _props = withDefaults(defineProps<BFormInvalidFeedbackProps>(), {
  ariaLive: undefined,
  forceShow: false,
  id: undefined,
  role: undefined,
  state: undefined,
  tag: 'div',
  text: undefined,
  tooltip: false,
})
const props = useDefaults(_props, 'BFormInvalidFeedback')
defineSlots<BFormInvalidFeedbackSlots>()

const computedShow = computed(() => props.forceShow || props.state === false)

// Inside a BInputGroup, v6 `.input-group-ignore` keeps this out of the joined border radii
const inInputGroup = inject(inputGroupKey, false)

const computedClasses = computed(() => ({
  'd-block': computedShow.value,
  'input-group-ignore': inInputGroup,
  'invalid-feedback': !props.tooltip,
  'tooltip invalid-tooltip': props.tooltip,
}))
</script>
