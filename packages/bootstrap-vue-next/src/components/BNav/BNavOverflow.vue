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
import { unrefElement } from '@vueuse/core'
import { useDefaults } from '../../composables/useDefaults'
import { useNavOverflow } from '../../composables/useNavOverflow'
import { warn } from '../../utils/console'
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
// The bound nav's element. A `tag` that is a component gives its instance
const boundNav = shallowRef<{ readonly element: Readonly<Ref<HTMLElement | null>> } | null>(null)
const nav = computed(() => unrefElement(boundNav.value?.element) ?? null)
const moreItem = shallowRef<HTMLElement | null>(null)
const open = shallowRef(false)

const entries = shallowRef<readonly Readonly<Ref<NavOverflowEntry>>[]>([])
const findEntry = (id: string) => entries.value.find((entry) => entry.value.id === id)?.value

/** The element of each copy in the More menu, by item id */
const copies = new Map<string, Element>()

/** The element focused before a measurement, as the overflow sees it */
const focusedPlace = (): { inMore: boolean; copyOf?: string; inItem?: string } | undefined => {
  const active = getSafeDocument()?.activeElement
  if (!active || active === getSafeDocument()?.body) return undefined
  if (moreItem.value?.contains(active)) {
    const copyOf = [...copies].find(([, copy]) => copy.contains(active))?.[0]
    return { inMore: true, copyOf }
  }
  const item = entries.value.find((entry) => entry.value.element.value?.contains(active))
  return item ? { inMore: false, inItem: item.value.id } : undefined
}

const { overflowed, initialized, update } = useNavOverflow(wrapper, {
  items: computed(() =>
    entries.value.map(({ value: { id, element } }) => ({ id, element: element.value })),
  ),
  nav,
  moreItem,
  threshold: () => props.threshold,
  collapseBelow: () => props.collapseBelow,
  onMeasure: (ids, visibleCount) => {
    // Runs before Vue renders the new layout, so focus is still where it was. As in v6, every
    // measurement closes the More menu (`_restoreItems`) and reports what overflows, if anything
    const focus = focusedPlace()
    open.value = false
    if (ids.length) emit('overflow', { overflowCount: ids.length, visibleCount })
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
          entries.value
            .flatMap(({ value: { element, focus: focusItem } }) =>
              element.value?.isConnected ? [{ element: element.value, focusItem }] : [],
            )
            .sort((a, b) =>
              a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING
                ? -1
                : 1,
            )
            .at(-1)
            ?.focusItem()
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

const context: NavOverflowContext = {
  bindNav: (element) => {
    if (boundNav.value) {
      warn('BNavOverflow', 'Only the first nav inside it overflows. Wrap each nav in its own.')
      return false
    }
    boundNav.value = { element }
    return true
  },
  unbindNav: (element) => {
    if (boundNav.value?.element === element) boundNav.value = null
  },
  register: (entry) => {
    entries.value = [...entries.value, entry]
  },
  unregister: (entry) => {
    entries.value = entries.value.filter((e) => e !== entry)
  },
  isOverflowed: (id) => overflowed.value.includes(id),
  overflowed: overflowedEntries,
  open,
  setOpen: (value) => {
    open.value = value
  },
  setMoreItem: (element) => {
    moreItem.value = element
  },
  setCopy: (id, element) => {
    if (element) copies.set(id, element)
    else copies.delete(id)
  },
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
