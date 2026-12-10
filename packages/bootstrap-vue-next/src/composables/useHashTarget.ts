import { type MaybeRefOrGetter, nextTick, onBeforeUnmount, onMounted, toValue, watch } from 'vue'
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
}

/** Decodes a URL fragment id, keeping a malformed escape as it is */
const decodeFragment = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** The id the URL fragment names, or `undefined` */
const getHashId = (): string | undefined => {
  const hash = getSafeWindow()?.location.hash
  if (!hash || hash === '#') return undefined
  return decodeFragment(hash.slice(1)) || undefined
}

/**
 * Bootstrap v6 `data-bs-hash`: opens the component's target when the URL fragment names it, after
 * mount and on every `hashchange`. One way only: it never writes the URL and never closes anything
 * when the fragment moves away.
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

  const onHash = async () => {
    const current = ++generation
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
}
