<template>
  <slot name="header" v-bind="sharedSlots" :props="toggleProps" />
  <component
    :is="props.tag"
    :id="computedId"
    ref="element"
    class="collapse"
    :class="computedClasses"
    v-bind="$attrs"
  >
    <slot v-if="contentShowing" v-bind="sharedSlots" />
  </component>
  <slot name="footer" v-bind="sharedSlots" :props="toggleProps" />
</template>

<script setup lang="ts">
import { computed, type EmitFn, provide, useTemplateRef, watch } from 'vue'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { collapseInjectionKey } from '../../utils/keys'
import type {
  BCollapseEmits,
  BCollapseProps,
  BCollapseSlots,
  CollapseToggleProps,
  ShowHideSlotsData,
} from '../../types'
import { useShowHide } from '../../composables/useShowHide'
import { useCssTransition } from '../../composables/useCssTransition'
import { useHashTarget } from '../../composables/useHashTarget'
import { getSafeDocument } from '../../utils/dom'

defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(defineProps<Omit<BCollapseProps, 'modelValue'>>(), {
  hash: false,
  horizontal: false,
  id: undefined,
  initialAnimation: false,
  lazy: false,
  noTransition: false,
  unmountLazy: false,
  tag: 'div',
  show: false,
  visible: false,
})
const props = useDefaults(_props, 'BCollapse')
const emit = defineEmits<BCollapseEmits>()
defineSlots<BCollapseSlots>()

const modelValue = defineModel<Exclude<BCollapseProps['modelValue'], undefined>>({
  default: false,
})

const computedId = useId(() => props.id, 'collapse')

const element = useTemplateRef<HTMLElement | null>('element')

// Bootstrap v6 animates the collapse purely in CSS: the element always keeps `.collapse` and
// only `.show` is toggled. `shown` / `hidden` fire once the element's own transition ended.
const { run } = useCssTransition(element)

const { visible, isActive, instant, contentShowing, show, hide, toggle } = useShowHide(
  { modelValue, props, emit: emit as EmitFn, element, id: computedId },
  { transition: () => run() },
)

// Bootstrap v6 `data-bs-hash`: show when the URL fragment is this collapse's id. Goes through
// `show()`, so a cancelled `show` event keeps it closed. Only `hash="write"` writes the URL
const { write: writeHash } = useHashTarget({
  enabled: () => !!props.hash,
  matches: (id) => id === computedId.value,
  getAnchor: (id) =>
    getSafeDocument()?.querySelector<HTMLElement>(`[aria-controls~="${CSS.escape(id)}"]`),
  open: async () => visible.value || (await show()) === true,
  // A generated id changes between page loads, so it is no link
  writes: (id) => props.hash === 'write' && id === props.id,
})
watch(visible, (value) => writeHash(value ? computedId.value : undefined))

const isInstant = computed(() => props.noTransition || instant.value)

const computedClasses = computed(() => ({
  show: visible.value,
  'collapse-horizontal': props.horizontal,
  // v6 alpha.2 `.collapse-instant`: no transition (the computed duration is 0)
  'collapse-instant': isInstant.value,
}))

const sharedSlots = computed<ShowHideSlotsData>(() => ({
  toggle: () => toggle(),
  show: () => show(),
  hide,
  id: computedId.value,
  visible: visible.value,
  active: isActive.value,
}))

const toggleProps = computed<CollapseToggleProps>(() => ({
  'aria-expanded': visible.value ? 'true' : 'false',
  'aria-controls': computedId.value,
  onClick: () => {
    void toggle()
  },
}))

defineExpose({
  hide,
  show,
  toggle,
  visible,
})

provide(collapseInjectionKey, {
  id: computedId,
  hide,
  show,
  toggle,
  visible,
})
</script>
