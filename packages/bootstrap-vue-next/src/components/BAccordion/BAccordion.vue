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
import type { AccordionModelValue, BAccordionProps, BAccordionSlots } from '../../types'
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

// The open ids. Without `free` at most one item is open, so an array model opens only its first id
const openIds = computed<readonly string[]>(() => {
  const value: string | readonly string[] | undefined = modelValue.value
  const ids = value === undefined ? [] : isReadOnlyArray(value) ? value : [value]
  return props.free ? ids : ids.slice(0, 1)
})

const setOpenIds = (ids: readonly string[]) => {
  const next = props.free ? ids : ids[0]
  modelValue.value = (ids.length > 0 ? next : undefined) as AccordionModelValue<Free> | undefined
}

// Keeps the model in the shape that `free` calls for: an array with it, one id without it
watch(
  [() => props.free, modelValue],
  ([free, value]) => {
    if (value === undefined) return
    if (free !== isReadOnlyArray(value)) setOpenIds(openIds.value)
  },
  { immediate: true },
)

provide(accordionInjectionKey, {
  name: computedName,
  lazy: toRef(() => props.lazy),
  bindItem: (id) => ({
    open: computed(() => openIds.value.includes(id.value)),
    setOpen: (open) => {
      if (open === openIds.value.includes(id.value)) return
      setOpenIds(
        open
          ? props.free
            ? [...openIds.value, id.value]
            : [id.value]
          : openIds.value.filter((item) => item !== id.value),
      )
    },
  }),
})
</script>
