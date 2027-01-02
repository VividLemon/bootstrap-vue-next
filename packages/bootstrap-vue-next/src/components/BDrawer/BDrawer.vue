<template>
  <dialog
    :id="computedId"
    ref="element"
    :class="computedClasses"
    :role="isPresentation ? 'presentation' : undefined"
    :aria-labelledby="!props.noHeader && !isPresentation ? headerTitleProps.id : undefined"
  >
    <template v-if="contentShowing || isInline || navbar">
      <div v-if="!props.noHeader" ref="header" class="drawer-header" v-bind="props.headerAttrs">
        <slot name="header" v-bind="sharedSlots" :props="headerTitleProps">
          <h5 :id="headerTitleProps.id" class="drawer-title" v-bind="props.titleAttrs">
            <slot name="title" v-bind="sharedSlots">
              {{ props.title }}
            </slot>
          </h5>
          <template v-if="!props.noHeaderClose">
            <slot name="header-close-wrapper" v-bind="sharedSlots" :props="headerCloseWrapperProps">
              <BButton
                v-if="slots['header-close']"
                class="ms-auto"
                :color="{ theme: 'secondary' }"
                :aria-label="props.headerClose?.label"
                :autofocus="props.focus === 'close' ? true : undefined"
                v-bind="props.headerClose?.attrs"
                @click="hide('close')"
              >
                <slot name="header-close" v-bind="sharedSlots" />
              </BButton>
              <BCloseButton
                v-else
                :aria-label="props.headerClose?.label ?? 'Close'"
                :autofocus="props.focus === 'close' ? true : undefined"
                v-bind="props.headerClose?.attrs"
                @click="hide('close')"
              />
            </slot>
          </template>
        </slot>
      </div>
      <div class="drawer-body" v-bind="props.bodyAttrs">
        <slot v-bind="sharedSlots" />
      </div>
      <div v-if="slots.footer" class="drawer-footer" v-bind="props.footerAttrs">
        <slot name="footer" v-bind="sharedSlots" />
      </div>
    </template>
  </dialog>
</template>

<script setup lang="ts">
import { useEventListener, useResizeObserver, useSwipe, type UseSwipeDirection } from '@vueuse/core'
import {
  computed,
  type EmitFn,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import type {
  BDrawerEmits,
  BDrawerProps,
  BDrawerSlots,
  BDrawerSlotsData,
  CloseWrapperProps,
  HeaderTitleProps,
} from '../../types'
import BButton from '../BButton/BButton.vue'
import BCloseButton from '../BButton/BCloseButton.vue'
import { useDefaults } from '../../composables/useDefaults'
import { useDialogBase } from '../../composables/useDialogBase'
import { useId } from '../../composables/useId'
import { navbarInjectionKey } from '../../utils/keys'

const _props = withDefaults(defineProps<Omit<BDrawerProps, 'modelValue'>>(), {
  backdrop: true,
  bodyAttrs: undefined,
  focus: undefined,
  footerAttrs: undefined,
  headerAttrs: undefined,
  headerClose: undefined,
  id: undefined,
  initialAnimation: false,
  keyboard: true,
  lazy: false,
  noHeader: false,
  noHeaderClose: false,
  noTransition: false,
  placement: 'start',
  responsive: undefined,
  scroll: false,
  sheet: false,
  show: false,
  title: undefined,
  titleAttrs: undefined,
  translucent: false,
  unmountLazy: false,
  visible: false,
})
const props = useDefaults(_props, 'BDrawer')
const emit = defineEmits<BDrawerEmits>()
const slots = defineSlots<BDrawerSlots>()

/**
 * Inside `BNavbar`: the navbar's expand rules show the closed drawer inline, so its content renders
 * eagerly (also on the server, whatever `lazy` says), a drawer without `id` takes the navbar's
 * drawer id (the one `BNavbarToggle` opens without `target`), and it registers with the navbar
 */
const navbar = inject(navbarInjectionKey, null)

const computedId = useId(() => props.id || navbar?.defaultDrawerId?.value, 'drawer')
const registration = navbar?.registerDrawer?.(computedId)
onBeforeUnmount(() => registration?.unregister())
const modelValue = defineModel<Exclude<BDrawerProps['modelValue'], undefined>>({ default: false })

const element = useTemplateRef<HTMLDialogElement | null>('element')
const header = useTemplateRef<HTMLElement | null>('header')

/**
 * The `.navbar` around the drawer, found on mount as Bootstrap v6 does (`closest('.navbar')`), so a
 * drawer in a plain `<nav class="navbar">` behaves the same
 */
const navbarElement = shallowRef<HTMLElement | null>(null)

/**
 * A responsive drawer at or above its breakpoint, or a drawer in an expanded navbar: the v6 CSS
 * renders it inline (static, always visible, header hidden). Read from the computed `position`,
 * as Bootstrap v6 does, so the CSS stays the only source of the breakpoint (and of the navbar's
 * container query). `false` on the server and until mounted, so SSR and hydration render the same
 * markup
 */
const isInline = ref(false)
const readInline = (): boolean => {
  const el = element.value
  if (!el || (props.responsive === undefined && !navbarElement.value)) return false
  return el.ownerDocument.defaultView?.getComputedStyle(el).position !== 'fixed'
}

// Bootstrap v6 Drawer is a native `<dialog>` on the same base as Dialog. It is modal unless it
// keeps the page scrollable without a backdrop (`drawer.ts`, `_getShowOptions`). As with Dialog,
// `close()` waits for the exit transition: `.hiding` slides the drawer out and fades its
// `::backdrop` while it is still open
const { visible, isActive, isInstant, isHiding, bouncing, contentShowing, show, hide, toggle } =
  useDialogBase(
    { modelValue, props, emit: emit as EmitFn, element, id: computedId },
    {
      modal: () => props.backdrop !== false || !props.scroll,
      lockScroll: () => !props.scroll,
      backdrop: () => props.backdrop,
      keyboard: () => props.keyboard,
      noTransition: () => props.noTransition,
      deferClose: true,
      // Drawer has no trigger events of its own: every trigger is read from the `hide` event
      triggerEvent: () => undefined,
      // An inline drawer can't open as a drawer (Bootstrap v6 alpha.2 `_canShow`)
      beforeShowCommit: () => {
        isInline.value = readInline()
        return !isInline.value
      },
    },
  )

/**
 * Inline and closed (after any exit transition): the dialog semantics are dropped. A drawer that
 * stays open after the app prevented the `resize` hide keeps them, as Bootstrap v6 alpha.2 does
 * (`syncInlineSemantics`). Whether its header shows is the CSS's call: alpha.2 keeps it for an
 * open responsive drawer and hides it in an expanded navbar
 */
const isPresentation = computed(() => isInline.value && !isActive.value)

/**
 * Bootstrap v6 hides an open drawer once it is no longer `position: fixed`: on a window `resize`
 * for a responsive drawer, and when its navbar resizes (the navbar expands by its own width)
 */
const syncInline = () => {
  isInline.value = readInline()
  if (isInline.value && visible.value) void hide('resize')
}
let resizeFrame: number | undefined
const scheduleSync = () => {
  if (resizeFrame !== undefined) return
  resizeFrame = requestAnimationFrame(() => {
    resizeFrame = undefined
    syncInline()
  })
}
useEventListener('resize', () => {
  if (props.responsive === undefined && !navbarElement.value) return
  scheduleSync()
})
useResizeObserver(navbarElement, scheduleSync)
onMounted(() => {
  navbarElement.value = element.value?.parentElement?.closest<HTMLElement>('.navbar') ?? null
  syncInline()
})
onBeforeUnmount(() => {
  if (resizeFrame !== undefined) cancelAnimationFrame(resizeFrame)
})
watch(
  () => props.responsive,
  () => {
    // The class changes on the next render
    void nextTick(syncInline)
  },
)

/**
 * The swipe that dismisses the drawer: towards its edge, and for `fullscreen` as for `start`
 * (Bootstrap v6 alpha.2 has no rule for it), although it slides out downwards
 */
const dismissDirection = (): UseSwipeDirection => {
  if (props.placement === 'top') return 'up'
  if (props.placement === 'bottom') return 'down'
  const el = element.value
  const rtl = el?.ownerDocument.defaultView?.getComputedStyle(el).direction === 'rtl'
  if (props.placement === 'end') return rtl ? 'left' : 'right'
  return rtl ? 'right' : 'left'
}
// On the header when there is one (Bootstrap v6 alpha.2), so swiping doesn't fight scrolling
// the body
useSwipe(() => header.value ?? element.value, {
  threshold: 40,
  onSwipeEnd: (event, direction) => {
    // VueUse also ends the swipe when the system takes the gesture over, e.g. for "back"
    if (event.type === 'touchcancel') return
    if (!visible.value || isInline.value || direction !== dismissDirection()) return
    void hide('swipe')
  },
})

const computedClasses = computed(() => [
  props.responsive === undefined ? 'drawer' : `${props.responsive}:drawer`,
  `drawer-${props.placement}`,
  {
    'drawer-sheet': props.sheet,
    'drawer-translucent': props.translucent,
    'drawer-instant': isInstant.value,
    hiding: isHiding.value,
    'drawer-static': bouncing.value,
  },
])

const headerTitleProps = computed<HeaderTitleProps>(() => ({ id: `${computedId.value}-label` }))

const headerCloseWrapperProps = computed<CloseWrapperProps>(() => ({
  type: 'button',
  class: 'ms-auto',
  'aria-label': props.headerClose?.label,
  autofocus: props.focus === 'close' ? true : undefined,
  onClick: () => {
    void hide('close')
  },
}))

const sharedSlots = computed<BDrawerSlotsData>(() => ({
  id: computedId.value,
  hide: (trigger) => hide(trigger),
  show: () => show(),
  toggle: () => toggle(),
  active: isActive.value,
  visible: visible.value,
  inline: isInline.value,
  placement: props.placement,
}))

defineExpose({
  hide,
  id: computedId,
  show,
  toggle,
  visible,
})
</script>
