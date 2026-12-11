<template>
  <component
    :is="props.tag"
    :id="computedId"
    ref="el"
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
import {
  computed,
  getCurrentInstance,
  inject,
  mergeProps,
  onUnmounted,
  ref,
  useAttrs,
  useTemplateRef,
  watch,
} from 'vue'
import { useId } from '../../composables/useId'
import { useDefaults } from '../../composables/useDefaults'
import type { TabType } from '../../types/Tab'
import type { BTabProps } from '../../types/ComponentProps'
import { tabsInjectionKey } from '../../utils/keys'
import type { BTabSlots } from '../../types/ComponentSlots'

defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(defineProps<Omit<BTabProps, 'active'>>(), {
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

const activeModel = defineModel<Exclude<BTabProps['active'], undefined>>('active', {
  default: false,
})

const parentData = inject(tabsInjectionKey, null)

// Before mount BTabs has already generated the ids of a tab its slot passes directly (it renders the
// nav before the panes); the tab adopts them so the nav and the pane match from the first paint
const premountIds = parentData?.claimPremountIds(getCurrentInstance()?.parent ?? null)
const internalId = useId('', 'tabpane')
const generatedButtonId = useId(undefined, 'tab')
const computedId = computed(() => props.id ?? premountIds?.id ?? internalId.value)
const computedButtonId = computed(
  () => props.buttonId ?? premountIds?.buttonId ?? generatedButtonId.value,
)

const lazyRenderCompleted = ref(false)
const el = useTemplateRef('el')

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
          active: activeModel.value,
          buttonId: computedButtonId.value,
          disabled: props.disabled,
          hash: props.hash,
          title: props.title,
          titleComponent: slots.title,
          titleItemAttrs: props.titleItemAttrs,
          titleLinkAttrs: props.titleLinkAttrs,
          onClick: attrs.onClick,
          el,
        }) as TabType,
    ),
  )
  if (activeModel.value) parentData.activateTab(internalId.value)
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

watch(isActive, (active) => {
  activeModel.value = active
})

// `v-model:active` and `activate()` / `deactivate()` go through BTabs (and its `activate-tab`); a
// refused change puts the model back
watch(activeModel, (active) => {
  if (!parentData || active === isActive.value) return
  const accepted =
    active && !props.disabled
      ? parentData.activateTab(internalId.value)
      : !active && parentData.deactivateTab(internalId.value)
  if (!accepted) activeModel.value = isActive.value
})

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

defineExpose({
  activate: () => {
    activeModel.value = true
  },
  deactivate: () => {
    activeModel.value = false
  },
})
</script>
