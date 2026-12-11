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
import type { BTabsEmits, BTabsExposes, BTabsProps, BTabsSlots, TabType } from '../../types'
import type { AttrsValue } from '../../types/AnyValuedAttributes'
import { tabsInjectionKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import { useHashTarget } from '../../composables/useHashTarget'
import { getSafeDocument } from '../../utils/dom'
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

/** The `id` of the active tab. A tab without an `id` has a generated one, which the model emits */
const modelValue = defineModel<BTabsProps['modelValue']>({
  default: undefined,
})

// Changes at once, while a parent's `v-model` only sends a new value back on its next render
const selectedId = ref(modelValue.value)
watch(modelValue, (id) => {
  selectedId.value = id
})
const select = (id: string | undefined) => {
  selectedId.value = id
  modelValue.value = id
}

// The tabs, in the order they registered (their `BTab` was created)
const tabsInternal = shallowRef<readonly ComputedRef<TabType>[]>([])
const registered = () => tabsInternal.value.map((tab) => tab.value)
const isMounted = ref(false)

const firstEnabledId = (except?: string) =>
  registered().find((tab) => !tab.disabled && tab.id !== except)?.id

/**
 * The active tab: the `v-model` tab when it is enabled, else the first enabled tab. An id that no tab
 * has is kept while there are no tabs (they may come later, #2776) and before mount (its tab may
 * register later in the same render)
 */
const activeId = computed(() => {
  const list = registered()
  const named = list.find((tab) => tab.id === selectedId.value)
  if (named) return named.disabled ? firstEnabledId() : named.id
  if (selectedId.value !== undefined && (list.length === 0 || !isMounted.value)) {
    return selectedId.value
  }
  return firstEnabledId()
})

// The model follows the active tab, so a generated id or a fallback reaches the parent
const syncModel = () => {
  if (activeId.value !== undefined && activeId.value !== selectedId.value) select(activeId.value)
}
watch(activeId, syncModel)

// Attributes for a tab's `.nav-link` button. `class` and `style` from every source merge
const getNavLinkAttrs = (active: boolean, titleLinkAttrs: Readonly<AttrsValue> | undefined) =>
  mergeProps(
    props.navLinkAttrs ?? {},
    (active ? props.activeNavLinkAttrs : props.inactiveNavLinkAttrs) ?? {},
    titleLinkAttrs ?? {},
  )

const tabs = computed(() =>
  registered().map((tab) => {
    const active = tab.id === activeId.value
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
 * Activates a tab on a request BTabs handles (click, keyboard, `next()` / `prev()`, BTab
 * `activate()`, the URL hash): emits the cancelable `activate-tab`, then writes the model. `false`
 * when the tab is missing or disabled, or the event was prevented
 */
const requestActivate = (id: string | undefined): boolean => {
  const tab = registered().find((t) => t.id === id)
  if (!tab || tab.disabled) return false
  if (tab.id === activeId.value) return true
  const list = tabs.value
  const event = new BvEvent('activate-tab', { cancelable: true })
  emit('activate-tab', {
    newTabId: tab.id,
    prevTabId: activeId.value as string,
    newTabIndex: list.findIndex((t) => t.id === tab.id),
    prevTabIndex: list.findIndex((t) => t.id === activeId.value),
    event,
  })
  if (event.defaultPrevented) return false
  select(tab.id)
  return true
}

// --- Positional control ---

/** The first enabled tab from `start` in `direction`, or -1 */
const findEnabledIndex = (start: number, direction: 1 | -1) => {
  const list = tabs.value
  for (
    let i = Math.max(0, Math.min(start, list.length - 1));
    i >= 0 && i < list.length;
    i += direction
  ) {
    if (!list[i]?.disabled) return i
  }
  return -1
}
const activeIndex = () => tabs.value.findIndex((tab) => tab.active)
const activateIndex = (index: number) => requestActivate(tabs.value[index]?.id)

const next = () => activateIndex(findEnabledIndex(activeIndex() + 1, 1))
const prev = () => {
  const current = activeIndex()
  return activateIndex(current === -1 ? findEnabledIndex(0, 1) : findEnabledIndex(current - 1, -1))
}
const first = () => activateIndex(findEnabledIndex(0, 1))
const last = () => activateIndex(findEnabledIndex(tabs.value.length - 1, -1))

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
  requestActivate(tab.id)
}

const keynav = (e: Event, direction: number) => {
  if (tabs.value.length <= 0 || props.noKeyNav) return
  e.preventDefault()
  e.stopPropagation()
  if (direction <= -999) first()
  else if (direction >= 999) last()
  else if (direction > 0) next()
  else prev()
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
    const accepted = requestActivate(id)
    await nextTick()
    return accepted && activeId.value === id
  },
})

const internalIdOf = (internalId: string) =>
  registered().find((tab) => tab.internalId === internalId)

provide(tabsInjectionKey, {
  lazy: toRef(() => props.lazy),
  card: toRef(() => props.card),
  noTransition: toRef(() => props.noTransition),
  activeTabAttrs: toRef(() => props.activeTabAttrs),
  inactiveTabAttrs: toRef(() => props.inactiveTabAttrs),
  tabAttrs: toRef(() => props.tabAttrs),
  activeId,
  registerTab: (tab) => {
    tabsInternal.value = [...tabsInternal.value, tab]
  },
  unregisterTab: (internalId) => {
    tabsInternal.value = tabsInternal.value.filter((t) => t.value.internalId !== internalId)
  },
  activateTab: (internalId) => {
    const tab = internalIdOf(internalId)
    if (!tab || tab.disabled) return false
    // Before mount (a BTab with `active`) there is nothing to ask: it is the initial selection
    if (!isMounted.value) {
      select(tab.id)
      return true
    }
    return requestActivate(tab.id)
  },
  deactivateTab: (internalId) => {
    const tab = internalIdOf(internalId)
    if (!tab || tab.id !== activeId.value) return true
    return requestActivate(firstEnabledId(tab.id))
  },
})

defineExpose({ next, prev, first, last } satisfies BTabsExposes)
</script>
