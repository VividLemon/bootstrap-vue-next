<template>
  <div v-if="props.overflow" class="stepper-overflow">
    <component :is="props.tag" class="stepper" :class="computedClasses" v-bind="$attrs">
      <slot />
    </component>
  </div>
  <component :is="props.tag" v-else class="stepper" :class="computedClasses" v-bind="$attrs">
    <slot />
  </component>
</template>

<script setup lang="ts">
import { computed, onMounted, onUpdated, provide, shallowRef } from 'vue'
import { unrefElement } from '@vueuse/core'
import { type StepperItemElement, stepperInjectionKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import { sortSlotElementsByPosition } from '../../utils/dom'
import type { BStepperProps, BStepperSlots } from '../../types'

defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(defineProps<Omit<BStepperProps, 'modelValue'>>(), {
  horizontal: false,
  overflow: false,
  tag: 'ol',
})
const props = useDefaults(_props, 'BStepper')
defineSlots<BStepperSlots>()

const modelValue = defineModel<BStepperProps['modelValue']>({
  default: undefined,
})

const computedClasses = computed(() => ({
  'stepper-horizontal': props.horizontal === true,
  [`${props.horizontal}:stepper-horizontal`]: typeof props.horizontal === 'string',
}))

// Registration order is setup order, which matches the render order on the server and the client.
// A `v-for` reorder, or an item added between others, registers out of place: after mount and
// every update the list is re-sorted by DOM position so each item's index is its place in the list
const items = shallowRef<readonly StepperItemElement[]>([])

const sortItems = () => {
  const sorted = [...items.value].sort((a, b) =>
    sortSlotElementsByPosition(unrefElement(a) ?? null, unrefElement(b) ?? null),
  )
  if (sorted.some((item, i) => item !== items.value[i])) items.value = sorted
}
onMounted(sortItems)
onUpdated(sortItems)

provide(stepperInjectionKey, (item) => {
  items.value = [...items.value, item]
  const index = computed(() => items.value.indexOf(item))
  return {
    // Bootstrap marks every completed step and the current one `.active`
    active: computed(
      () => modelValue.value !== undefined && index.value !== -1 && index.value <= modelValue.value,
    ),
    current: computed(() => modelValue.value !== undefined && index.value === modelValue.value),
    unregister: () => {
      items.value = items.value.filter((other) => other !== item)
    },
  }
})
</script>
