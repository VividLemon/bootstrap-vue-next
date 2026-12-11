<template>
  <component :is="props.tag" :id="props.id" class="tabs" :class="computedClasses">
    <BTabsTabContent v-if="props.end" v-bind="tabContentProps" @vue:updated="sortTabs">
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
    <BTabsTabContent v-if="!props.end" v-bind="tabContentProps" @vue:updated="sortTabs">
      <slot />
      <template #empty>
        <slot name="empty" />
      </template>
    </BTabsTabContent>
  </component>
</template>

<script setup lang="ts">
import {
  type ComponentInternalInstance,
  computed,
  type ComputedRef,
  mergeProps,
  nextTick,
  onMounted,
  provide,
  ref,
  shallowRef,
  Text,
  toRef,
  type VNode,
  watch,
} from 'vue'
import { BvEvent } from '../../utils/classes'
import { useAlignment } from '../../composables/useAlignment'
import { useId } from '../../composables/useId'
import type { BTabsEmits, BTabsExposes, BTabsProps, BTabsSlots, TabType } from '../../types'
import type { AttrsValue } from '../../types/AnyValuedAttributes'
import { tabsInjectionKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import { useHashTarget } from '../../composables/useHashTarget'
import { getSafeDocument, sortSlotElementsByPosition } from '../../utils/dom'
import { getSlotChildren } from '../../utils/slotChildren'
import BTab from './BTab.vue'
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
const slots = defineSlots<BTabsSlots>()

/**
 * The id of the active tab: the one source of truth for selection. A tab without an `id` gets a
 * generated one, and the model emits it
 */
const activeId = defineModel<BTabsProps['modelValue']>({
  default: undefined,
})
// The selection that was made (a click, the model, a fallback...). It changes at once, while a
// parent's `v-model` only sends the value back on its next render; the model watcher below takes a
// change from outside into it. Until the first choice (`settled`), the selection is the initial one
// worked out from the slot (`selected`)
const chosen = ref<string | undefined>(activeId.value)
const settled = ref(false)

// The registered tabs, in DOM order once mounted
const tabsInternal = shallowRef<readonly ComputedRef<TabType>[]>([])
const registered = () => tabsInternal.value.map((tab) => tab.value)
const isMounted = ref(false)

const isOn = (value: unknown) => value !== undefined && value !== false
/** A prop of a slot vnode, written camelCase or kebab-case */
const vnodeProp = (vnode: VNode, name: string): unknown => {
  const vnodeProps = vnode.props ?? {}
  if (name in vnodeProps) return vnodeProps[name]
  return vnodeProps[name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)]
}

/*
 * Before mount. On the server and in the first client render, the nav renders before the panes, so
 * no tab has registered yet when it does. The tabs the default slot passes directly are read during
 * that render (BTabs' own render reads `showEmpty` first), so the nav, the pane ids and the active
 * tab are right from the first paint. A direct BTab adopts the ids generated for it
 * (`claimPremountIds`). Tabs that a wrapper component renders only show up in the nav once they
 * register. After mount the slot is never read here: the registered tabs are the truth.
 */
const premountBaseId = useId(undefined, 'tabs')
const premount = computed(() => {
  if (isMounted.value) return { tabs: [], hasContent: false }
  const nodes = getSlotChildren(slots.default?.({}))
  return {
    hasContent: nodes.some((node) => node.type !== Text || String(node.children ?? '').trim()),
    tabs: nodes
      .filter((node) => node.type === BTab)
      .map((vnode, index) => ({
        vnode,
        id:
          (vnodeProp(vnode, 'id') as string | undefined) ?? `${premountBaseId.value}-pane-${index}`,
        buttonId:
          (vnodeProp(vnode, 'buttonId') as string | undefined) ??
          `${premountBaseId.value}-button-${index}`,
        disabled: isOn(vnodeProp(vnode, 'disabled')),
        active: isOn(vnodeProp(vnode, 'active')),
      })),
  }
})
let premountCursor = 0

// The first active tab: a direct BTab with `active`, else the `v-model` tab, else the first enabled
// one. A `v-model` that names no direct tab is kept: a wrapped tab may register with it, and with no
// tabs at all it waits for them (#2776)
const initialId = computed(() => {
  const list = premount.value.tabs
  const enabled = list.filter((tab) => !tab.disabled)
  const named = list.find((tab) => tab.id === chosen.value)
  const initial =
    enabled.find((tab) => tab.active) ??
    (named && !named.disabled ? named : undefined) ??
    (chosen.value === undefined || named ? enabled[0] : undefined)
  return initial?.id ?? chosen.value
})

/** The active tab id */
const selected = computed(() => (settled.value ? chosen.value : initialId.value))

/** Takes a selection without writing the model (it came from the model) */
const adopt = (id: string | undefined) => {
  chosen.value = id
  settled.value = true
}
/** Selects a tab and writes the model */
const select = (id: string | undefined) => {
  adopt(id)
  // `useModel` skips a value it already holds or last emitted
  activeId.value = id
}

// Attributes for a tab's `.nav-link` button. `class` and `style` from every source merge
const getNavLinkAttrs = (active: boolean, titleLinkAttrs: Readonly<AttrsValue> | undefined) =>
  mergeProps(
    props.navLinkAttrs ?? {},
    (active ? props.activeNavLinkAttrs : props.inactiveNavLinkAttrs) ?? {},
    titleLinkAttrs ?? {},
  )

const tabs = computed(() => {
  if (!isMounted.value && tabsInternal.value.length === 0) {
    return premount.value.tabs.map((tab, index) => {
      const active = tab.id === selected.value
      const titleLinkAttrs = vnodeProp(tab.vnode, 'titleLinkAttrs') as
        | Readonly<AttrsValue>
        | undefined
      return {
        id: tab.id,
        internalId: `premount-${index}`,
        buttonId: tab.buttonId,
        disabled: tab.disabled,
        hash: isOn(vnodeProp(tab.vnode, 'hash')),
        title: vnodeProp(tab.vnode, 'title') as string | undefined,
        titleComponent: (tab.vnode.children as { title?: unknown } | null)?.title,
        titleItemAttrs: vnodeProp(tab.vnode, 'titleItemAttrs') as Readonly<AttrsValue> | undefined,
        titleLinkAttrs,
        onClick: vnodeProp(tab.vnode, 'onClick') as ((event: Event) => void) | undefined,
        active,
        navLinkAttrs: getNavLinkAttrs(active, titleLinkAttrs),
      }
    })
  }
  return registered().map((tab) => {
    const active = tab.id === selected.value
    return {
      ...tab,
      active,
      navLinkAttrs: getNavLinkAttrs(active, tab.titleLinkAttrs),
    }
  })
})

// Passed to BTabsNavItems as a function, so the tabs are read in that component's render, not in
// BTabs' render (see BTabsNavItems)
const getTabs = () => tabs.value

const showEmpty = computed(() =>
  isMounted.value || tabsInternal.value.length > 0
    ? tabs.value.length === 0
    : !premount.value.hasContent,
)

const tabContentProps = computed(() => ({
  contentAttrs: props.contentAttrs,
  showEmpty: showEmpty.value,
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

// --- Selection ---

const isEnabledTab = (id: string | undefined) =>
  id !== undefined && registered().some((tab) => tab.id === id && !tab.disabled)
const firstEnabledId = (except?: string) =>
  registered().find((tab) => !tab.disabled && tab.id !== except)?.id

/** Emits the cancelable `activate-tab`. `false` when a listener prevented it */
const emitActivateTab = (newTabId: string | undefined, prevTabId: string | undefined) => {
  const list = tabs.value
  const event = new BvEvent('activate-tab', { cancelable: true })
  emit('activate-tab', {
    newTabId: newTabId as string,
    prevTabId: prevTabId as string,
    newTabIndex: list.findIndex((tab) => tab.id === newTabId),
    prevTabIndex: list.findIndex((tab) => tab.id === prevTabId),
    event,
  })
  return !event.defaultPrevented
}

/**
 * Activates a tab on request (click, keyboard, `next()` / `prev()`, BTab `activate()`, the URL
 * hash): emits `activate-tab` first and writes the model only when it is not prevented
 */
const requestActivate = (id: string | undefined): boolean => {
  if (id === undefined || !isEnabledTab(id)) return false
  if (id === selected.value) return true
  if (!emitActivateTab(id, selected.value)) return false
  select(id)
  return true
}

/** With tabs and no enabled active one, the first enabled tab becomes active (no `activate-tab`) */
const ensureActive = () => {
  if (tabsInternal.value.length === 0 || isEnabledTab(selected.value)) return
  const id = firstEnabledId()
  if (id !== undefined) select(id)
}

const activeIsValid = computed(
  () => tabsInternal.value.length === 0 || isEnabledTab(selected.value),
)

// After mount. A `v-model` change from outside goes through `activate-tab` (cancel restores the
// previous tab); an unknown or disabled id keeps the previous tab. A list change that leaves no
// enabled active tab (removed, disabled, tabs added to an empty list) falls back to the first enabled
// tab. Positions shifting emit nothing. Runs after render, so a tab added in the same tick as the
// `v-model` that names it has registered
const watchSelection = () => {
  watch(
    activeId,
    (id) => {
      if (id === selected.value) return
      if (tabsInternal.value.length === 0) {
        // No tabs yet: keep the id until they come (#2776)
        adopt(id)
        return
      }
      if (isEnabledTab(id) && emitActivateTab(id, selected.value)) {
        adopt(id)
        return
      }
      select(isEnabledTab(selected.value) ? selected.value : firstEnabledId())
    },
    { flush: 'post' },
  )
  watch(
    activeIsValid,
    (valid) => {
      if (!valid) ensureActive()
    },
    { flush: 'post' },
  )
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
const activeIndex = () => tabs.value.findIndex((tab) => tab.id === selected.value)
const activateIndex = (index: number) => requestActivate(tabs.value[index]?.id)

const next = () => activateIndex(findEnabledIndex(activeIndex() + 1, 1))
const prev = () => {
  const current = activeIndex()
  return activateIndex(findEnabledIndex(current === -1 ? 0 : current - 1, current === -1 ? 1 : -1))
}
const first = () => activateIndex(findEnabledIndex(0, 1))
const last = () => activateIndex(findEnabledIndex(tabs.value.length - 1, -1))

const focusActiveButton = () =>
  nextTick(() => {
    const tab = tabs.value.find((t) => t.id === selected.value)
    if (tab?.buttonId) getSafeDocument()?.getElementById(tab.buttonId)?.focus()
  })

const handleClick = (event: Readonly<MouseEvent>, index: number) => {
  const tab = tabs.value[index]
  if (!tab || tab.disabled) return
  if (typeof tab.onClick === 'function') {
    tab.onClick(event)
    if (event.defaultPrevented) {
      getSafeDocument()
        ?.getElementById(tab.buttonId ?? '')
        ?.blur()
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
  focusActiveButton()
}

// --- Registration ---

const sortTabs = () => {
  const sorted = [...tabsInternal.value].sort((a, b) =>
    sortSlotElementsByPosition(a.value.el.value, b.value.el.value),
  )
  if (sorted.some((tab, index) => tab !== tabsInternal.value[index])) tabsInternal.value = sorted
}

const registerTab = (tab: ComputedRef<TabType>) => {
  if (tabsInternal.value.some((t) => t.value.internalId === tab.value.internalId)) return
  tabsInternal.value = [...tabsInternal.value, tab]
  if (isMounted.value) {
    nextTick(sortTabs)
  } else if (selected.value === undefined && !tab.value.disabled) {
    // A wrapped tab, with no direct tab to pick from before mount
    select(tab.value.id)
  }
}

const unregisterTab = (internalId: string) => {
  tabsInternal.value = tabsInternal.value.filter((t) => t.value.internalId !== internalId)
}

/** The ids generated before mount for the n-th direct BTab (its parent is our tab content) */
const claimPremountIds = (parent: ComponentInternalInstance | null) => {
  if (isMounted.value || parent?.type !== BTabsTabContent) return undefined
  const tab = premount.value.tabs[premountCursor++]
  return tab && { id: tab.id, buttonId: tab.buttonId }
}

onMounted(() => {
  // Writes the initial selection to the model (the server never emits it)
  if (!settled.value) select(selected.value)
  isMounted.value = true
  sortTabs()
  ensureActive()
  watchSelection()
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
    return accepted && selected.value === id
  },
})

provide(tabsInjectionKey, {
  lazy: toRef(() => props.lazy),
  card: toRef(() => props.card),
  noTransition: toRef(() => props.noTransition),
  activeTabAttrs: toRef(() => props.activeTabAttrs),
  inactiveTabAttrs: toRef(() => props.inactiveTabAttrs),
  tabAttrs: toRef(() => props.tabAttrs),
  registerTab,
  unregisterTab,
  claimPremountIds,
  activeId: selected,
  activateTab: (internalId) => {
    const tab = registered().find((t) => t.internalId === internalId)
    if (!tab || tab.disabled) return false
    if (!isMounted.value) {
      select(tab.id)
      return true
    }
    return requestActivate(tab.id)
  },
  deactivateTab: (internalId) => {
    const tab = registered().find((t) => t.internalId === internalId)
    if (!tab || tab.id !== selected.value) return true
    return requestActivate(firstEnabledId(tab.id))
  },
})

defineExpose({ next, prev, first, last } satisfies BTabsExposes)
</script>
