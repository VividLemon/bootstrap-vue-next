<template>
  <DatalistRoot :id="computedId" :class="{ 'input-group-ignore': inInputGroup }">
    <template v-if="slots.input" #input>
      <slot name="input" :props="inputProps" />
    </template>
    <slot name="first" />
    <BFormSelectOption
      v-for="(option, index) in slotOptions"
      :key="index"
      v-bind="toOptionAttrs(option, optionFields)"
    >
      <slot name="option" :option="option" :index="index">
        {{ option.text }}
      </slot>
    </BFormSelectOption>
    <slot />
  </DatalistRoot>
</template>

<script setup lang="ts">
import type { BFormDatalistBaseProps, BFormDatalistSlots, DatalistInputProps } from '../../types'
import { computed, type FunctionalComponent, h, inject } from 'vue'
import { inputGroupKey } from '../../utils/keys'
import BFormSelectOption from '../BFormSelect/BFormSelectOption.vue'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import {
  resolveOptionFields,
  toFormOption,
  toOptionAttrs,
  useFormSelect,
} from '../../composables/useFormSelect'

/**
 * Base component for BFormDatalist - non-generic implementation using useDefaults.
 * Renders a datalist element with normalized options.
 * Filters out complex/grouped options as datalist doesn't support them.
 */
const _props = withDefaults(defineProps<BFormDatalistBaseProps>(), {
  fields: undefined,
  disabled: false,
  id: undefined,
  options: () => [],
})
const props = useDefaults(_props, 'BFormDatalist')
const optionFields = computed(() => resolveOptionFields(props.fields))
const slots = defineSlots<BFormDatalistSlots>()

const computedId = useId(() => props.id, 'datalist')
const inputProps = computed<DatalistInputProps>(() => ({ list: computedId.value }))

const { normalizedOptions, isComplex } = useFormSelect(() => props.options, optionFields)

const slotOptions = computed(() =>
  // Datalist doesn't support complex options
  normalizedOptions.value.flatMap((option) => (isComplex(option) ? [] : [toFormOption(option)])),
)

// Inside a BInputGroup, v6 `.input-group-ignore` keeps this out of the joined border radii
const inInputGroup = inject(inputGroupKey, false)

// The `input` slot goes before the `<datalist>`, without a wrapper. Without the slot, the
// `<datalist>` stays the only root, so `$el` and directives keep working
const DatalistRoot: FunctionalComponent = (_, { attrs, slots: rootSlots }) => {
  const datalist = h('datalist', attrs, rootSlots.default?.())
  return rootSlots.input ? [rootSlots.input(), datalist] : datalist
}
DatalistRoot.inheritAttrs = false
</script>
