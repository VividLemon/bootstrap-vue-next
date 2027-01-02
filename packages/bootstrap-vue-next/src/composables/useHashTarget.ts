import {
  getCurrentInstance,
  type MaybeRefOrGetter,
  nextTick,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  toValue,
  watch,
} from 'vue'
import type { Router } from 'vue-router'
import { getSafeDocument, getSafeWindow } from '../utils/dom'

export interface UseHashTargetOptions {
  /** Listen to the URL fragment only while this is `true` */
  enabled: MaybeRefOrGetter<boolean>
  /** Whether this component opens the element with this id */
  matches: (id: string) => boolean
  /**
   * A visible element to scroll to before opening, usually the trigger. A closed collapse or an
   * inactive tab pane is `display: none`, so it can only be scrolled to once it is open
   */
  getAnchor?: (id: string) => HTMLElement | null | undefined
  /** Opens the target. Resolves `true` once it is open, `false` when the open was refused */
  open: (id: string) => Promise<boolean>
  /** Whether `write` may put this id in the URL, and take it out again (`hash="write"`) */
  writes: (id: string) => boolean
}

/** Decodes a URL fragment id, keeping a malformed escape as it is */
const decodeFragment = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * Splits a URL before the fragment that names an element. With a hash-based router the first fragment
 * is the route (`#/page`), and the element's fragment comes after it (`#/page#id`)
 */
const splitFragment = (url: string): [base: string, id: string] => {
  const first = url.indexOf('#')
  const at = url[first + 1] === '/' ? url.indexOf('#', first + 1) : first
  return first === -1 || at === -1 ? [url, ''] : [url.slice(0, at), url.slice(at + 1)]
}

/** The id the URL fragment names, or `undefined` */
const getHashId = (): string | undefined =>
  decodeFragment(splitFragment(getSafeWindow()?.location.hash ?? '')[1]) || undefined

/**
 * Replaces the fragment of the current history entry: no new entry, no scroll and no `hashchange`.
 * vue-router keeps its own copy of the location, so with a router it goes through the router's
 * history. That runs no navigation (guards, `scrollBehavior`)
 */
const replaceHashId = (id: string | undefined, router: Router | undefined) => {
  const win = getSafeWindow()
  if (!win) return
  const withId = (url: string) =>
    splitFragment(url)[0] + (id === undefined ? '' : `#${encodeURIComponent(id)}`)
  const history = router?.options?.history
  if (history) {
    history.replace(withId(history.location))
    return
  }
  try {
    // The whole URL: a bare `#id` resolves against `<base href>`
    win.history.replaceState(win.history.state, '', withId(win.location.href))
  } catch {
    // Refused by the browser (Safari limits how often it may be called): the URL stays as it is
  }
}

/**
 * Bootstrap v6 `data-bs-hash`: opens the component's target when the URL fragment names it, after
 * mount and on every `hashchange`. It never closes anything when the fragment moves away.
 *
 * The URL is only written by the returned `write`, for the ids `writes` accepts (`hash="write"`).
 * Writing fires no `hashchange`, so it never comes back to this or another component as a read.
 *
 * Like Bootstrap, it scrolls the anchor (trigger) into view first, opens the target, then scrolls
 * the target into view once it is open, if the fragment still names it.
 *
 * SSR safe: nothing reads the URL before mount, so the server render and the first client render
 * match. The listeners are removed on unmount.
 */
export const useHashTarget = (options: UseHashTargetOptions) => {
  let generation = 0
  let listening = false
  let hasRead = false
  let isDeactivated = false
  const router = getCurrentInstance()?.appContext.config.globalProperties.$router as
    | Router
    | undefined

  const onHash = async () => {
    const current = ++generation
    hasRead = true
    const id = getHashId()
    if (id === undefined || !options.matches(id)) return

    options.getAnchor?.(id)?.scrollIntoView?.()

    const opened = await options.open(id)
    if (!opened || current !== generation || getHashId() !== id) return
    const target = getSafeDocument()?.getElementById(id)
    if (target?.isConnected) target.scrollIntoView?.()
  }

  const onLoad = () => {
    void onHash()
  }

  const start = () => {
    const win = getSafeWindow()
    if (!win || listening) return
    listening = true
    win.addEventListener('hashchange', onLoad)
    // Re-check on `load`, so the scroll lands after images and fonts settled the layout
    if (getSafeDocument()?.readyState !== 'complete') {
      win.addEventListener('load', onLoad, { once: true })
    }
    // After the children registered and the initial selection settled
    void nextTick(onHash)
  }

  const stop = () => {
    const win = getSafeWindow()
    generation++
    if (!win || !listening) return
    listening = false
    hasRead = false
    win.removeEventListener('hashchange', onLoad)
    win.removeEventListener('load', onLoad)
  }

  let mounted = false
  onMounted(() => {
    mounted = true
    if (toValue(options.enabled)) start()
  })
  watch(
    () => toValue(options.enabled),
    (enabled) => {
      if (!mounted) return
      if (enabled) start()
      else stop()
    },
  )

  onBeforeUnmount(() => {
    mounted = false
    stop()
  })

  // In `<KeepAlive>` the URL belongs to the page shown instead
  onActivated(() => {
    isDeactivated = false
  })
  onDeactivated(() => {
    isDeactivated = true
  })

  /**
   * Makes the URL fragment name `id`, the element that just opened. Without an id, or with one that
   * `writes` does not accept, it removes the fragment if that names one of this component's own
   * elements, and leaves any other fragment alone.
   *
   * Does nothing until the fragment was read once, so the initial state never replaces a deep link.
   */
  const write = (id: string | undefined) => {
    if (!hasRead || isDeactivated) return
    const next = id !== undefined && options.writes(id) ? id : undefined
    const current = getHashId()
    if (next === current) return
    if (next === undefined && (current === undefined || !options.writes(current))) return
    // The fragment is no longer where the page load navigated to, so `load` must not scroll to it
    getSafeWindow()?.removeEventListener('load', onLoad)
    replaceHashId(next, router)
  }

  return { write }
}
