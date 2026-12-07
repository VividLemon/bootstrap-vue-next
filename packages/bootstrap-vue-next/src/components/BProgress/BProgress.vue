<template>
  <div v-if="slots.default" class="progress-stacked" :style="{ height: props.height }">
    <slot />
  </div>
  <div
    v-else
    class="progress"
    role="progressbar"
    :style="{ height: props.height }"
    :aria-label="props.ariaLabel"
    :aria-valuenow="props.value"
    aria-valuemin="0"
    :aria-valuemax="props.max"
  >
    <BProgressBar
      :animated="props.animated"
      :max="props.max"
      :precision="props.precision"
      :show-progress="props.showProgress"
      :show-value="props.showValue"
      :striped="props.striped"
      :value="props.value"
      :color="props.color"
    />
  </div>
</template>

<script setup lang="ts">
import BProgressBar from './BProgressBar.vue'
import { provide, toRef, useSlots } from 'vue'
import { progressInjectionKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import type { BProgressProps, BProgressSlots } from '../../types'

const _props = withDefaults(defineProps<BProgressProps>(), {
  ariaLabel: undefined,
  color: undefined,
  height: undefined,
  // BProgressBar props
  animated: undefined,
  max: 100,
  precision: undefined,
  showProgress: undefined,
  showValue: undefined,
  striped: undefined,
  value: undefined,
  // End BProgressBar props
})
const props = useDefaults(_props, 'BProgress')
defineSlots<BProgressSlots>()
// Several bars: v6 `.progress-stacked`, where each bar is its own `.progress` progressbar
const slots = useSlots()

provide(progressInjectionKey, {
  animated: toRef(() => props.animated),
  max: toRef(() => props.max),
  showProgress: toRef(() => props.showProgress),
  showValue: toRef(() => props.showValue),
  striped: toRef(() => props.striped),
  stacked: toRef(() => !!slots.default),
})
</script>
