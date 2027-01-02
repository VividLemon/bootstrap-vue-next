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
      <template #default>
        <template v-for="entry in entries" :key="entry.id">
          <BMenuItem
            v-if="entry.kind === 'item'"
            v-bind="entry.linkProps"
            :ref="(el) => setCopy(entry.id, el)"
            @click="entry.onClick"
          >
            <component :is="entry.content" v-if="entry.content" />
          </BMenuItem>
          <BSubmenu
            v-else
            :id="submenuId(entry)"
            :ref="(el) => setSubmenu(entry.id, el)"
            :text="entry.text"
            :disabled="entry.disabled"
          >
            <template v-if="entry.buttonContent" #button-content>
              <component :is="entry.buttonContent" />
            </template>
            <template #default="{ visible }">
              <component
                :is="entry.content"
                v-if="entry.content"
                v-bind="submenuScope(entry, visible)"
              />
            </template>
          </BSubmenu>
        </template>
      </template>
    </BMenu>
  </li>
</template>

<script setup lang="ts">
import { type ComponentPublicInstance, computed, mergeProps, type Ref, useTemplateRef } from 'vue'
import BMenu from '../BMenu/BMenu.vue'
import BMenuItem from '../BMenu/BMenuItem.vue'
import BSubmenu from '../BMenu/BSubmenu.vue'
import type { NavOverflowEntry } from '../../utils/keys'
import type { BNavOverflowProps, BNavOverflowSlots, ShowHideSlotsData } from '../../types'

// Internal: the More item that `BNavOverflow` teleports to the end of its nav. v6 markup:
// `li.nav-item.nav-overflow-item > button.nav-link.nav-overflow-toggle + .nav-overflow-menu.menu`.
// The menu holds a `BMenuItem` copy of each overflowed `BNavItem` and a `BSubmenu` per overflowed
// `BNavItemMenu`, re-rendering the item's slots (v6 clones the link and moves the `.menu`)
const props = defineProps<
  Omit<BNavOverflowProps, 'collapseBelow' | 'threshold'> & {
    /** The overflowed items, in nav order. Refs, so an item's update re-renders only this component */
    items: readonly Readonly<Ref<NavOverflowEntry>>[]
  }
>()
const slots = defineSlots<Omit<BNavOverflowSlots, 'default'>>()
const open = defineModel<boolean>('open', { required: true })

const element = useTemplateRef<HTMLElement>('item')
const entries = computed(() => props.items.map((entry) => entry.value))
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

/** The element of each copy, by item id */
const copies = new Map<string, Element>()
const setCopy = (id: string, copy: Element | ComponentPublicInstance | null) => {
  const el = copy instanceof Element ? copy : copy?.$el
  if (el instanceof Element) copies.set(id, el)
  else copies.delete(id)
}

const submenus = new Map<string, InstanceType<typeof BSubmenu>>()
const setSubmenu = (id: string, submenu: Element | ComponentPublicInstance | null) => {
  setCopy(id, submenu)
  if (submenu) submenus.set(id, submenu as InstanceType<typeof BSubmenu>)
  else submenus.delete(id)
}

type MenuEntry = Extract<NavOverflowEntry, { kind: 'menu' }>
const submenuId = (entry: MenuEntry) => `${entry.id}-submenu`

/**
 * What the item's default slot gets while it is a submenu: the `BNavItemMenu` scope, about the
 * submenu. A submenu has no show/hide events, so nothing can refuse a change except `disabled`
 */
const submenuScope = (entry: MenuEntry, visible: boolean): ShowHideSlotsData => {
  const show = async () => {
    if (entry.disabled) return 'show-prevented'
    submenus.get(entry.id)?.show()
    return true
  }
  const hide = async (trigger?: string) => {
    submenus.get(entry.id)?.hide()
    // Ignore event objects from `@click="hide"`
    return typeof trigger === 'string' ? trigger : ''
  }
  const toggle = async () => {
    if (entry.disabled) return false
    return visible ? hide() : show()
  }
  return { id: submenuId(entry), visible, active: visible, show, hide, toggle }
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
