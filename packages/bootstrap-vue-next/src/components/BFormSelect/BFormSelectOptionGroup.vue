<template>
  <optgroup :label="props.label">
    <slot name="first" />
    <BFormSelectOption
      v-for="(option, index) in normalizedOptions"
      :key="index"
      v-bind="{ ...$attrs, ...toOptionAttrs(option, optionFields) }"
    >
      <slot name="option" :option="option as FormOption<Options[number]>" :index="index">
        {{ option.text }}
      </slot>
    </BFormSelectOption>
    <slot />
  </optgroup>
</template>

<script setup lang="ts" generic="Options extends readonly unknown[] = readonly unknown[]">
import { computed } from 'vue'
import BFormSelectOption from './BFormSelectOption.vue'
import { useDefaults } from '../../composables/useDefaults'
import {
  resolveOptionFields,
  toFormOption,
  toOptionAttrs,
  useFormSelect,
} from '../../composables/useFormSelect'
import type {
  BFormSelectOptionGroupProps,
  BFormSelectOptionGroupSlots,
  FormOption,
  SelectOption,
} from '../../types'

const _props = withDefaults(defineProps<BFormSelectOptionGroupProps<Options>>(), {
  fields: undefined,
  label: undefined,
  options: () => [] as unknown as Options,
})
const props = useDefaults<BFormSelectOptionGroupProps<Options>>(_props, 'BFormSelectOptionGroup')
const optionFields = computed(() => resolveOptionFields(props.fields))
defineSlots<BFormSelectOptionGroupSlots<Options[number]>>()

// The form select context is injected by BFormSelectOption components automatically
// We don't need to handle the selected value here since each BFormSelectOption
// will inject the context directly

const { normalizedOptions: rawOptions } = useFormSelect(() => props.options ?? [], optionFields)
// An `<optgroup>` can't hold another group, so every entry is a plain option
const normalizedOptions = computed(() =>
  rawOptions.value.map((option) => toFormOption(option as SelectOption)),
)
</script>
