<template>
  <details
    :id="computedId"
    class="accordion-item"
    :name="parentData?.name.value"
    :open="modelValue"
    :style="computedStyle"
    @toggle="onToggle"
  >
    <summary class="accordion-header" v-bind="props.headerAttrs">
      <slot name="title" :open="modelValue">{{ props.title }}</slot>
      <slot name="icon" :open="modelValue" :props="iconProps">
        <svg
          v-bind="iconProps"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m2 5 6 6 6-6" />
        </svg>
      </slot>
    </summary>
    <div class="accordion-body" v-bind="props.bodyAttrs">
      <slot v-if="renderBody" />
    </div>
  </details>
</template>

<script setup lang="ts">
import { computed, inject, ref, type StyleValue, watch } from 'vue'
import { accordionInjectionKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import type {
  AccordionIconProps,
  BAccordionItemEmits,
  BAccordionItemProps,
  BAccordionItemSlots,
} from '../../types'
import { accordionNoTransitionStyle } from './accordionNoTransitionStyle'

const _props = withDefaults(defineProps<Omit<BAccordionItemProps, 'modelValue'>>(), {
  bodyAttrs: undefined,
  headerAttrs: undefined,
  id: undefined,
  lazy: false,
  noTransition: false,
  title: undefined,
  value: undefined,
})
const props = useDefaults(_props, 'BAccordionItem')
const emit = defineEmits<BAccordionItemEmits>()
defineSlots<BAccordionItemSlots>()

const iconProps: AccordionIconProps = { class: 'accordion-icon', 'aria-hidden': 'true' }

const modelValue = defineModel<Exclude<BAccordionItemProps['modelValue'], undefined>>({
  default: false,
})

const parentData = inject(accordionInjectionKey, null)

const computedId = useId(() => props.id, 'accordion_item')

// Open state in the parent accordion, by this item's key: its `value`, else its id
const parentItem = parentData?.bindItem(computed(() => props.value ?? computedId.value))

if (parentItem) {
  // Synchronous during setup, so the server renders the same `open` attribute as the client
  if (modelValue.value) parentItem.setOpen(true)
  else if (parentItem.open.value) modelValue.value = true

  watch(parentItem.open, (open) => {
    if (open !== modelValue.value) modelValue.value = open
  })
  watch(modelValue, (open) => {
    if (open !== parentItem.open.value) parentItem.setOpen(open)
  })
}

// The native `toggle` event covers every browser-driven change: clicks, keyboard, find-in-page,
// fragment navigation and `name` exclusivity closing a sibling
const onToggle = (event: Event) => {
  const { open } = event.currentTarget as HTMLDetailsElement
  if (open !== modelValue.value) modelValue.value = open
  emit('toggle', event as ToggleEvent)
}

const hasOpened = ref(modelValue.value)
watch(modelValue, (open) => {
  if (open) hasOpened.value = true
})
const renderBody = computed(
  () => !(props.lazy || parentData?.lazy.value) || hasOpened.value || modelValue.value,
)

const computedStyle = computed<StyleValue>(() =>
  props.noTransition ? accordionNoTransitionStyle : undefined,
)
</script>
