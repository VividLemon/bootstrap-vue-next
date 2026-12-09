import { useEventListener } from '@vueuse/core'
import {
  computed,
  type ComputedRef,
  type EmitFn,
  nextTick,
  onBeforeUnmount,
  type Ref,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { warn } from '../utils/console'
import { useCssTransition } from './useCssTransition'
import { useShowHide, type UseShowHideProps, type UseShowHideReturn } from './useShowHide'

/** Bootstrap v6 locks page scroll with this class on `<html>` (`:root.dialog-open`) */
const scrollLockClass = 'dialog-open'

/** Marks an open dialog that locks page scroll */
const scrollLockAttribute = 'data-bv-scroll-lock'

/**
 * Page scroll stays locked while any open dialog holds the lock, so stacked dialogs keep it
 * locked until the last one closes. The document itself is the record (the marker attribute on
 * each locking dialog): no module state, so nothing is shared between SSR requests or between
 * apps, and the `<html>` class it drives is page-wide anyway.
 */
const setScrollLock = (el: HTMLDialogElement, locked: boolean) => {
  if (locked) el.setAttribute(scrollLockAttribute, '')
  else el.removeAttribute(scrollLockAttribute)
  const doc = el.ownerDocument
  doc.documentElement.classList.toggle(
    scrollLockClass,
    doc.querySelector(`[${scrollLockAttribute}]`) !== null,
  )
}

const matchesModal = (el: HTMLDialogElement) => {
  try {
    return el.matches(':modal')
  } catch {
    // An engine without `:modal`
    return false
  }
}

export interface UseDialogBaseOptions {
  /** Open with `showModal()` (top layer, `::backdrop`, inert page) instead of `show()` */
  modal: () => boolean
  /** Lock page scroll while open */
  lockScroll: () => boolean
  /**
   * A click on the backdrop: `true` hides (trigger `'backdrop'`), `'static'` bounces, `false`
   * does nothing
   */
  backdrop: () => boolean | 'static'
  /** Escape hides (trigger `'esc'`). `false` bounces */
  keyboard: () => boolean
  noTransition: () => boolean
  /**
   * Keep the element open until the exit transition ended (v6 Dialog). `false` closes it at
   * once and lets the CSS animate the closed element (v6 Drawer)
   */
  deferClose: boolean
  /** See `UseShowHideOptions.triggerEvent` */
  triggerEvent: (trigger: string) => string | undefined
  /** See `UseShowHideOptions.beforeShowCommit` */
  beforeShowCommit?: () => boolean
  /** See `UseShowHideOptions.onTrigger` */
  onTrigger?: (trigger: Element) => boolean
}

export interface UseDialogBaseReturn extends Omit<UseShowHideReturn, 'hide'> {
  /**
   * Hides the dialog. `value` is kept as `returnValue` when this hide is the one carried out.
   * `noTriggerEmit` skips the trigger's own event (`ok` / `cancel`), as `useShowHide().hide`.
   * Resolves like `useShowHide().hide`.
   */
  hide: (trigger?: string, value?: unknown, noTriggerEmit?: boolean) => Promise<boolean | string>
  /** The `value` of the hide that closed the dialog last, reset when it is shown again */
  returnValue: Readonly<Ref<unknown>>
  /** The component's `-instant` class applies: `noTransition`, or an instant change */
  isInstant: ComputedRef<boolean>
  /** The component's `.hiding` class applies: from the start of a hide until `hidden` */
  isHiding: ComputedRef<boolean>
  /** The component's `-static` class applies: a refused close request is bouncing */
  bouncing: Readonly<Ref<boolean>>
  /**
   * Hides the dialog at once with trigger `'swap'` (no trigger event, `-instant` class), for the
   * v6 swap. Returns whether the hide was carried out: `false` when `hide` was prevented or the
   * dialog is not showing
   */
  hideForSwap: () => boolean
}

/**
 * The behavior Bootstrap v6 Dialog and Drawer share (`dialog-base.ts`), on a native `<dialog>`:
 *
 * - opens with `showModal()` / `show()` and closes with `close()` from the show/hide transition,
 *   so the top layer, the `::backdrop`, focus containment and the inert page are the browser's
 * - Escape (native `cancel`, or `keydown` for a non-modal dialog) and backdrop clicks, with the
 *   static bounce when they are disabled
 * - page scroll lock (`dialog-open` on `<html>`)
 * - a `<dialog>` the browser closed itself (native `close`) is synced as a hide that already
 *   happened; `<form method="dialog">` submits become `hide('submit', submitter.value)` so the
 *   exit transition plays
 *
 * The component binds `isHiding`, `isInstant` and `bouncing` to its v6 classes and never binds
 * the `open` attribute.
 *
 * @internal
 */
export const useDialogBase = (
  {
    modelValue,
    element,
    props,
    emit,
    id,
  }: {
    modelValue: Ref<boolean | number>
    props: UseShowHideProps & Record<string, unknown>
    emit: EmitFn
    element: Readonly<Ref<HTMLDialogElement | null>>
    id: Readonly<Ref<string>>
  },
  options: UseDialogBaseOptions,
): UseDialogBaseReturn => {
  const { run } = useCssTransition(element)
  const { run: runBounce } = useCssTransition(element)

  /** Whether the element is open through `showModal()`. Props may change while it is open */
  let openedAsModal = false

  /**
   * The native `closedby` while open, as v6 alpha.2 `dialog-base.ts`: `closerequest` lets close
   * requests (Escape, Android back) reach a modal dialog that `keyboard` allows, so an author's
   * `closedby="any"` can't light-dismiss it past the exit transition; `none` blocks them where
   * Escape must not close it, also the second Escape that `cancel` can't prevent
   */
  const closedByFor = (modal: boolean) => (modal && options.keyboard() ? 'closerequest' : 'none')
  /**
   * The author's own `closedby` while ours is applied (`null`: there was none), restored on close.
   * `undefined` while ours isn't applied
   */
  let authorClosedBy: string | null | undefined
  const applyClosedBy = (el: HTMLDialogElement, modal: boolean) => {
    if (authorClosedBy === undefined) authorClosedBy = el.getAttribute('closedby')
    el.setAttribute('closedby', closedByFor(modal))
  }
  const restoreClosedBy = (el: HTMLDialogElement) => {
    if (authorClosedBy === undefined) return
    if (authorClosedBy === null) el.removeAttribute('closedby')
    else el.setAttribute('closedby', authorClosedBy)
    authorClosedBy = undefined
  }
  watch(options.keyboard, () => {
    const el = element.value
    if (el?.open && authorClosedBy !== undefined)
      el.setAttribute('closedby', closedByFor(openedAsModal))
  })

  /** Undoes what opening applied, once the element is closed */
  const releaseOpenState = (el: HTMLDialogElement) => {
    openedAsModal = false
    setScrollLock(el, false)
    restoreClosedBy(el)
  }

  const closeElement = () => {
    const el = element.value
    if (!el) return
    if (el.open) el.close()
    releaseOpenState(el)
  }

  /** Applies what an open element needs: `closedby` and the scroll lock */
  const adoptOpenElement = (el: HTMLDialogElement, modal: boolean) => {
    openedAsModal = modal
    if (authorClosedBy === undefined) applyClosedBy(el, modal)
    if (options.lockScroll()) setScrollLock(el, true)
  }

  const openElement = () => {
    const el = element.value
    if (!el || el.open) return
    const modal = options.modal()
    // Set before opening, as v6: the close requests of the new top-layer element follow it
    applyClosedBy(el, modal)
    // Alpha.2 hides a closed `.dialog` with `display: none` and animates the entry from
    // `@starting-style`, so the opened dialog already computes visible when the browser picks the
    // element to focus (alpha.1 needed an inline `visibility: visible` here)
    try {
      if (modal) {
        el.showModal()
      } else {
        el.show()
      }
    } catch (error) {
      // `showModal()` throws on an element that is not in the document
      restoreClosedBy(el)
      warn('useDialogBase', 'The dialog could not be opened.', error)
      return
    }
    adoptOpenElement(el, modal)
  }

  /** Invalidates the callback of an older change that is still waiting */
  let generation = 0
  const transition = async (visible: boolean): Promise<boolean> => {
    const current = ++generation
    if (visible) {
      // Lazy content must be in the DOM first: the browser picks the element to focus on open
      await nextTick()
      if (current !== generation) return false
      openElement()
      return run()
    }
    const deferred = options.deferClose && !isInstant.value
    if (!deferred) closeElement()
    const finished = await run()
    if (finished && current === generation) closeElement()
    return finished
  }

  const showHide = useShowHide(
    { modelValue, props, emit, element, id },
    {
      transition,
      triggerEvent: options.triggerEvent,
      beforeShowCommit: options.beforeShowCommit,
      onTrigger: options.onTrigger,
    },
  )
  const { state, visible, isActive, instant, syncHidden, buildTriggerableEvent } = showHide

  const isInstant = computed(() => options.noTransition() || instant.value)
  const isHiding = computed(() => !visible.value && isActive.value)

  const returnValue = shallowRef<unknown>()
  watch(state, (next, previous) => {
    if (next === 'showing' && previous === 'hidden') returnValue.value = undefined
  })

  const isShowingState = () => state.value === 'showing' || state.value === 'shown'
  // A trigger listener can call `hide()` again while an outer `hide()` is still running (an `ok`
  // listener calling `hide('saved', payload)`): the value belongs to the request that carried the
  // hide out, so an outer request that returns afterwards must not overwrite it
  let requestCount = 0
  let committedRequest = 0
  const hide = (
    trigger?: string,
    value?: unknown,
    noTriggerEmit = false,
  ): Promise<boolean | string> => {
    const wasShowing = isShowingState()
    const request = ++requestCount
    const promise = showHide.hide(trigger, noTriggerEmit === true)
    // Carried out (not refused, not already hiding, and not by a nested request)
    if (wasShowing && !isShowingState() && committedRequest < request) {
      committedRequest = request
      returnValue.value = value
    }
    return promise
  }

  const hideForSwap = (): boolean => {
    if (!isShowingState()) return false
    void showHide.hide('swap', true, true)
    return !isShowingState()
  }

  const bouncing = ref(false)
  /** A close request that is disabled: `hide-prevented` and the static bounce */
  const bounce = (trigger: string) => {
    const event = buildTriggerableEvent('hide-prevented', { cancelable: true, trigger })
    emit('hide-prevented', event)
    if (event.defaultPrevented || bouncing.value) return
    bouncing.value = true
    void runBounce().then(() => {
      bouncing.value = false
    })
  }

  const requestEscape = () => {
    if (options.keyboard()) {
      void hide('esc')
    } else if (openedAsModal) {
      // v6 alpha.2 `dialog-base.ts`: a non-modal dialog only prevents the close, no bounce
      bounce('esc')
    }
  }

  /** Set while an Escape `keydown` was handled, so the `cancel` it may cause is not handled too */
  let escapeHandled = false
  useEventListener(element, 'keydown', (event: KeyboardEvent) => {
    const el = element.value
    if (event.key !== 'Escape' || event.defaultPrevented || !el?.open) return
    // A key press in a `<dialog>` inside this one is that dialog's (v6 alpha.2)
    if (event.target instanceof Element && event.target.closest('dialog') !== el) return
    // Also keeps the browser from closing the dialog itself. A second Escape without user
    // activation in between cannot be cancelled through the `cancel` event alone. This runs while
    // the element is still open in its exit transition too, so the key press never reaches a
    // parent dialog that is still shown
    event.preventDefault()
    if (!isShowingState()) return
    escapeHandled = true
    setTimeout(() => {
      escapeHandled = false
    }, 0)
    requestEscape()
  })

  // Close requests that are not a key press on the dialog (Android back, assistive technology)
  useEventListener(element, 'cancel', (event: Event) => {
    if (event.target !== element.value) return
    event.preventDefault()
    if (escapeHandled || !isShowingState()) return
    requestEscape()
  })

  // The browser targets a click on the `::backdrop` at the dialog itself, and so a click on the
  // dialog's own border: only a point outside its box is the backdrop (v6 alpha.2)
  const isOnBackdrop = (event: MouseEvent) => {
    const el = element.value
    if (!el || event.target !== el) return false
    const { left, right, top, bottom } = el.getBoundingClientRect()
    const { clientX: x, clientY: y } = event
    return x < left || x >= right || y < top || y >= bottom
  }
  // Only a primary-button click that starts and ends on the backdrop counts, not a drag out of
  // the dialog, a cancelled touch or a click without a pointer (`el.click()`, `detail` 0)
  let pointerDownOnBackdrop = false
  useEventListener(element, 'pointerdown', (event: PointerEvent) => {
    pointerDownOnBackdrop = event.button === 0 && isOnBackdrop(event)
  })
  useEventListener(element, 'pointercancel', () => {
    pointerDownOnBackdrop = false
  })
  useEventListener(element, 'click', (event: MouseEvent) => {
    const startedOnBackdrop = pointerDownOnBackdrop
    pointerDownOnBackdrop = false
    if (!startedOnBackdrop || !event.detail || !isOnBackdrop(event)) return
    if (!openedAsModal || !isShowingState()) return
    const backdrop = options.backdrop()
    if (backdrop === false) return
    if (backdrop === 'static') {
      bounce('backdrop')
    } else {
      void hide('backdrop')
    }
  })

  // `<form method="dialog">` would close the dialog without the exit transition
  useEventListener(element, 'submit', (event: SubmitEvent) => {
    const form = event.target as HTMLFormElement | null
    const { submitter } = event
    const method = submitter?.getAttribute('formmethod') ?? form?.getAttribute('method')
    if (method?.toLowerCase() !== 'dialog' || event.defaultPrevented) return
    event.preventDefault()
    void hide('submit', (submitter as HTMLButtonElement | null)?.value || undefined)
  })

  // The browser closed the dialog itself. The `close` event of our own `close()` arrives here
  // too, after the state already left `showing` / `shown`, or after the dialog was reopened: a
  // stale `close` must not release a reopened dialog
  useEventListener(element, 'close', (event: Event) => {
    const el = element.value
    if (!el || event.target !== el || el.open) return
    releaseOpenState(el)
    if (!isShowingState()) return
    returnValue.value = el.returnValue || undefined
    void syncHidden('native')
  })

  // The page opened the `<dialog>` itself (`showModal()`, an invoker `command="show-modal"`):
  // take it over as a show, so its state, Escape and backdrop work (v6 alpha.2 `toggle` handler).
  // Our own opening and closing also fire `toggle`, while the state is not `hidden` or the
  // element is closed again
  useEventListener(element, 'toggle', (event: Event) => {
    const el = element.value
    if (!el || event.target !== el || !el.open || state.value !== 'hidden') return
    adoptOpenElement(el, matchesModal(el))
    void showHide.show().then(() => {
      // A prevented show closes it again
      if (state.value === 'hidden' && el.open) closeElement()
    })
  })

  onBeforeUnmount(() => {
    generation++
    closeElement()
  })

  return {
    ...showHide,
    hide,
    returnValue,
    isInstant,
    isHiding,
    bouncing,
    hideForSwap,
  }
}
