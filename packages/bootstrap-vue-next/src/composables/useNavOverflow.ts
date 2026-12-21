import {
  type MaybeRef,
  type MaybeRefOrGetter,
  onBeforeUnmount,
  onMounted,
  type Ref,
  shallowRef,
  type ShallowRef,
  toValue,
  watch,
} from 'vue'
import { getSafeWindow } from '../utils/dom'
import { breakpointWidths } from '../utils/responsive'
import type { Breakpoint } from '../types/BreakpointProps'

/** Hides an overflowed item; Bootstrap v6's CSS: `.nav-overflow [data-bs-nav-overflow="true"]` */
export const NAV_OVERFLOW_ATTRIBUTE = 'data-bs-nav-overflow'
const CLASS_NAME_HIDDEN = 'd-none'
const CLASS_NAME_KEEP = 'nav-overflow-keep'

/** An item to measure: its `li.nav-item` */
export interface NavOverflowMeasured {
  readonly id: string
  readonly element: HTMLElement | null
}

export interface UseNavOverflowOptions {
  /** The registered items (any order: they are measured in DOM order) */
  items: MaybeRef<readonly NavOverflowMeasured[]>
  /** The `.nav` whose direct `li.nav-item`s overflow */
  nav: () => HTMLElement | null
  /** The More `li.nav-overflow-item` */
  moreItem: () => HTMLElement | null
  threshold: MaybeRefOrGetter<number>
  collapseBelow: MaybeRefOrGetter<number | Breakpoint>
  /** Called after every measurement, before Vue renders its result */
  onMeasure?: (ids: readonly string[], visibleCount: number) => void
}

export interface UseNavOverflowReturn {
  /** The overflowed item ids, in nav order */
  overflowed: Readonly<ShallowRef<readonly string[]>>
  /** The first measurement ran (`.nav-overflow-initialized`) */
  initialized: Readonly<Ref<boolean>>
  /** Measures again */
  update: () => void
}

const resolveCollapseBelow = (value: number | Breakpoint): number =>
  typeof value === 'number' ? value : (breakpointWidths[value] ?? 0)

const sameIds = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, i) => id === b[i])

/**
 * Bootstrap v6 `NavOverflow._calculateOverflow` (the Priority+ pattern) on Vue-owned DOM: measures
 * the wrapper and the nav's items, and returns which items overflow. Vue renders the result: the
 * overflowed items' `data-bs-nav-overflow` and the More menu.
 *
 * Each measurement shows every item (and the More item) by removing the attribute / `d-none` on
 * the DOM, measures, and puts them back before returning: a net-zero change inside one callback,
 * so nothing paints and the `ResizeObserver` is not notified again. The observer watches the
 * wrapper, never the nav, whose width the result changes. Without `ResizeObserver` a window
 * `resize` listener stands in. Nothing runs on the server, and nothing is measured until the nav and
 * the More item are mounted
 *
 * @internal
 */
export const useNavOverflow = (
  wrapper: Readonly<Ref<HTMLElement | null>>,
  options: UseNavOverflowOptions,
): UseNavOverflowReturn => {
  const overflowed = shallowRef<readonly string[]>([])
  const initialized = shallowRef(false)

  const measure = (): { ids: string[]; count: number } | undefined => {
    const element = wrapper.value
    const nav = options.nav()
    const moreItem = options.moreItem()
    const win = getSafeWindow()
    if (!element || !nav || !moreItem || !win) return undefined

    // Only the nav's own items, in DOM order (registration order can differ after `v-if` / `v-for`)
    const items = toValue(options.items)
      .filter(
        (item): item is { id: string; element: HTMLElement } => item.element?.parentElement === nav,
      )
      .sort((a, b) =>
        a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      )

    // Measure with everything shown, so widths never depend on the last pass
    const saved = items.map((item) => item.element.getAttribute(NAV_OVERFLOW_ATTRIBUTE))
    items.forEach((item) => item.element.removeAttribute(NAV_OVERFLOW_ATTRIBUTE))
    const moreHidden = moreItem.classList.contains(CLASS_NAME_HIDDEN)
    moreItem.classList.remove(CLASS_NAME_HIDDEN)

    try {
      const isKeep = (el: HTMLElement) => el.classList.contains(CLASS_NAME_KEEP)
      const candidates = items.filter((item) => !isKeep(item.element))

      const { paddingInlineStart, paddingInlineEnd } = win.getComputedStyle(element)
      const available =
        element.clientWidth -
        ((Number.parseFloat(paddingInlineStart) || 0) + (Number.parseFloat(paddingInlineEnd) || 0))

      const pick = (list: readonly { id: string }[]) => ({
        ids: list.map((item) => item.id),
        count: items.length,
      })

      // Below `collapseBelow`, everything but the keep items goes into the menu
      const collapseBelow = resolveCollapseBelow(toValue(options.collapseBelow))
      if (collapseBelow > 0 && available < collapseBelow) return pick(candidates)

      const gap = Number.parseFloat(win.getComputedStyle(nav).columnGap) || 0
      // Each width counts the gap after its item; the last visible item has none, so the space
      // gets that one gap back
      const widthOf = (list: readonly { element: HTMLElement }[]) =>
        list.reduce((sum, item) => sum + item.element.offsetWidth + gap, 0)
      const keepWidth = widthOf(items.filter((item) => isKeep(item.element)))
      const space = available - keepWidth + gap

      // Everything fits: the More item stays hidden and takes no space (1px of rounding slack)
      if (widthOf(candidates) <= space + 1) return pick([])

      // Some items move, so the More item shows and its width comes off too
      const limit = space - (moreItem.offsetWidth + gap)
      let used = 0
      let overflowing = candidates.filter((item) => {
        used += item.element.offsetWidth + gap
        return used > limit + 1
      })

      // `threshold`: keep at least that many items visible
      const threshold = toValue(options.threshold)
      if (items.length - overflowing.length < threshold && items.length > threshold) {
        overflowing = items.slice(threshold).filter((item) => !isKeep(item.element))
      }
      return pick(overflowing)
    } finally {
      items.forEach((item, i) => {
        const value = saved[i]
        if (value !== null && value !== undefined) {
          item.element.setAttribute(NAV_OVERFLOW_ATTRIBUTE, value)
        }
      })
      if (moreHidden) moreItem.classList.add(CLASS_NAME_HIDDEN)
    }
  }

  const update = () => {
    const result = measure()
    if (!result) return
    if (!sameIds(result.ids, overflowed.value)) overflowed.value = result.ids
    options.onMeasure?.(result.ids, result.count - result.ids.length)
    initialized.value = true
  }

  // The nav and the More item can mount after the wrapper, and the nav can be replaced
  watch([options.nav, options.moreItem], () => update(), { flush: 'post' })

  let observer: ResizeObserver | undefined
  let removeResize: (() => void) | undefined
  onMounted(() => {
    const win = getSafeWindow()
    const element = wrapper.value
    if (win && element) {
      if (typeof win.ResizeObserver === 'function') {
        observer = new win.ResizeObserver(() => update())
        observer.observe(element)
      } else {
        win.addEventListener('resize', update)
        removeResize = () => win.removeEventListener('resize', update)
      }
    }
    update()
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = undefined
    removeResize?.()
    removeResize = undefined
  })

  return { overflowed, initialized, update }
}
