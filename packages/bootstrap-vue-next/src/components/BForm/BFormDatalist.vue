<template>
  <BFormDatalistBase v-bind="forwardedProps" :options="normalizedOptions as any">
    <!-- Forward all slots -->
    <template v-if="slots.input" #input="slotProps">
      <slot name="input" v-bind="slotProps" />
    </template>

    <template #first>
      <slot name="first" />
    </template>

    <template #option="slotProps">
      <slot name="option" v-bind="slotProps as FormOptionSlotScope<SlotItem, SlotValueKey>" />
    </template>

    <slot />
  </BFormDatalistBase>
</template>

<script
  setup
  lang="ts"
  generic="
    Item = Record<string, unknown> | string | number | boolean,
    ValueKey extends (Item extends Record<string, unknown> ? keyof Item : string) =
      Item extends Record<string, unknown> ? keyof Item : never
  "
>
import { useDefaults } from '../../composables/useDefaults'
import { resolveOptionFields } from '../../composables/useFormSelect'
import { getField } from '../../utils/object'
import { computed } from 'vue'
import BFormDatalistBase from './BFormDatalistBase.vue'
import type {
  BFormDatalistProps,
  BFormDatalistSlots,
  FormOptionSlotScope,
  GroupedOptionFields,
  SelectOption,
} from '../../types'

/**
 * Type-safe wrapper component for BFormDatalist.
 * Provides generic type safety for options and field names.
 * Normalizes typed options and forwards to BFormDatalistBase for rendering.
 * Supports both complex objects and simple scalar types (string, number).
 */
const _props = withDefaults(defineProps<BFormDatalistProps<Item, ValueKey>>(), {
  fields: undefined,
  disabled: false,
  id: undefined,
  options: () => [],
})
const props = useDefaults(_props, 'BFormDatalist')
// ValueKey is a key of Item, which may not be a string; the fields hold plain key names at runtime
const optionFields = computed(() =>
  resolveOptionFields(props.fields as GroupedOptionFields | undefined),
)
// Number and boolean items are rendered as strings (see `normalizedOptions`)
type SlotItem = Item extends number | boolean ? string : Item
// Without `fields.value`, `ValueKey` isn't inferred: it is `never` or its default, every key of Item
type SlotValueKey = [ValueKey] extends [never]
  ? 'value'
  : [keyof Item] extends [ValueKey]
    ? 'value'
    : ValueKey
const slots = defineSlots<BFormDatalistSlots<SlotItem, SlotValueKey>>()

// Type-safe normalization of options
const normalizedOptions = computed(() =>
  props.options.map((el) => {
    if (typeof el === 'string') {
      return el
    }
    if (typeof el === 'number') {
      return String(el)
    }
    if (typeof el === 'boolean') {
      return String(el)
    }
    return {
      ...(el as Record<string, unknown>),
      value: getField(el as object, optionFields.value.valueField),
      text: (getField(el as object, optionFields.value.textField) as string | undefined) ?? '',
      disabled:
        (getField(el as object, optionFields.value.disabledField) as boolean | undefined) ?? false,
    } as SelectOption
  }),
)

// Forward all props except options (which we normalize). `fields` is empty: unset, the base would read
// the field names of the global defaults a second time
const forwardedProps = computed(() => ({
  disabled: props.disabled,
  fields: {},
  id: props.id,
}))
</script>
