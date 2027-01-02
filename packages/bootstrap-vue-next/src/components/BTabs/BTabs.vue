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
import { computed, mergeProps, nextTick, onMounted, provide, shallowRef, toRef, watch } from 'vue'
import { BvEvent } from '../../utils/classes'
import { useAlignment } from '../../composables/useAlignment'
import type { BTabsEmits, BTabsProps, BTabsSlots, SelectionKey, TabType } from '../../types'
import type { AttrsValue } from '../../types/AnyValuedAttributes'
import { type TabRegistration, tabsInjectionKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import { useHashTarget } from '../../composables/useHashTarget'
import { getSafeDocument, sortSlotElementsByPosition } from '../../utils/dom'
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

// The tabs, in the order they are written. In the first render (server and client) they register in
// that order. After that Vue may create them in another one (a replaced `v-for` list is created last
// to first), so they are sorted by the DOM position of their panes once a render is complete
const tabsInternal = shallowRef<readonly TabRegistration[]>([])
const registered = () => tabsInternal.value.map(({ tab }) => tab.value)

/** `false` from when a tab is added or removed after mount until the tabs are sorted again */
const isOrdered = shallowRef(true)
let isMounted = false
const setTabs = (value: readonly TabRegistration[]) => {
  tabsInternal.value = value
  if (isMounted) isOrdered.value = false
}
const sortTabs = () => {
  const sorted = tabsInternal.value.toSorted((a, b) =>
    sortSlotElementsByPosition(a.el.value, b.el.value),
  )
  if (sorted.some((tab, i) => tab !== tabsInternal.value[i])) tabsInternal.value = sorted
  isOrdered.value = true
}
watch(tabsInternal, sortTabs, { flush: 'post' })

// The first tab with the key wins
const findByKey = (key: SelectionKey | undefined) =>
  key === undefined ? undefined : registered().find((tab) => tab.value === key)
const firstEnabled = () => registered().find((tab) => !tab.disabled)

/**
 * The `v-model` key as of the last completed render, by when its tab has registered if it has one.
 * `undefined` before mount
 */
const renderedKey = shallowRef<SelectionKey>()
watch(
  modelValue,
  (key) => {
    renderedKey.value = key
  },
  { flush: 'post' },
)

/**
 * The active tab: the `v-model` tab when it is enabled, else the first enabled tab. While a new key is
 * being rendered, its tab may still register or be enabled, so the previous tab stays active until
 * then (before mount there is none: no tab is active for a key that no tab has). The first enabled tab
 * is only known once the tabs are in order, so until then the previous tab stays active too
 */
const activeTab = computed<TabType | undefined>((previous) => {
  const named = findByKey(modelValue.value)
  if (named && !named.disabled) return named
  if (isOrdered.value && modelValue.value === renderedKey.value) return firstEnabled()
  const current = registered().find((tab) => tab.internalId === previous?.internalId)
  return current ?? (isOrdered.value && named ? firstEnabled() : undefined)
})
const activeInternalId = computed(() => activeTab.value?.internalId)

// The model follows the active tab, so a generated id or a fallback reaches the parent
const syncModel = () => {
  const key = activeTab.value?.value
  if (key !== undefined && key !== modelValue.value) modelValue.value = key
}
// After the render (`post`) and sorted first: a tab disabled together with a reorder falls back to the
// first enabled tab of the new order
watch(
  () => activeTab.value?.value,
  () => {
    sortTabs()
    syncModel()
  },
  { flush: 'post' },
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
  onPanesMoved: sortTabs,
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
  emit('activate-tab', { newValue: tab.value, prevValue: prev?.value ?? null, event })
  if (event.defaultPrevented) return false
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

const handleClick = (event: MouseEvent, index: number) => {
  const tab = tabs.value[index]
  if (!tab || tab.disabled) return
  tab.onClick(event)
  if (event.defaultPrevented) {
    getSafeDocument()?.getElementById(tab.buttonId)?.blur()
    return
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
  isMounted = true
  renderedKey.value = modelValue.value
  syncModel()
})

// Bootstrap v6 `data-bs-hash`: activate the tab whose pane id is the URL fragment, on `BTabs`
// (`hash`, every pane) or per `BTab`. Goes through `activate-tab`, so a listener can cancel it.
// Only `hash="write"` writes the URL
const findHashTab = (id: string) =>
  tabs.value.find((t) => t.id === id && !t.disabled && (props.hash || t.hash))
const { write: writeHash } = useHashTarget({
  enabled: () => !!props.hash || registered().some((t) => !!t.hash),
  matches: (id) => findHashTab(id) !== undefined,
  getAnchor: (id) => getSafeDocument()?.getElementById(findHashTab(id)?.buttonId ?? ''),
  open: async (id) => {
    const tab = findHashTab(id)
    const accepted = requestActivate(tab)
    await nextTick()
    return accepted && activeInternalId.value === tab?.internalId
  },
  // A generated id changes between page loads, so it is no link
  writes: (id) =>
    registered().some(
      (t) => t.id === id && t.hasExplicitId && (props.hash === 'write' || t.hash === 'write'),
    ),
})
// Whatever activated the tab, except the first selection: a page that was just opened keeps its URL
watch(
  activeInternalId,
  (current, previous) => {
    if (current !== undefined && previous !== undefined) writeHash(activeTab.value?.id)
  },
  { flush: 'post' },
)

provide(tabsInjectionKey, {
  lazy: toRef(() => props.lazy),
  card: toRef(() => props.card),
  noTransition: toRef(() => props.noTransition),
  activeTabAttrs: toRef(() => props.activeTabAttrs),
  inactiveTabAttrs: toRef(() => props.inactiveTabAttrs),
  tabAttrs: toRef(() => props.tabAttrs),
  activeInternalId,
  registerTab: (tab) => {
    setTabs([...tabsInternal.value, tab])
    return {
      unregister: () => {
        setTabs(tabsInternal.value.filter((t) => t !== tab))
      },
    }
  },
})
</script>
