<template>
  <component
    :is="props.tag"
    :id="computedId"
    ref="pane"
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
  type ComponentPublicInstance,
  computed,
  inject,
  mergeProps,
  onBeforeUpdate,
  onUnmounted,
  ref,
  shallowRef,
  useAttrs,
  useTemplateRef,
  watch,
} from 'vue'
import { unrefElement } from '@vueuse/core'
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
  value: undefined,
})
const props = useDefaults(_props, 'BTab')
const slots = defineSlots<BTabSlots>()
const attrs = useAttrs()

const parentData = inject(tabsInjectionKey, null)

const internalId = useId('', 'tabpane')
const computedId = useId(() => props.id, 'tabpane')
const computedButtonId = useId(() => props.buttonId, 'tab')

const lazyRenderCompleted = ref(false)

const processedAttrs = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { onClick: _, ...tabAttrs } = attrs
  return tabAttrs
})

// `slots` is not reactive: a parent render can swap, add or remove the title slot (`v-for`, `v-if`,
// render functions), so it is read again on each update
const titleSlot = shallowRef(slots.title)
onBeforeUpdate(() => {
  titleSlot.value = slots.title
})
const hasTitleSlot = computed(() => titleSlot.value !== undefined)
// BTabs renders this one component for the tab's lifetime, so a new slot function patches the title
// content instead of remounting it
const TitleContent = () => titleSlot.value?.({}) ?? []

const tab = computed(
  () =>
    ({
      internalId: internalId.value,
      id: computedId.value,
      value: props.value ?? computedId.value,
      buttonId: computedButtonId.value,
      disabled: props.disabled,
      hash: props.hash,
      title: props.title,
      titleComponent: hasTitleSlot.value ? TitleContent : undefined,
      titleItemAttrs: props.titleItemAttrs,
      titleLinkAttrs: props.titleLinkAttrs,
      onClick: attrs.onClick,
    }) as TabType,
)
// `tag` can name a globally registered component, whose ref is its instance
const paneRef = useTemplateRef<HTMLElement | ComponentPublicInstance>('pane')
const el = computed(() => (unrefElement(paneRef) as HTMLElement | null | undefined) ?? null)
const registration = parentData?.registerTab({ tab, el })
onUnmounted(() => registration?.unregister())

const isActive = computed(() => parentData?.activeInternalId.value === internalId.value)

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
