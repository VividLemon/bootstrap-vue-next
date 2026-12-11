<template>
  <component
    :is="props.tag"
    :id="computedId"
    class="tab-pane"
    :class="computedClasses"
    role="tabpanel"
    tabindex="0"
    :aria-labelledby="computedButtonId"
    v-bind="computedAttrs"
  >
    <slot v-if="showSlot" />
  </component>
</template>

<script setup lang="ts">
import { computed, inject, mergeProps, onUnmounted, ref, useAttrs, watch } from 'vue'
import { useId } from '../../composables/useId'
import { useDefaults } from '../../composables/useDefaults'
import type { TabType } from '../../types/Tab'
import type { BTabProps } from '../../types/ComponentProps'
import { tabsInjectionKey } from '../../utils/keys'
import type { BTabSlots } from '../../types/ComponentSlots'

defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(defineProps<BTabProps>(), {
  buttonId: undefined,
  disabled: false,
  hash: false,
  id: undefined,
  lazy: undefined,
  unmountLazy: undefined,
  noBody: false,
  tag: 'div',
  title: undefined,
  titleItemAttrs: undefined,
  titleLinkAttrs: undefined,
})
const props = useDefaults(_props, 'BTab')
const slots = defineSlots<BTabSlots>()
const attrs = useAttrs()

const parentData = inject(tabsInjectionKey, null)

const internalId = useId('', 'tabpane')
const computedId = computed(() => props.id ?? internalId.value)
const computedButtonId = useId(() => props.buttonId, 'tab')

const lazyRenderCompleted = ref(false)

const processedAttrs = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { onClick: _, ...tabAttrs } = attrs
  return tabAttrs
})

if (parentData) {
  parentData.registerTab(
    computed(
      () =>
        ({
          internalId: internalId.value,
          id: computedId.value,
          buttonId: computedButtonId.value,
          disabled: props.disabled,
          hash: props.hash,
          title: props.title,
          titleComponent: slots.title,
          titleItemAttrs: props.titleItemAttrs,
          titleLinkAttrs: props.titleLinkAttrs,
          onClick: attrs.onClick,
        }) as TabType,
    ),
  )
}

onUnmounted(() => {
  if (!parentData) return
  parentData.unregisterTab(internalId.value)
})

const isActive = computed(() => parentData?.activeId.value === computedId.value)

const computedLazy = computed(() => !!(parentData?.lazy.value || props.lazy))

const computedActive = computed(() => isActive.value && !props.disabled)
const showSlot = computed(
  () =>
    computedActive.value ||
    !computedLazy.value ||
    (computedLazy.value && !props.unmountLazy && lazyRenderCompleted.value),
)

// `immediate`: a tab active from the first render has rendered too, and keeps its content
watch(
  showSlot,
  (shown) => {
    if (shown && !lazyRenderCompleted.value) lazyRenderCompleted.value = true
  },
  { immediate: true },
)

// v6 fades a pane in from `.active` alone (CSS `@starting-style`); `.tab-pane-instant` opts out
const computedClasses = computed(() => ({
  active: isActive.value,
  'card-body': parentData?.card.value && props.noBody === false,
  'tab-pane-instant': parentData?.noTransition.value,
}))

// Parent `tabAttrs` / `activeTabAttrs` / `inactiveTabAttrs`, then the tab's own attrs.
// `class` and `style` merge
const computedAttrs = computed(() =>
  mergeProps(
    parentData?.tabAttrs.value ?? {},
    (isActive.value ? parentData?.activeTabAttrs.value : parentData?.inactiveTabAttrs.value) ?? {},
    processedAttrs.value,
  ),
)
</script>
