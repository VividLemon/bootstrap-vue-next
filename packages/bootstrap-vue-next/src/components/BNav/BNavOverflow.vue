<template>
  <div ref="wrapper" class="nav-overflow" :class="{ 'nav-overflow-initialized': initialized }">
    <slot />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  provide,
  reactive,
  type Ref,
  shallowRef,
  toRef,
  useTemplateRef,
  watch,
} from 'vue'
import { useDefaults } from '../../composables/useDefaults'
import { useNavOverflow } from '../../composables/useNavOverflow'
import { getSafeDocument } from '../../utils/dom'
import {
  type NavOverflowContext,
  type NavOverflowEntry,
  navOverflowInjectionKey,
} from '../../utils/keys'
import type { BNavOverflowEmits, BNavOverflowProps, BNavOverflowSlots } from '../../types'

// Bootstrap v6 Nav overflow (the Priority+ pattern), reimplemented on Vue-owned DOM: v6 clones the
// overflowed links into its More menu and moves their menus, Vue re-renders them instead. The
// wrapped `BNav` / `BNavbarNav` binds to this component and renders the More item at its end
// (`li.nav-item.nav-overflow-item`); its items register here and hide themselves with
// `data-bs-nav-overflow="true"` while their copy is in the More menu
const _props = withDefaults(defineProps<BNavOverflowProps>(), {
  collapseBelow: 0,
  iconPlacement: 'start',
  menuAttrs: undefined,
  menuPlacement: 'bottom-end',
  menuStrategy: 'absolute',
  moreText: 'More',
  threshold: 0,
  toggleAttrs: undefined,
})
const props = useDefaults(_props, 'BNavOverflow')
const emit = defineEmits<BNavOverflowEmits>()
const slots = defineSlots<BNavOverflowSlots>()

const wrapper = useTemplateRef<HTMLElement>('wrapper')
// The bound nav's element ref (read when measuring)
let navElement: Readonly<Ref<HTMLElement | null>> | null = null
const moreItem = shallowRef<HTMLElement | null>(null)
const open = shallowRef(false)

const entries = shallowRef<readonly Readonly<Ref<NavOverflowEntry>>[]>([])
const findEntry = (id: string) => entries.value.find((entry) => entry.value.id === id)?.value

/** The element focused before a measurement, as the overflow sees it */
const focusedPlace = (): { inMore: boolean; copyOf?: string; inItem?: string } | undefined => {
  const active = getSafeDocument()?.activeElement
  if (!active || active === getSafeDocument()?.body) return undefined
  if (moreItem.value?.contains(active)) {
    // A copy in the More menu: `.nav-overflow-menu > [data-nav-overflow-id]` (a `BMenuItem`), or
    // `.nav-overflow-menu > .submenu` holding a trigger with it (a `BSubmenu`)
    const host = active.closest('.nav-overflow-menu > *')
    const copy = host?.matches('[data-nav-overflow-id]')
      ? host
      : host?.querySelector(':scope > [data-nav-overflow-id]')
    return { inMore: true, copyOf: copy?.getAttribute('data-nav-overflow-id') ?? undefined }
  }
  const item = entries.value.find((entry) => entry.value.element.value?.contains(active))
  return item ? { inMore: false, inItem: item.value.id } : undefined
}

const { overflowed, initialized, update } = useNavOverflow(wrapper, {
  items: () =>
    entries.value.map((entry) => ({ id: entry.value.id, element: entry.value.element.value })),
  nav: () => {
    // A `tag` that is a component gives its instance
    const nav = navElement?.value as HTMLElement | { $el?: unknown } | null | undefined
    const el = nav instanceof HTMLElement ? nav : nav?.$el
    return el instanceof HTMLElement ? el : null
  },
  moreItem: () => moreItem.value,
  threshold: () => props.threshold,
  collapseBelow: () => props.collapseBelow,
  onChange: (ids, visibleCount) => {
    // Runs before Vue renders the new layout, so focus is still where it was. As v6
    // `_restoreItems`, a new layout closes the More menu
    const focus = focusedPlace()
    open.value = false
    emit('overflow', { overflowCount: ids.length, visibleCount })
    if (!focus) return
    // Keep focus in the nav: an item that moved into the More menu hands it to the toggle, and a
    // copy whose item came back hands it to that item
    void nextTick(() => {
      const toggle = () =>
        moreItem.value?.querySelector<HTMLElement>(':scope > .nav-overflow-toggle')?.focus()
      if (focus.inItem !== undefined && ids.includes(focus.inItem)) {
        toggle()
      } else if (focus.inMore) {
        if (focus.copyOf !== undefined && !ids.includes(focus.copyOf)) {
          findEntry(focus.copyOf)?.focus()
        } else if (ids.length) {
          toggle()
        } else {
          // Nothing overflows any more and the toggle is gone: the last item takes focus
          const last = entries.value
            .map((entry) => entry.value)
            .filter((entry) => entry.element.value?.isConnected)
            .sort((a, b) =>
              a.element.value!.compareDocumentPosition(b.element.value!) &
              Node.DOCUMENT_POSITION_FOLLOWING
                ? -1
                : 1,
            )
            .at(-1)
          last?.focus()
        }
      }
    })
  },
})

// Items added, removed or made `keep`, and option changes, measure again once the DOM is patched
watch(
  () => [
    entries.value.map((entry) => `${entry.value.id}:${entry.value.keep}`).join(),
    props.threshold,
    props.collapseBelow,
    props.moreText,
    props.iconPlacement,
  ],
  () => {
    if (initialized.value) update()
  },
  { flush: 'post' },
)

const overflowedEntries = computed(() =>
  overflowed.value.map((id) => findEntry(id)).filter((entry) => entry !== undefined),
)

let boundNav = false
const context: NavOverflowContext = {
  bindNav: (element) => {
    if (boundNav) return false
    boundNav = true
    navElement = element
    return true
  },
  register: (entry) => {
    entries.value = [...entries.value, entry]
    return () => {
      entries.value = entries.value.filter((e) => e !== entry)
    }
  },
  isOverflowed: (id) => overflowed.value.includes(id),
  overflowed: overflowedEntries,
  open,
  moreItem,
  props: reactive({
    iconPlacement: toRef(() => props.iconPlacement),
    menuAttrs: toRef(() => props.menuAttrs),
    menuPlacement: toRef(() => props.menuPlacement),
    menuStrategy: toRef(() => props.menuStrategy),
    moreText: toRef(() => props.moreText),
    toggleAttrs: toRef(() => props.toggleAttrs),
  }) as NavOverflowContext['props'],
  slots,
}
provide(navOverflowInjectionKey, context)

defineExpose({
  /** Measures again (after an item's content changed width, for example) */
  update,
})
</script>
