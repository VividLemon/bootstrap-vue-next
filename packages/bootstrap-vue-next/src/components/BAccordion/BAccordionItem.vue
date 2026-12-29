<template>
  <details
    :id="computedId"
    class="accordion-item"
    :name="parentData?.name.value"
    :style="computedStyle"
    :open="parentItem ? parentItem.open.value : props.open"
    @toggle="onToggle"
  >
    <summary class="accordion-header" v-bind="props.headerAttrs">
      <slot name="title" :visible="visible">{{ props.title }}</slot>
      <slot name="icon" :visible="visible" :props="iconProps">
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
import { computed, inject, nextTick, ref, type StyleValue, watch } from 'vue'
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

const _props = withDefaults(defineProps<BAccordionItemProps>(), {
  bodyAttrs: undefined,
  headerAttrs: undefined,
  id: undefined,
  lazy: false,
  noTransition: false,
  // Not `false`: without `open` the browser owns the state, and nothing is bound
  open: undefined,
  title: undefined,
  value: undefined,
})
const props = useDefaults(_props, 'BAccordionItem')
const emit = defineEmits<BAccordionItemEmits>()
defineSlots<BAccordionItemSlots>()

const iconProps: AccordionIconProps = { class: 'accordion-icon', 'aria-hidden': 'true' }

const parentData = inject(accordionInjectionKey, null)

const computedId = useId(() => props.id, 'accordion_item')

// Open state in the parent accordion, by this item's key: its `value`, else its id. It decides over the
// `open` prop
const parentItem = parentData?.bindItem(computed(() => props.value ?? computedId.value))

// Without a parent accordion the browser owns the open state, and this follows it. It starts from the
// `open` prop, so the server renders the same content as the client
const standaloneOpen = ref(!!props.open)

const visible = computed(() => (parentItem ? parentItem.open.value : standaloneOpen.value))

const syncFromElement = async (el: HTMLDetailsElement) => {
  const { open } = el
  if (!parentItem) {
    standaloneOpen.value = open
    return
  }
  if (open === parentItem.open.value) return
  parentItem.setOpen(open)
  // The accordion's model decides: put the element back when the change was not accepted
  await nextTick()
  if (el.open !== parentItem.open.value) el.open = parentItem.open.value
}

// The native `toggle` event covers every browser-driven change: clicks, keyboard, find-in-page,
// fragment navigation and `name` exclusivity closing a sibling
const onToggle = (event: Event) => {
  syncFromElement(event.currentTarget as HTMLDetailsElement)
  emit('toggle', event as ToggleEvent)
}

const hasOpened = ref(visible.value)
watch(visible, (open) => {
  if (open) hasOpened.value = true
})
const renderBody = computed(
  () => !(props.lazy || parentData?.lazy.value) || hasOpened.value || visible.value,
)

const computedStyle = computed<StyleValue>(() =>
  props.noTransition ? accordionNoTransitionStyle : undefined,
)
</script>
