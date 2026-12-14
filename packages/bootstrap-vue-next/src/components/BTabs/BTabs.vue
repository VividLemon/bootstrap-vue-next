<template>
  <component :is="props.tag" :id="props.id" class="tabs" :class="computedClasses">
    <BTabsTabContent v-if="props.end" v-bind="tabContentProps">
      <slot />
      <template #empty>
        <slot name="empty" />
      </template>
    </BTabsTabContent>
    <div
      :class="{ 'card-header': props.card, 'ms-auto': props.vertical && props.end }"
      v-bind="props.navWrapperAttrs"
    >
      <ul
        class="nav"
        :class="navTabsClasses"
        role="tablist"
        :aria-orientation="props.vertical ? 'vertical' : 'horizontal'"
        v-bind="props.navAttrs"
      >
        <slot name="tabs-start" />
        <BTabsNavItems
          :tabs="getTabs"
          :vertical="props.vertical"
          :no-key-nav="props.noKeyNav"
          @keynav="keynav"
          @tab-click="handleClick"
        />
        <slot name="tabs-end" />
      </ul>
    </div>
    <BTabsTabContent v-if="!props.end" v-bind="tabContentProps">
      <slot />
      <template #empty>
        <slot name="empty" />
      </template>
    </BTabsTabContent>
  </component>
</template>

<script setup lang="ts">
import {
  computed,
  type ComputedRef,
  mergeProps,
  nextTick,
  onMounted,
  provide,
  ref,
  shallowRef,
  toRef,
  watch,
} from 'vue'
import { BvEvent } from '../../utils/classes'
import { useAlignment } from '../../composables/useAlignment'
import type { BTabsEmits, BTabsProps, BTabsSlots, SelectionKey, TabType } from '../../types'
import type { AttrsValue } from '../../types/AnyValuedAttributes'
import { tabsInjectionKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import { useHashTarget } from '../../composables/useHashTarget'
import { getSafeDocument } from '../../utils/dom'
import { warn } from '../../utils/console'
import BTabsTabContent from '../BTabsTabContent.vue'
import BTabsNavItems from '../BTabsNavItems.vue'

const _props = withDefaults(defineProps<Omit<BTabsProps, 'modelValue'>>(), {
  activeNavLinkAttrs: undefined,
  activeTabAttrs: undefined,
  align: undefined,
  card: false,
  contentAttrs: undefined,
  end: false,
  fill: false,
  hash: false,
  id: undefined,
  inactiveNavLinkAttrs: undefined,
  inactiveTabAttrs: undefined,
  justified: false,
  lazy: false,
  navAttrs: undefined,
  navLinkAttrs: undefined,
  navWrapperAttrs: undefined,
  noTransition: false,
  noKeyNav: false,
  noNavStyle: false,
  pills: false,
  small: false,
  tag: 'div',
  tabAttrs: undefined,
  underline: false,
  vertical: false,
})
const props = useDefaults(_props, 'BTabs')
const emit = defineEmits<BTabsEmits>()
defineSlots<BTabsSlots>()

/** The active tab's key: its `value`, else its `id` (generated for a tab without one) */
const modelValue = defineModel<BTabsProps['modelValue']>({
  default: undefined,
})

// The tabs, in the order they registered (their `BTab` was created)
const tabsInternal = shallowRef<readonly ComputedRef<TabType>[]>([])
const registered = () => tabsInternal.value.map((tab) => tab.value)
const isMounted = ref(false)

// The first registered tab with the key wins (duplicates are warned about below)
const findByKey = (key: SelectionKey | undefined) =>
  key === undefined ? undefined : registered().find((tab) => tab.value === key)
const firstEnabled = () => registered().find((tab) => !tab.disabled)

/**
 * The active tab is tracked by `internalId`, so it stays active when its `value` or `id` changes (the
 * model then follows the new key). Set from the model, and at once on an activation BTabs makes (a
 * parent's `v-model` only sends the new value back on its next render)
 */
const trackedInternalId = ref<string | undefined>()
watch(modelValue, (key) => {
  trackedInternalId.value = findByKey(key)?.internalId
})

/**
 * The active tab: the tracked tab, else the `v-model` tab, when enabled; otherwise the first enabled
 * tab. A key that no tab has leaves no tab active while there are no tabs (they may come later,
 * #2776) and before mount (its tab may register later in the same render)
 */
const activeTab = computed(() => {
  const list = registered()
  const chosen =
    list.find((tab) => tab.internalId === trackedInternalId.value) ?? findByKey(modelValue.value)
  if (chosen) return chosen.disabled ? firstEnabled() : chosen
  if (modelValue.value !== undefined && (list.length === 0 || !isMounted.value)) return undefined
  return firstEnabled()
})
const activeInternalId = computed(() => activeTab.value?.internalId)
watch(activeInternalId, (internalId) => {
  if (internalId !== undefined) trackedInternalId.value = internalId
})

// The model follows the active tab, so a generated id, a changed key or a fallback reaches the parent
const syncModel = () => {
  const key = activeTab.value?.value
  if (key !== undefined && key !== modelValue.value) modelValue.value = key
}
watch(() => activeTab.value?.value, syncModel)

// Keys must be unique within a BTabs
watch(
  () => registered().map((tab) => tab.value),
  (keys) => {
    const duplicates = [...new Set(keys.filter((key, i) => keys.indexOf(key) !== i))]
    if (duplicates.length === 0) return
    warn(
      'BTabs',
      `Duplicate tab keys ${JSON.stringify(duplicates)}: a tab's \`value\` (else its \`id\`) must be unique within its BTabs. The first tab with the key is selected`,
    )
  },
)

// Attributes for a tab's `.nav-link` button. `class` and `style` from every source merge
const getNavLinkAttrs = (active: boolean, titleLinkAttrs: Readonly<AttrsValue> | undefined) =>
  mergeProps(
    props.navLinkAttrs ?? {},
    (active ? props.activeNavLinkAttrs : props.inactiveNavLinkAttrs) ?? {},
    titleLinkAttrs ?? {},
  )

const tabs = computed(() =>
  registered().map((tab) => {
    const active = tab.internalId === activeInternalId.value
    return { ...tab, active, navLinkAttrs: getNavLinkAttrs(active, tab.titleLinkAttrs) }
  }),
)

// Passed as functions, so the tabs are read in those components' renders, after the tabs registered,
// not in BTabs' render (see BTabsNavItems)
const getTabs = () => tabs.value
const isEmpty = () => tabsInternal.value.length === 0

const tabContentProps = computed(() => ({
  contentAttrs: props.contentAttrs,
  isEmpty,
  card: props.card,
}))

const computedClasses = computed(() => ({
  'd-flex': props.vertical,
  'align-items-start': props.vertical,
}))

const { alignment } = useAlignment(() => props.align)

const navTabsClasses = computed(() => ({
  'nav-pills': props.pills,
  'nav-underline': props.underline,
  'flex-column': props.vertical && !props.pills,
  'nav-pills-vertical': props.vertical && props.pills,
  'me-3': props.vertical,
  [alignment.value]: props.align !== undefined,
  'nav-fill': props.fill,
  'card-header-tabs': props.card && !props.pills && !props.underline,
  'nav-justified': props.justified,
  'nav-tabs': !props.noNavStyle && !props.pills && !props.underline,
  small: props.small,
}))

/**
 * Activates a tab on a request BTabs handles (click, keyboard, the URL hash): emits the cancelable `activate-tab`, then writes the model. `false`
 * when the tab is missing or disabled, or the event was prevented
 */
const requestActivate = (tab: Readonly<TabType> | undefined): boolean => {
  if (!tab || tab.disabled) return false
  const prev = activeTab.value
  if (tab.internalId === prev?.internalId) return true
  const event = new BvEvent('activate-tab', { cancelable: true })
  emit('activate-tab', { newValue: tab.value, prevValue: prev?.value, event })
  if (event.defaultPrevented) return false
  trackedInternalId.value = tab.internalId
  modelValue.value = tab.value
  return true
}

// --- Keyboard ---

/**
 * The enabled tab `step` buttons away from the active one, in the order the buttons are shown (the
 * tablist the user is moving through), stopping at the ends. `step` beyond the list goes to the
 * first / last enabled tab
 */
const enabledFrom = (step: number) => {
  const enabled = tabs.value.filter((tab) => !tab.disabled)
  const current = enabled.findIndex((tab) => tab.active)
  return enabled[Math.max(0, Math.min(enabled.length - 1, current + step))]
}

const handleClick = (event: Readonly<MouseEvent>, index: number) => {
  const tab = tabs.value[index]
  if (!tab || tab.disabled) return
  if (typeof tab.onClick === 'function') {
    tab.onClick(event)
    if (event.defaultPrevented) {
      getSafeDocument()?.getElementById(tab.buttonId)?.blur()
      return
    }
  }
  requestActivate(tab)
}

const keynav = (e: Event, direction: number) => {
  if (tabs.value.length <= 0 || props.noKeyNav) return
  e.preventDefault()
  e.stopPropagation()
  requestActivate(enabledFrom(direction))
  nextTick(() => {
    const tab = tabs.value.find((t) => t.active)
    if (tab) getSafeDocument()?.getElementById(tab.buttonId)?.focus()
  })
}

onMounted(() => {
  isMounted.value = true
  syncModel()
})

// Bootstrap v6 `data-bs-hash`: activate the tab whose pane id is the URL fragment, on `BTabs`
// (`hash`, every pane) or per `BTab`. Goes through `activate-tab`, so a listener can cancel it.
// Never writes the URL
const findHashTab = (id: string) =>
  tabs.value.find((t) => t.id === id && !t.disabled && (props.hash || t.hash))
useHashTarget({
  enabled: () => props.hash || tabsInternal.value.some((t) => t.value.hash),
  matches: (id) => findHashTab(id) !== undefined,
  getAnchor: (id) => getSafeDocument()?.getElementById(findHashTab(id)?.buttonId ?? ''),
  open: async (id) => {
    const tab = findHashTab(id)
    const accepted = requestActivate(tab)
    await nextTick()
    return accepted && activeInternalId.value === tab?.internalId
  },
})

provide(tabsInjectionKey, {
  lazy: toRef(() => props.lazy),
  card: toRef(() => props.card),
  noTransition: toRef(() => props.noTransition),
  activeTabAttrs: toRef(() => props.activeTabAttrs),
  inactiveTabAttrs: toRef(() => props.inactiveTabAttrs),
  tabAttrs: toRef(() => props.tabAttrs),
  activeInternalId,
  registerTab: (tab) => {
    tabsInternal.value = [...tabsInternal.value, tab]
  },
  unregisterTab: (internalId) => {
    tabsInternal.value = tabsInternal.value.filter((t) => t.value.internalId !== internalId)
  },
})
</script>
