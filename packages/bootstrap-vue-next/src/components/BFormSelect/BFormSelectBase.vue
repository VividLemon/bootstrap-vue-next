<template>
  <select
    :id="computedId"
    ref="input"
    v-model="localValue"
    :class="computedClasses"
    :name="props.name"
    :form="props.form || undefined"
    :multiple="props.multiple || undefined"
    :size="computedSelectSize"
    :disabled="isDisabled"
    :required="props.required || undefined"
    :aria-required="props.required || undefined"
    :aria-invalid="computedAriaInvalid"
  >
    <slot name="first" />
    <template v-for="(entry, index) in entries" :key="index">
      <BFormSelectOptionGroup
        v-if="entry.group"
        :label="entry.group.label"
        :options="entry.group.options"
        :fields="props.fields"
      >
        <template #option="slotProps">
          <slot name="option" v-bind="slotProps">
            {{ slotProps.option.text }}
          </slot>
        </template>
      </BFormSelectOptionGroup>
      <BFormSelectOption v-else v-bind="toOptionAttrs(entry.option, optionFields)">
        <slot name="option" :option="entry.option" :index="index">
          {{ entry.option.text }}
        </slot>
      </BFormSelectOption>
    </template>
    <slot />
  </select>
</template>

<script setup lang="ts">
import { useGroupMerged } from '../../composables/useGroup'
import type { BFormSelectBaseProps, BFormSelectExposes, BFormSelectSlots } from '../../types'
import { computed, provide, readonly, useTemplateRef } from 'vue'
import BFormSelectOption from './BFormSelectOption.vue'
import BFormSelectOptionGroup from './BFormSelectOptionGroup.vue'
import { useAriaInvalid } from '../../composables/useAriaInvalid'
import { useNativeInvalid } from '../../composables/useNativeInvalid'
import { useFocus, useToNumber } from '@vueuse/core'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { useStateClass } from '../../composables/useStateClass'
import {
  resolveOptionFields,
  toFormOption,
  toOptionAttrs,
  useFormSelect,
} from '../../composables/useFormSelect'
import { formSelectKey } from '../../utils/keys'

/**
 * Base component for BFormSelect - non-generic implementation using useDefaults.
 * Renders a select element with normalized options and option groups.
 * Supports both simple options and complex grouped options.
 */
const _props = withDefaults(defineProps<Omit<BFormSelectBaseProps, 'modelValue'>>(), {
  fields: undefined,
  ariaInvalid: undefined,
  autofocus: false,
  disabled: false,
  form: undefined,
  id: undefined,
  multiple: false,
  name: undefined,
  options: () => [],
  required: false,
  selectSize: 0,
  size: undefined,
  state: undefined,
})
const props = useDefaults(_props, 'BFormSelect')
const optionFields = computed(() => resolveOptionFields(props.fields))
defineSlots<BFormSelectSlots>()

const modelValue = defineModel<BFormSelectBaseProps['modelValue']>({
  default: '',
})

const computedId = useId(() => props.id, 'input')

const { disabled: isDisabled } = useGroupMerged(props)

const selectSizeNumber = useToNumber(() => props.selectSize)

const { stateClass } = useStateClass(() => props.state)

const input = useTemplateRef('input')

const { focused } = useFocus(input, {
  initialValue: props.autofocus,
})

const computedClasses = computed(() => [
  stateClass.value,
  'form-control',
  {
    [`form-control-${props.size}`]: props.size !== undefined,
  },
])

const computedSelectSize = computed(() =>
  selectSizeNumber.value > 0 ? selectSizeNumber.value : undefined,
)

const { ariaInvalid: computedAriaInvalid } = useAriaInvalid(
  () => props.ariaInvalid,
  () => props.state,
  useNativeInvalid(input),
)

const { normalizedOptions, isComplex } = useFormSelect(() => props.options, optionFields)

const entries = computed(() =>
  normalizedOptions.value.map((entry) =>
    isComplex(entry)
      ? { group: entry, option: undefined }
      : { group: undefined, option: toFormOption(entry) },
  ),
)

const localValue = computed({
  get: () => modelValue.value,
  set: (newValue) => {
    modelValue.value = newValue
  },
})

// Provide the current model value for child components to inject
provide(formSelectKey, {
  multiple: computed(() => props.multiple),
  modelValue: readonly(localValue),
})

defineExpose({
  blur: () => {
    focused.value = false
  },
  element: input,
  focus: () => {
    focused.value = true
  },
} satisfies BFormSelectExposes)
</script>
