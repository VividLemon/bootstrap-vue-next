<template>
  <div :id="computedId" class="accordion" :class="computedClasses" :style="computedStyle">
    <slot />
  </div>
</template>

<script setup lang="ts" generic="Free extends boolean = false">
import { computed, provide, type StyleValue, toRef, watch } from 'vue'
import { accordionInjectionKey } from '../../utils/keys'
import { useId } from '../../composables/useId'
import { useDefaults } from '../../composables/useDefaults'
import { useThemeClasses } from '../../composables/useThemeClasses'
import type {
  AccordionModelValue,
  BAccordionProps,
  BAccordionSlots,
  SelectionKey,
} from '../../types'
import { isReadOnlyArray } from '../../utils/object'
import { accordionNoTransitionStyle } from './accordionNoTransitionStyle'

const _props = withDefaults(defineProps<Omit<BAccordionProps<Free>, 'modelValue'>>(), {
  color: undefined,
  flush: false,
  // The default is `false`; `Free` only narrows the `v-model` type
  free: false as never,
  gap: false,
  id: undefined,
  lazy: false,
  name: undefined,
  noTransition: false,
  size: undefined,
})
const props = useDefaults(_props, 'BAccordion')
defineSlots<BAccordionSlots>()

const modelValue = defineModel<AccordionModelValue<Free> | undefined>({
  default: undefined,
})

const computedId = useId(() => props.id, 'accordion')

// Items sharing a `name` are exclusive natively ("one open"); `free` omits it ("always open")
const computedName = computed(() => (props.free ? undefined : (props.name ?? computedId.value)))

const { classes: colorClasses } = useThemeClasses(() => ({ theme: props.color?.theme }))

const computedClasses = computed(() => [
  colorClasses.value,
  {
    'accordion-flush': props.flush,
    'accordion-gap': props.gap,
    [`accordion-${props.size}`]: !!props.size,
  },
])

const computedStyle = computed<StyleValue>(() =>
  props.noTransition ? accordionNoTransitionStyle : undefined,
)

// The keys of the open items. Without `free` at most one item is open, so an array model opens only
// its first key
const openKeys = computed<readonly SelectionKey[]>(() => {
  const value: SelectionKey | readonly SelectionKey[] | undefined = modelValue.value
  const keys = value === undefined ? [] : isReadOnlyArray(value) ? value : [value]
  return props.free ? keys : keys.slice(0, 1)
})

// With no open item the model is `[]` with `free`, else `undefined`
const setOpenKeys = (keys: readonly SelectionKey[]) => {
  modelValue.value = (props.free ? keys : keys[0]) as AccordionModelValue<Free> | undefined
}

// Keeps the model in the shape that `free` calls for: an array with it, one key without it
watch(
  [() => props.free, modelValue],
  ([free, value]) => {
    if (value === undefined) return
    if (free !== isReadOnlyArray(value)) setOpenKeys(openKeys.value)
  },
  { immediate: true },
)

provide(accordionInjectionKey, {
  name: computedName,
  lazy: toRef(() => props.lazy),
  bindItem: (key) => ({
    open: computed(() => openKeys.value.includes(key.value)),
    setOpen: (open) => {
      if (open === openKeys.value.includes(key.value)) return
      setOpenKeys(
        open
          ? props.free
            ? [...openKeys.value, key.value]
            : [key.value]
          : openKeys.value.filter((item) => item !== key.value),
      )
    },
  }),
})
</script>
