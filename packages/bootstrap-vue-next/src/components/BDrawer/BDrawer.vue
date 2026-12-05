<template>
  <dialog
    :id="computedId"
    ref="element"
    :class="computedClasses"
    :role="isInline ? 'presentation' : undefined"
    :aria-labelledby="!props.noHeader && !isInline ? `${computedId}-label` : undefined"
    v-bind="nativeAttrs"
  >
    <template v-if="contentShowing || isInline">
      <div v-if="!props.noHeader" ref="header" class="drawer-header" v-bind="props.headerAttrs">
        <slot name="header" v-bind="sharedSlots">
          <h5 :id="`${computedId}-label`" class="drawer-title" v-bind="props.titleAttrs">
            <slot name="title" v-bind="sharedSlots">
              {{ props.title }}
            </slot>
          </h5>
          <template v-if="!props.noHeaderClose">
            <slot name="header-close" v-bind="sharedSlots">
              <BCloseButton
                :aria-label="props.headerClose?.label ?? 'Close'"
                :autofocus="props.focus === 'close' ? true : undefined"
                v-bind="props.headerClose?.attrs"
                @click="close"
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
import { useEventListener, useSwipe, type UseSwipeDirection } from '@vueuse/core'
import {
  computed,
  type EmitFn,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import type { BDrawerEmits, BDrawerProps, BDrawerSlots, BDrawerSlotsData } from '../../types'
import BCloseButton from '../BButton/BCloseButton.vue'
import { useDefaults } from '../../composables/useDefaults'
import { useDialogBase } from '../../composables/useDialogBase'
import { useId } from '../../composables/useId'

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

const computedId = useId(() => props.id, 'drawer')
const modelValue = defineModel<Exclude<BDrawerProps['modelValue'], undefined>>({ default: false })

const element = useTemplateRef<HTMLDialogElement | null>('element')
const header = useTemplateRef<HTMLElement | null>('header')

/**
 * A responsive drawer at or above its breakpoint: the v6 CSS renders it inline (static, always
 * visible, header hidden). Read from the computed `position`, as Bootstrap v6 does, so the CSS
 * stays the only source of the breakpoint. `false` on the server and until mounted, so SSR and
 * hydration render the same markup
 */
const isInline = ref(false)
const readInline = (): boolean => {
  const el = element.value
  if (props.responsive === undefined || !el) return false
  return el.ownerDocument.defaultView?.getComputedStyle(el).position !== 'fixed'
}

// Bootstrap v6 Drawer is a native `<dialog>` on the same base as Dialog. It is modal unless it
// keeps the page scrollable without a backdrop (`drawer.ts`, `_getShowOptions`). With the
// 6.0.0-alpha.1 CSS a closed drawer still slides out (`.drawer` keeps its transition when not
// `[open]`), so it is closed at once instead of after the exit transition
const {
  visible,
  isActive,
  isInstant,
  isHiding,
  bouncing,
  closedby,
  contentShowing,
  show,
  hide,
  toggle,
} = useDialogBase(
  { modelValue, props, emit: emit as EmitFn, element, id: computedId },
  {
    modal: () => props.backdrop !== false || !props.scroll,
    lockScroll: () => !props.scroll,
    backdrop: () => props.backdrop,
    keyboard: () => props.keyboard,
    noTransition: () => props.noTransition,
    deferClose: false,
    // Drawer has no trigger events of its own: every trigger is read from the `hide` event
    triggerEvent: () => undefined,
    // An inline drawer can't open as a drawer (Bootstrap v6 alpha.2 `_canShow`)
    beforeShowCommit: () => {
      isInline.value = readInline()
      return !isInline.value
    },
  },
)

/** Bootstrap v6 hides an open drawer once it is no longer `position: fixed` (window `resize`) */
const syncInline = () => {
  isInline.value = readInline()
  if (isInline.value && visible.value) void hide('resize')
}
let resizeFrame: number | undefined
useEventListener('resize', () => {
  if (props.responsive === undefined || resizeFrame !== undefined) return
  resizeFrame = requestAnimationFrame(() => {
    resizeFrame = undefined
    syncInline()
  })
})
onMounted(syncInline)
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

/** The swipe that dismisses the drawer: towards the edge it slides out to */
const dismissDirection = (): UseSwipeDirection => {
  if (props.placement === 'top') return 'up'
  if (props.placement === 'bottom' || props.placement === 'fullscreen') return 'down'
  const el = element.value
  const rtl = el?.ownerDocument.defaultView?.getComputedStyle(el).direction === 'rtl'
  if (props.placement === 'end') return rtl ? 'left' : 'right'
  return rtl ? 'right' : 'left'
}
// On the header when there is one (Bootstrap v6 alpha.2), so swiping doesn't fight scrolling
// the body
useSwipe(() => header.value ?? element.value, {
  threshold: 40,
  onSwipeEnd: (_event, direction) => {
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

// `closedby` is not in Vue's `<dialog>` attribute types yet
const nativeAttrs = computed(() => ({ closedby: closedby.value }))

const close = () => {
  void hide('close')
}

const sharedSlots = computed<BDrawerSlotsData>(() => ({
  id: computedId.value,
  close,
  hide: (trigger) => hide(trigger),
  show: () => show(),
  toggle: () => toggle(),
  active: isActive.value,
  visible: visible.value,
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
