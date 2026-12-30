<template>
  <slot name="activator" v-bind="activatorSlotData">
    <BButton
      v-bind="$attrs"
      :id="computedId"
      :ref="toggleProps.ref"
      :variant="props.variant"
      :color="computedColor"
      :size="props.size"
      :disabled="props.disabled"
      :class="toggleProps.class"
      :aria-expanded="toggleProps['aria-expanded']"
      :aria-controls="toggleProps['aria-controls']"
      :aria-haspopup="toggleProps['aria-haspopup']"
      @click="toggleProps.onClick"
      @keydown="toggleProps.onKeydown"
    >
      <slot name="button-content">{{ props.text }}</slot>
    </BButton>
  </slot>
  <ConditionalTeleport :to="props.teleportTo" :disabled="!props.teleportTo">
    <div
      :id="menuId"
      ref="menu"
      v-bind="props.menuAttrs"
      class="menu"
      :class="menuClasses"
      :style="floatingStyles"
      :data-bs-placement="finalPlacement"
      :data-bs-display="isStatic ? 'static' : undefined"
      @keydown="onMenuKeydown"
    >
      <slot v-if="contentShowing" v-bind="sharedSlots" />
    </div>
  </ConditionalTeleport>
</template>

<script setup lang="ts">
import { useBreakpoints, useEventListener } from '@vueuse/core'
import {
  autoUpdate,
  flip,
  type Middleware,
  offset as offsetMiddleware,
  type Placement,
  shift,
  size,
  useFloating,
} from '@floating-ui/vue'
import {
  type ComponentPublicInstance,
  computed,
  type ComputedRef,
  type EmitFn,
  onBeforeUnmount,
  onMounted,
  provide,
  readonly,
  shallowRef,
  toRef,
  toValue,
  useTemplateRef,
  watch,
} from 'vue'
import BButton from '../BButton/BButton.vue'
import ConditionalTeleport from '../ConditionalTeleport.vue'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { resolvePartColor } from '../../composables/useThemeClasses'
import { useCssTransition } from '../../composables/useCssTransition'
import { useShowHide } from '../../composables/useShowHide'
import { useMenuKeyboard, usesStackedSubmenus } from '../../composables/useMenuKeyboard'
import { useMenuLevel } from '../../composables/useMenuLevel'
import { menuInjectionKey } from '../../utils/keys'
import { getSafeDocument, getSafeWindow } from '../../utils/dom'
import { noop } from '../../utils/functions'
import { getElement } from '../../utils/getElement'
import { getMenuFallbackPlacements, isBoundary, isRootBoundary } from '../../utils/floatingUi'
import { breakpointWidths, responsiveKeys } from '../../utils/responsive'
import type {
  BMenuActivatorSlotsData,
  BMenuEmits,
  BMenuProps,
  BMenuSlots,
  MenuActivatorProps,
  ShowHideSlotsData,
} from '../../types'

// Fallthrough attrs go to the toggle (the template root is a fragment)
defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(defineProps<Omit<BMenuProps, 'modelValue'>>(), {
  autoClose: true,
  boundary: 'clippingAncestors',
  boundaryPadding: undefined,
  color: undefined,
  disabled: false,
  display: 'dynamic',
  floatingMiddleware: undefined,
  id: undefined,
  initialAnimation: false,
  lazy: false,
  menuAttrs: undefined,
  noTransition: false,
  noFlip: false,
  noShift: false,
  offset: 2,
  placement: 'bottom-start',
  reference: undefined,
  responsivePlacement: undefined,
  scrollable: false,
  show: false,
  size: undefined,
  strategy: 'absolute',
  submenuDelay: () => ({ show: 0, hide: 100 }),
  submenuTriggers: () => ['click', 'hover'],
  teleportTo: undefined,
  text: undefined,
  translucent: false,
  unmountLazy: false,
  variant: 'solid',
  visible: false,
})
const props = useDefaults(_props, 'BMenu')
const emit = defineEmits<BMenuEmits>()
defineSlots<BMenuSlots>()

const modelValue = defineModel<Exclude<BMenuProps['modelValue'], undefined>>({ default: false })

const computedId = useId(() => props.id, 'menu')
const menuId = computed(() => `${computedId.value}-menu`)

const computedColor = computed(() => resolvePartColor(props.color, { theme: 'secondary' }))

const menuElement = useTemplateRef<HTMLElement>('menu')
const toggleElement = shallowRef<HTMLElement | null>(null)
const setToggle = (el: Element | ComponentPublicInstance | null) => {
  const node = el instanceof Element ? el : ((el?.$el as Element | null | undefined) ?? null)
  toggleElement.value = node instanceof HTMLElement ? node : null
}

// How many hides and toggles listeners prevented so far, so `onDocumentEvent` can tell that the
// current event already asked
let refusals = 0
const countedEmit: EmitFn = (name: string, ...args: unknown[]) => {
  if (name === 'hide-prevented' || name === 'toggle-prevented') refusals++
  ;(emit as EmitFn)(name, ...args)
}

const { run } = useCssTransition(menuElement)
const { visible, isActive, instant, contentShowing, show, hide, toggle, toggleFrom } = useShowHide(
  { modelValue, props, emit: countedEmit, element: menuElement, id: computedId },
  {
    transition: () => run(),
    // A disabled menu can't be opened by `show()`, `v-model` or an injected `show`, renders closed,
    // and always closes when it becomes disabled
    disabled: () => props.disabled,
    // The triggers (`'esc'`, `'click-outside'`, ...) are reported on `hide` / `hidden` only
    triggerEvent: () => undefined,
  },
)

// Positioning (a port of v6 alpha.2 `menu.ts` on Floating UI): `offset`, `flip` with v6's fallback
// map, `shift` and `size`. `transform: false` writes `left` / `top` (v6's CSS animates
// `transform`); the final placement goes to `data-bs-placement` for v6's `transform-origin` rules
const activeBreakpoint = useBreakpoints(breakpointWidths).active()
const computedPlacement = computed<Placement>(() => {
  let value = props.placement
  const responsive = props.responsivePlacement
  if (responsive) {
    const width = breakpointWidths[activeBreakpoint.value as keyof typeof breakpointWidths] ?? 0
    for (const bp of responsiveKeys) {
      const entry = responsive[bp]
      if (entry && breakpointWidths[bp] <= width) value = entry
    }
  }
  return value
})

// Between a show starting and `hidden`: v6 keeps positioning during the exit transition
const positioning = shallowRef(false)
const isStatic = computed(() => positioning.value && props.display === 'static')

// `reference` (an id, selector, element or component, as BPopover takes it), else the toggle
const referenceElement = computed<HTMLElement | null>(() => {
  const reference = toValue(props.reference)
  return reference ? (getElement(reference) ?? null) : toggleElement.value
})

const boundary = computed(() => (isBoundary(props.boundary) ? props.boundary : undefined))
const rootBoundary = computed(() => (isRootBoundary(props.boundary) ? props.boundary : undefined))
const floatingMiddleware = computed<readonly Middleware[]>(() => {
  if (props.floatingMiddleware !== undefined) return props.floatingMiddleware
  const overflow = {
    boundary: boundary.value,
    rootBoundary: rootBoundary.value,
    padding: props.boundaryPadding,
  }
  const middleware: Middleware[] = [
    offsetMiddleware(
      typeof props.offset === 'string' ? Number.parseFloat(props.offset) || 0 : props.offset,
    ),
  ]
  if (!props.noFlip) {
    middleware.push(
      flip({
        ...overflow,
        fallbackPlacements: getMenuFallbackPlacements(computedPlacement.value),
      }),
    )
  }
  if (!props.noShift) middleware.push(shift(overflow))
  // v6 alpha.2: the space left in the boundary goes to `--bs-menu-available-width` /
  // `--bs-menu-available-height`, which v6's CSS uses as `max-width` / `max-height`
  middleware.push(
    size({
      ...overflow,
      apply: ({ availableWidth, availableHeight, elements }) => {
        const menu = menuElement.value
        if (!menu || elements.floating !== menu || !visible.value) return
        if (getSafeWindow()?.getComputedStyle(menu).position === 'static') return
        menu.style.setProperty(
          '--bs-menu-available-width',
          `${Math.max(0, Math.floor(availableWidth))}px`,
        )
        menu.style.setProperty(
          '--bs-menu-available-height',
          `${Math.max(0, Math.floor(availableHeight))}px`,
        )
        syncLayout()
      },
    }),
  )
  return middleware
})

// v6 alpha.2 `_syncSubmenuLayout`: `[data-bs-menu-constrained]` makes a menu that no longer fits
// scroll, and a menu that scrolls stacks its submenus (`[data-bs-menu-stacked]`), since a
// scrolling box would clip them. The attributes are not in the template, so renders keep them
const syncLayout = () => {
  const menu = menuElement.value
  const win = getSafeWindow()
  if (!menu || !win) return
  const overflows = menu.scrollHeight > menu.clientHeight
  if (!menu.querySelector(':scope > .submenu.show')) {
    menu.toggleAttribute('data-bs-menu-constrained', overflows)
  } else if (usesStackedSubmenus(menu) && overflows) {
    // An open stacked submenu can need more room than its parent
    menu.setAttribute('data-bs-menu-constrained', '')
  }
  const { overflowX, overflowY } = win.getComputedStyle(menu)
  menu.toggleAttribute('data-bs-menu-stacked', overflowX !== 'visible' || overflowY !== 'visible')
}
const clearLayout = () => {
  const menu = menuElement.value
  if (!menu) return
  menu.style.removeProperty('--bs-menu-available-width')
  menu.style.removeProperty('--bs-menu-available-height')
  menu.removeAttribute('data-bs-menu-constrained')
  menu.removeAttribute('data-bs-menu-stacked')
}

// Floating UI only gets the reference while the menu shows, so a closed menu is never positioned
const {
  floatingStyles: positionStyles,
  placement: floatingPlacement,
  isPositioned,
  update,
} = useFloating(
  computed(() => (positioning.value && !isStatic.value ? referenceElement.value : null)),
  menuElement,
  {
    placement: computedPlacement,
    // Floating UI types `middleware` as mutable but only reads it
    middleware: floatingMiddleware as ComputedRef<Middleware[]>,
    strategy: () => props.strategy,
    transform: false,
    open: positioning,
  },
)
const floatingStyles = computed(() =>
  isPositioned.value ? { ...positionStyles.value, margin: '0' } : undefined,
)
const finalPlacement = computed(() => (isPositioned.value ? floatingPlacement.value : undefined))

let stopAutoUpdate: (() => void) | undefined
const start = () => {
  stopAutoUpdate?.()
  stopAutoUpdate = undefined
  positioning.value = true
  if (isStatic.value || !referenceElement.value || !menuElement.value) return
  stopAutoUpdate = autoUpdate(referenceElement.value, menuElement.value, update)
}
const reset = () => {
  stopAutoUpdate?.()
  stopAutoUpdate = undefined
  positioning.value = false
  clearLayout()
}
onBeforeUnmount(reset)

const { closeAll: closeSubmenus, closeUnrelated } = useMenuLevel()

const { onKeydown } = useMenuKeyboard({
  toggle: toggleElement,
  menu: menuElement,
  visible,
  show,
  hide,
  focused: closeUnrelated,
})

// A teleported menu is out of the toggle's place in the tab order. A port of v6 alpha.2
// `_handlePortaledTab`: Tab from the toggle enters the menu, Shift+Tab from its first tab stop
// goes back to the toggle, and Tab from its last one continues from the toggle's place
const SELECTOR_TAB_STOPS =
  ':is(a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]):not(:disabled, .disabled)'
const onPortaledTab = (event: KeyboardEvent) => {
  const menu = menuElement.value
  const toggleEl = toggleElement.value
  if (event.key !== 'Tab' || event.defaultPrevented) return
  if (!props.teleportTo || !visible.value || !menu || !toggleEl) return
  const stops = Array.from(menu.querySelectorAll<HTMLElement>(SELECTOR_TAB_STOPS)).filter(
    (el) =>
      (el.tabIndex >= 0 || (el.isContentEditable && !el.hasAttribute('tabindex'))) &&
      !el.closest('[inert]') &&
      el.getClientRects().length > 0,
  )
  const first = stops[0]
  if (event.target === toggleEl && !event.shiftKey && first) {
    event.preventDefault()
    first.focus()
    return
  }
  if (event.shiftKey && event.target === first) {
    event.preventDefault()
    toggleEl.focus()
  } else if (!event.shiftKey && event.target === stops.at(-1)) {
    // No preventDefault: the browser moves on from the toggle in the page's tab order
    toggleEl.focus()
  }
}
const onToggleKeydown = (event: KeyboardEvent) => {
  onPortaledTab(event)
  return onKeydown(event)
}
const onMenuKeydown = (event: KeyboardEvent) => {
  onPortaledTab(event)
  return onKeydown(event)
}

// `role: 'menu'` (or `'menubar'`) in `menuAttrs` opts into ARIA menu semantics: the toggle gets
// `aria-haspopup`, the items take menu item roles and the submenus `role="menu"`
const isAriaMenu = computed(
  () => props.menuAttrs?.role === 'menu' || props.menuAttrs?.role === 'menubar',
)

const menuClasses = computed(() => ({
  show: visible.value,
  'transition-none': props.noTransition || instant.value,
  'menu-translucent': props.translucent,
  'menu-scrollable': props.scrollable,
}))

// Emits the cancelable `toggle`, like `toggle()`; `hide` / `hidden` report trigger `'toggle'`
const onToggleClick = () => {
  void toggleFrom('toggle')
}

const toggleProps = computed<MenuActivatorProps>(() => ({
  ref: setToggle,
  id: computedId.value,
  class: { show: visible.value },
  'aria-expanded': visible.value ? 'true' : 'false',
  'aria-controls': menuId.value,
  ...(isAriaMenu.value ? { 'aria-haspopup': 'menu' as const } : {}),
  onClick: onToggleClick,
  onKeydown: onToggleKeydown,
}))

const sharedSlots = computed<ShowHideSlotsData>(() => ({
  id: computedId.value,
  show: () => show(),
  hide,
  toggle: () => toggle(),
  visible: visible.value,
  active: isActive.value,
}))

const activatorSlotData = computed<BMenuActivatorSlotsData>(() => ({
  ...sharedSlots.value,
  props: toggleProps.value,
}))

// Touch devices: iOS only delegates clicks to the document (for auto-close) on elements with a
// mouse listener, so v6 adds no-op `mouseover` listeners to the body's children while open
let touchTargets: Element[] = []
const addTouchWorkaround = () => {
  const doc = getSafeDocument()
  if (!doc || !('ontouchstart' in doc.documentElement)) return
  if (toggleElement.value?.closest('.navbar-nav')) return
  touchTargets = Array.from(doc.body.children)
  touchTargets.forEach((el) => el.addEventListener('mouseover', noop))
}
const removeTouchWorkaround = () => {
  touchTargets.forEach((el) => el.removeEventListener('mouseover', noop))
  touchTargets = []
}

const onShowStarted = () => {
  syncLayout()
  start()
  toggleElement.value?.focus({ focusVisible: false } as FocusOptions)
  addTouchWorkaround()
}

watch(
  visible,
  (value) => {
    if (value) {
      onShowStarted()
    } else {
      removeTouchWorkaround()
      closeSubmenus()
    }
  },
  { flush: 'post' },
)
// v6 keeps positioning during the exit transition and clears `data-bs-placement` after `hidden`
watch(isActive, (value) => {
  if (!value) reset()
})

onMounted(() => {
  if (visible.value) start()
})
onBeforeUnmount(removeTouchWorkaround)

// A click inside a form in the menu keeps it open, like any interaction with a form control
const isInMenuForm = (target: EventTarget | null) => {
  const form = (target as HTMLElement | null)?.closest?.('form')
  return !!form && !!menuElement.value?.contains(form)
}

// Item clicks are handled here, with trigger `'item'`. The click then bubbles to the document,
// where `onDocumentEvent` skips it, so a cancelled `'item'` hide is not retried as `'click-inside'`
const itemClicks = new WeakSet<Event>()
const itemClick = (event: Event) => {
  itemClicks.add(event)
  if (props.autoClose !== true && props.autoClose !== 'inside') return
  if (isInMenuForm(event.currentTarget)) return
  void hide('item')
}

// Auto-close: a port of v6 `Menu.clearMenus`, listening on the document only while open.
// Vue renders between the listeners of one user click, so a menu opened by a button outside it is
// already listening when that click reaches the document. Only events that began while the menu was
// open can close it: those also passed the capture listener on their way down. One event asks once:
// when a listener below already asked (an outside button calling `toggle()`) and was refused, the
// count differs from the one at the capture listener
const refusalsAtStart = new WeakMap<Event, number>()
const onDocumentCapture = (event: Event) => {
  refusalsAtStart.set(event, refusals)
}
const onDocumentEvent = (event: Event) => {
  if (refusalsAtStart.get(event) !== refusals) return
  if (!visible.value || props.autoClose === false || itemClicks.has(event)) return
  const isKeyup = event.type === 'keyup'
  if ((event as MouseEvent).button === 2 || (isKeyup && (event as KeyboardEvent).key !== 'Tab')) {
    return
  }
  const menu = menuElement.value
  const toggleEl = toggleElement.value
  const path = event.composedPath()
  const isMenuTarget = !!menu && path.includes(menu)
  if (
    (toggleEl && path.includes(toggleEl)) ||
    (props.autoClose === 'inside' && !isMenuTarget) ||
    (props.autoClose === 'outside' && isMenuTarget)
  ) {
    return
  }
  // Interacting with form controls, or with anything inside a form in the menu, keeps it open,
  // and so does tabbing between its items
  const target = event.target as HTMLElement
  if (
    menu?.contains(target) &&
    (isKeyup || /input|select|option|textarea|form/i.test(target.tagName) || isInMenuForm(target))
  ) {
    return
  }
  void hide(isKeyup ? 'tab' : isMenuTarget ? 'click-inside' : 'click-outside')
}
const openDocument = () => (visible.value ? getSafeDocument() : null)
useEventListener(openDocument, ['click', 'keyup'], onDocumentCapture, { capture: true })
useEventListener(openDocument, ['click', 'keyup'], onDocumentEvent)

provide(menuInjectionKey, {
  id: computedId,
  show,
  hide,
  toggle,
  visible: readonly(visible),
  itemClick,
  ariaMenu: isAriaMenu,
  submenuTriggers: toRef(() => props.submenuTriggers),
  submenuDelay: toRef(() => props.submenuDelay),
})

defineExpose({
  hide,
  show,
  toggle,
  /** Recomputes the menu's position */
  update,
})
</script>
