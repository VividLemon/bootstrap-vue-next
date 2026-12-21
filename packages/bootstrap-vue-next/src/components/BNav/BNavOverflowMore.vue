<template>
  <li
    ref="item"
    class="nav-item nav-overflow-item"
    :class="{ 'd-none': !overflowCount, show: open }"
  >
    <BMenu
      v-model="open"
      :placement="props.menuPlacement"
      :strategy="props.menuStrategy"
      :menu-attrs="computedMenuAttrs"
    >
      <template #activator="{ props: toggleProps }">
        <button
          type="button"
          v-bind="mergeProps(computedToggleAttrs, toggleProps)"
          class="nav-link nav-overflow-toggle"
        >
          <slot name="button-content" v-bind="{ overflowCount }">
            <span v-if="iconAfter" class="nav-overflow-text">{{ props.moreText }}</span>
            <span class="nav-overflow-icon">
              <slot name="more-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3"
                  />
                </svg>
              </slot>
            </span>
            <span v-if="props.moreText && !iconAfter" class="nav-overflow-text">{{
              props.moreText
            }}</span>
          </slot>
        </button>
      </template>
      <template #default="scope">
        <template v-for="entry in entries" :key="entry.id">
          <BMenuItem
            v-if="entry.kind === 'item'"
            v-bind="entry.linkProps"
            :ref="(el) => setCopy(entry.id, el)"
            @click="entry.onClick"
          >
            <SlotContent :render="entry.slots.default" />
          </BMenuItem>
          <BSubmenu
            v-else
            :ref="(el) => setCopy(entry.id, el)"
            :text="entry.text"
            :disabled="entry.disabled"
          >
            <template v-if="entry.slots['button-content']" #button-content>
              <SlotContent :render="entry.slots['button-content']" />
            </template>
            <SlotContent :render="entry.slots.default" :scope="scope" />
          </BSubmenu>
        </template>
      </template>
    </BMenu>
  </li>
</template>

<script setup lang="ts">
import {
  type ComponentPublicInstance,
  computed,
  type FunctionalComponent,
  mergeProps,
  useTemplateRef,
} from 'vue'
import BMenu from '../BMenu/BMenu.vue'
import BMenuItem from '../BMenu/BMenuItem.vue'
import BSubmenu from '../BMenu/BSubmenu.vue'
import type { NavOverflowEntry } from '../../utils/keys'
import type { BNavOverflowProps, BNavOverflowSlots } from '../../types'

// Internal: the More item that `BNavOverflow` teleports to the end of its nav. v6 markup:
// `li.nav-item.nav-overflow-item > button.nav-link.nav-overflow-toggle + .nav-overflow-menu.menu`.
// The menu holds a `BMenuItem` copy of each overflowed `BNavItem` and a `BSubmenu` per overflowed
// `BNavItemMenu`, re-rendering the item's slots (v6 clones the link and moves the `.menu`)
const props = defineProps<
  Omit<BNavOverflowProps, 'collapseBelow' | 'threshold'> & {
    /**
     * The overflowed items, in nav order. A function, so only this component re-renders when an
     * item updates: `BNavOverflow` re-rendering would update the items again, and loop
     */
    items: () => readonly NavOverflowEntry[]
  }
>()
const slots = defineSlots<Omit<BNavOverflowSlots, 'default'>>()
const open = defineModel<boolean>('open', { required: true })

const element = useTemplateRef<HTMLElement>('item')
const entries = computed(() => props.items())
const overflowCount = computed(() => entries.value.length)
const iconAfter = computed(() => !!props.moreText && props.iconPlacement === 'end')

// An icon-only toggle still needs a name: v6 falls back to `aria-label="More"`.
// `toggleAttrs` can name it otherwise
const computedToggleAttrs = computed(() =>
  mergeProps(
    !props.moreText && !slots['button-content'] ? { 'aria-label': 'More' } : {},
    props.toggleAttrs ?? {},
  ),
)
const computedMenuAttrs = computed(() =>
  mergeProps(props.menuAttrs ?? {}, { class: 'nav-overflow-menu' }),
)

// Renders an item's slot in its copy. The component stays the same when the slot function changes,
// so the content is patched, not remounted
const SlotContent: FunctionalComponent<{
  render?: (scope: never) => unknown
  scope?: object
}> = ({ render, scope }) => render?.((scope ?? {}) as never) as ReturnType<FunctionalComponent>
SlotContent.props = ['render', 'scope']

/** The element of each copy, by item id */
const copies = new Map<string, Element>()
const setCopy = (id: string, copy: Element | ComponentPublicInstance | null) => {
  const el = copy instanceof Element ? copy : copy?.$el
  if (el instanceof Element) copies.set(id, el)
  else copies.delete(id)
}

defineExpose({
  /** The `li` */
  element,
  /** The id of the item whose copy contains `node` */
  findCopy: (node: Element) => [...copies].find(([, copy]) => copy.contains(node))?.[0],
  focusToggle: () =>
    element.value?.querySelector<HTMLElement>(':scope > .nav-overflow-toggle')?.focus(),
})
</script>
