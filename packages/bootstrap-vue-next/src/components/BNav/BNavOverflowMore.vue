<template>
  <li
    ref="item"
    class="nav-item nav-overflow-item"
    :class="{ 'd-none': !overflowCount, show: overflow.open.value }"
  >
    <BMenu
      v-model="overflow.open.value"
      :placement="overflow.props.menuPlacement"
      :strategy="overflow.props.menuStrategy"
      :menu-attrs="computedMenuAttrs"
    >
      <template #activator="{ props: toggleProps }">
        <button
          type="button"
          v-bind="mergeProps(computedToggleAttrs, toggleProps)"
          class="nav-link nav-overflow-toggle"
        >
          <component :is="buttonContent" v-if="overflow.slots['button-content']" />
          <template v-else>
            <span v-if="iconAfter" class="nav-overflow-text">{{ overflow.props.moreText }}</span>
            <span class="nav-overflow-icon">
              <component :is="moreIcon" v-if="overflow.slots['more-icon']" />
              <svg
                v-else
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
            </span>
            <span v-if="overflow.props.moreText && !iconAfter" class="nav-overflow-text">{{
              overflow.props.moreText
            }}</span>
          </template>
        </button>
      </template>
      <template #default="scope">
        <template v-for="entry in overflow.overflowed.value" :key="entry.id">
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
            :ref="(el) => setCopy(entry.id, el)"
            :text="entry.text"
            :disabled="entry.disabled"
          >
            <template v-if="entry.buttonContent" #button-content>
              <component :is="entry.buttonContent" />
            </template>
            <component :is="entry.content" v-if="entry.content" v-bind="scope" />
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
  inject,
  mergeProps,
  useTemplateRef,
  watch,
} from 'vue'
import BMenu from '../BMenu/BMenu.vue'
import BMenuItem from '../BMenu/BMenuItem.vue'
import BSubmenu from '../BMenu/BSubmenu.vue'
import { navOverflowItemsInjectionKey } from '../../utils/keys'

// Internal: the More item that the nav bound to `BNavOverflow` renders at its end. v6 markup:
// `li.nav-item.nav-overflow-item > button.nav-link.nav-overflow-toggle + .nav-overflow-menu.menu`.
// The menu holds a `BMenuItem` copy of each overflowed `BNavItem` and a `BSubmenu` per overflowed
// `BNavItemMenu`, re-rendering the item's slots (v6 clones the link and moves the `.menu`)
const overflow = inject(navOverflowItemsInjectionKey, null)!

const item = useTemplateRef<HTMLElement>('item')
watch(
  item,
  (el) => {
    overflow.moreItem.value = el
  },
  // `sync`: set before `BNavOverflow`'s `onMounted` measures, which takes this item's width off
  { immediate: true, flush: 'sync' },
)

const setCopy = (id: string, copy: Element | ComponentPublicInstance | null) => {
  const el = copy instanceof Element ? copy : copy?.$el
  overflow.setCopy(id, el instanceof Element ? el : null)
}

const overflowCount = computed(() => overflow.overflowed.value.length)
const iconAfter = computed(
  () => !!overflow.props.moreText && overflow.props.iconPlacement === 'end',
)

// An icon-only toggle still needs a name: v6 falls back to `aria-label="More"`.
// `toggleAttrs` can name it otherwise
const computedToggleAttrs = computed(() =>
  mergeProps(
    !overflow.props.moreText && !overflow.slots['button-content'] ? { 'aria-label': 'More' } : {},
    overflow.props.toggleAttrs ?? {},
  ),
)
const computedMenuAttrs = computed(() =>
  mergeProps(overflow.props.menuAttrs ?? {}, { class: 'nav-overflow-menu' }),
)

const buttonContent: FunctionalComponent = () =>
  overflow.slots['button-content']?.({ overflowCount: overflowCount.value })
const moreIcon: FunctionalComponent = () => overflow.slots['more-icon']?.({})
</script>
