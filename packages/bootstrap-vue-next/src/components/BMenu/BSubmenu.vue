<template>
  <div
    ref="wrapper"
    class="submenu"
    :class="{ show: isOpen }"
    @mousemove="trackPointer"
    @mouseleave="onLeave"
  >
    <button
      v-bind="$attrs"
      :id="computedId"
      ref="trigger"
      type="button"
      class="menu-item"
      :class="{ disabled: props.disabled }"
      :disabled="props.disabled"
      :role="menuData?.ariaMenu.value ? 'menuitem' : undefined"
      aria-haspopup="true"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-controls="menuId"
      @pointerenter="trackPointerType"
      @pointerdown="trackPointerType"
      @mouseenter="onTriggerEnter"
      @click="onTriggerClick"
      @keydown="onTriggerKeydown"
    >
      <slot name="button-content">{{ props.text }}</slot>
    </button>
    <div
      :id="menuId"
      ref="menu"
      :role="menuData?.ariaMenu.value ? 'menu' : undefined"
      v-bind="props.menuAttrs"
      class="menu"
      :class="{ show: isOpen }"
      :style="menuStyles"
      :data-bs-placement="lastPlacement"
      @mouseenter="cancelHoverTimer"
      @keydown="onMenuKeydown"
    >
      <!-- v6 alpha.2 adds the Back item while the submenu is open; its CSS shows it only when
      submenus stack -->
      <div v-if="isOpen" class="menu-back" :role="menuData?.ariaMenu.value ? 'none' : undefined">
        <button
          type="button"
          class="menu-item"
          :role="menuData?.ariaMenu.value ? 'menuitem' : undefined"
          @click.stop="onBackClick"
        >
          <slot name="back-content">{{ props.backText }}</slot>
        </button>
      </div>
      <slot :visible="isOpen" />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  autoUpdate,
  flip,
  type Middleware,
  offset,
  type Placement,
  shift,
  useFloating,
} from '@floating-ui/vue'
import {
  computed,
  type CSSProperties,
  inject,
  nextTick,
  onBeforeUnmount,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { useTextDirection } from '@vueuse/core'
import {
  focusMenuItem,
  getMenuItems,
  isComposing,
  isFormControl,
  usesStackedSubmenus,
} from '../../composables/useMenuKeyboard'
import { useMenuLevel } from '../../composables/useMenuLevel'
import { resolveTriggerDelay, resolveTriggers } from '../../utils/triggers'
import { menuInjectionKey, menuLevelInjectionKey, type MenuLevelSubmenu } from '../../utils/keys'
import type { BSubmenuProps, BSubmenuSlots } from '../../types'

// Fallthrough attrs go to the trigger, as on `BMenu`'s toggle
defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(defineProps<BSubmenuProps>(), {
  backText: 'Back',
  delay: undefined,
  disabled: false,
  id: undefined,
  menuAttrs: undefined,
  text: undefined,
  triggers: undefined,
})
const props = useDefaults(_props, 'BSubmenu')
defineSlots<BSubmenuSlots>()

const computedId = useId(() => props.id, 'submenu')
const menuId = computed(() => `${computedId.value}-menu`)

const menuData = inject(menuInjectionKey, null)
const parentLevel = inject(menuLevelInjectionKey, null)
const { closeAll: closeNested, closeUnrelated } = useMenuLevel()

const wrapperElement = useTemplateRef<HTMLElement>('wrapper')
const triggerElement = useTemplateRef<HTMLElement>('trigger')
const menuElement = useTemplateRef<HTMLElement>('menu')

const isOpen = shallowRef(false)

// Below `sm`, or in a menu that scrolls, a submenu replaces its parent in place (v6 alpha.2
// `--bs-menu-stack-submenus`): hover does nothing, a click opens it even when only hover is a
// trigger, and its Back item (or Escape / ←) returns to the parent
const isStacked = () => usesStackedSubmenus(wrapperElement.value?.closest('.menu'))
// The page's direction (`<html dir>`, as v6's `isRTL()`), kept current while mounted
const textDirection = useTextDirection({ observe: true })
const rtl = computed(() => textDirection.value === 'rtl')

// Positioning (a port of v6 `_createSubmenuFloating`): `end-start` against the `.submenu`
// wrapper, falling back to the other side and to the bottom-aligned placements
const placement = computed<Placement>(() => (rtl.value ? 'left-start' : 'right-start'))
const middleware = computed<Middleware[]>(() => [
  offset({ mainAxis: 0, crossAxis: -4 }),
  flip({
    fallbackPlacements: rtl.value
      ? ['right-start', 'left-end', 'right-end']
      : ['left-start', 'right-end', 'left-end'],
  }),
  shift({ padding: 8 }),
])
const {
  floatingStyles,
  placement: floatingPlacement,
  isPositioned,
} = useFloating(
  computed(() => (isOpen.value ? wrapperElement.value : null)),
  menuElement,
  {
    placement,
    middleware,
    transform: false,
    open: isOpen,
    whileElementsMounted: autoUpdate,
  },
)

// v6 keeps the last position while the submenu fades out, so it does not snap back over the
// parent menu, and keeps it transparent on the next open until it is positioned again
const lastStyles = shallowRef<CSSProperties>()
const lastPlacement = shallowRef<Placement>()
watch([isPositioned, floatingStyles, floatingPlacement], ([positioned, styles, final]) => {
  if (!positioned) return
  lastStyles.value = { ...styles, margin: '0' }
  lastPlacement.value = final
})
const menuStyles = computed<CSSProperties | undefined>(() =>
  isOpen.value && !isPositioned.value ? { ...lastStyles.value, opacity: '0' } : lastStyles.value,
)

// The pending hover open (show delay) or close (hide delay)
let hoverTimeout: ReturnType<typeof setTimeout> | undefined
const cancelHoverTimer = () => {
  clearTimeout(hoverTimeout)
  hoverTimeout = undefined
}

const handle: MenuLevelSubmenu = {
  element: wrapperElement,
  close: () => {
    cancelHoverTimer()
    if (!isOpen.value) return
    closeNested()
    isOpen.value = false
  },
}
const close = handle.close

const open = () => {
  cancelHoverTimer()
  if (props.disabled) return
  parentLevel?.closeOthers(handle)
  if (isOpen.value) return
  isOpen.value = true
}

const registration = parentLevel?.register(handle)
onBeforeUnmount(() => {
  cancelHoverTimer()
  registration?.unregister()
})
watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) close()
  },
)

// This submenu's own `triggers` / `delay` win over the menu's `submenuTriggers` / `submenuDelay`
// `null` is a value here (no trigger), on the submenu and on the menu; only `undefined` falls back
const triggers = computed(() =>
  resolveTriggers(
    props.triggers !== undefined
      ? props.triggers
      : menuData
        ? menuData.submenuTriggers.value
        : ['click', 'hover'],
  ),
)
const delay = computed(() => props.delay ?? menuData?.submenuDelay.value ?? { show: 0, hide: 100 })
const hoverOpens = computed(() => triggers.value.hover)
const clickOpens = computed(() => triggers.value.click)

// Hover intent: the last pointer position inside the submenu, for the safe triangle
let lastPointer: { x: number; y: number } | undefined
const trackPointer = (event: MouseEvent) => {
  if (!hoverOpens.value) return
  lastPointer = { x: event.clientX, y: event.clientY }
}

const triangleSign = (
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y)

// v6 `_isMovingTowardSubmenu`: the pointer is inside the triangle between its last position and
// the near edge of the submenu
const isMovingTowardMenu = (event: MouseEvent) => {
  const menu = menuElement.value
  if (!lastPointer || !menu) return false
  const rect = menu.getBoundingClientRect()
  const x = rtl.value ? rect.right : rect.left
  const point = { x: event.clientX, y: event.clientY }
  const top = { x, y: rect.top }
  const bottom = { x, y: rect.bottom }
  const d1 = triangleSign(point, lastPointer, top)
  const d2 = triangleSign(point, top, bottom)
  const d3 = triangleSign(point, bottom, lastPointer)
  const hasNegative = d1 < 0 || d2 < 0 || d3 < 0
  const hasPositive = d1 > 0 || d2 > 0 || d3 > 0
  return !(hasNegative && hasPositive)
}

// v6 alpha.2 `menu.ts` tracks the pointer type: a touch or pen tap also fires an emulated
// `mouseenter` before its `click`, so hover-opening there would make the click close it again
let lastPointerType: string | undefined
const trackPointerType = (event: PointerEvent) => {
  lastPointerType = event.pointerType
}

const onTriggerEnter = () => {
  if (!hoverOpens.value || isStacked()) return
  if (lastPointerType !== undefined && lastPointerType !== 'mouse') return
  cancelHoverTimer()
  const ms = resolveTriggerDelay(delay.value, 'show')
  if (ms > 0) hoverTimeout = setTimeout(open, ms)
  else open()
}

const onLeave = (event: MouseEvent) => {
  if (!hoverOpens.value || isStacked()) return
  if (lastPointerType !== undefined && lastPointerType !== 'mouse') return
  // Leaving before the show delay ran out cancels the open
  if (!isOpen.value) {
    cancelHoverTimer()
    return
  }
  if (isMovingTowardMenu(event)) return
  cancelHoverTimer()
  hoverTimeout = setTimeout(close, resolveTriggerDelay(delay.value, 'hide'))
}

// Focuses the first item of the open submenu: the Back item when submenus stack, otherwise the
// first item after it (v6 alpha.2)
const focusFirstItem = async () => {
  await nextTick()
  const menu = menuElement.value
  if (!isOpen.value || !menu) return
  getMenuItems(menu)[0]?.focus()
}

// The click does not reach the menu's auto-close
const onTriggerClick = (event: MouseEvent) => {
  const stacked = isStacked()
  if (!clickOpens.value && !(stacked && hoverOpens.value)) return
  event.preventDefault()
  event.stopPropagation()
  if (isOpen.value) {
    close()
    return
  }
  open()
  if (stacked) void focusFirstItem()
}

// A stacked submenu hides its trigger while open, so focus waits for the render that shows it
const focusTrigger = async () => {
  await nextTick()
  triggerElement.value?.focus()
}

const onBackClick = () => {
  close()
  void focusTrigger()
}

// Enter, Space and → (← in RTL) open the submenu and focus its first item
const onTriggerKeydown = (event: KeyboardEvent) => {
  if (isComposing(event)) return
  const enterKey = rtl.value ? 'ArrowLeft' : 'ArrowRight'
  if (event.key !== 'Enter' && event.key !== ' ' && event.key !== enterKey) return
  event.preventDefault()
  event.stopPropagation()
  open()
  void focusFirstItem()
}

// Keys inside the submenu stay here: ↑ / ↓ / Home / End move along its items, and ← (→ in RTL)
// or Escape close it and return focus to its trigger
const onMenuKeydown = (event: KeyboardEvent) => {
  if (isComposing(event)) return
  const target = event.target as HTMLElement
  const exitKey = rtl.value ? 'ArrowRight' : 'ArrowLeft'
  const isMove = ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)
  if (!isMove && event.key !== exitKey && event.key !== 'Escape') return
  if (event.key !== 'Escape' && (isFormControl(target) || !target.matches('.menu-item'))) return
  event.preventDefault()
  event.stopPropagation()
  if (isMove) {
    const menu = menuElement.value
    const item = menu && focusMenuItem(menu, event)
    if (item) closeUnrelated(item)
    return
  }
  close()
  void focusTrigger()
}

defineExpose({
  hide: close,
  show: open,
})
</script>
