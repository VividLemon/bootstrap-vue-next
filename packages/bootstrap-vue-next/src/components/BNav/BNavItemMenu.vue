<template>
  <li class="nav-item" :class="{ show: modelValue }">
    <BMenu
      ref="menu"
      v-bind="menuProps"
      v-model="modelValue"
      @show="emit('show', $event)"
      @shown="emit('shown', $event)"
      @hide="emit('hide', $event)"
      @hidden="emit('hidden', $event)"
      @hide-prevented="emit('hide-prevented', $event)"
      @show-prevented="emit('show-prevented', $event)"
      @toggle-prevented="emit('toggle-prevented', $event)"
      @toggle="emit('toggle', $event)"
    >
      <template #activator="{ props: toggleProps }">
        <button
          type="button"
          v-bind="mergeProps(props.toggleAttrs ?? {}, toggleProps)"
          class="nav-link"
          :disabled="props.disabled"
        >
          <slot name="button-content">{{ props.text }}</slot>
        </button>
      </template>
      <template #default="scope">
        <slot v-bind="scope" />
      </template>
    </BMenu>
  </li>
</template>

<script setup lang="ts">
import { computed, mergeProps, useTemplateRef } from 'vue'
import BMenu from '../BMenu/BMenu.vue'
import { useDefaults } from '../../composables/useDefaults'
import { omit } from '../../utils/object'
import type { BMenuEmits, BNavItemMenuProps, BNavItemMenuSlots } from '../../types'

// v6 nav menu markup: `li.nav-item` (the menu wrapper, `.show` while open, which
// `.nav-tabs .nav-item.show .nav-link` styles) > `button.nav-link` + `.menu`, on top of `BMenu`.
// Fallthrough attrs go to the `li` (the root); `toggleAttrs` and `menuAttrs` target the parts
const _props = withDefaults(defineProps<Omit<BNavItemMenuProps, 'modelValue'>>(), {
  autoClose: true,
  boundary: 'clippingAncestors',
  boundaryPadding: undefined,
  disabled: false,
  display: 'dynamic',
  floatingMiddleware: undefined,
  id: undefined,
  initialAnimation: false,
  lazy: false,
  menuAttrs: undefined,
  noTransition: false,
  noFlip: false,
  noShift: false,
  noSize: false,
  offset: 2,
  placement: 'bottom-start',
  reference: undefined,
  responsivePlacement: undefined,
  scrollable: false,
  show: false,
  strategy: 'absolute',
  submenuDelay: () => ({ show: 0, hide: 100 }),
  submenuTriggers: () => ['click', 'hover'],
  teleportTo: undefined,
  text: undefined,
  toggleAttrs: undefined,
  translucent: false,
  unmountLazy: false,
  visible: false,
})
const props = useDefaults(_props, 'BNavItemMenu')
const emit = defineEmits<BMenuEmits>()
defineSlots<BNavItemMenuSlots>()

const modelValue = defineModel<Exclude<BNavItemMenuProps['modelValue'], undefined>>({
  default: false,
})

const menuProps = computed(() => omit(props, ['toggleAttrs']))

const menu = useTemplateRef('menu')

defineExpose({
  hide: (trigger?: string) => menu.value?.hide(trigger),
  show: () => menu.value?.show(),
  toggle: () => menu.value?.toggle(),
  /** Recomputes the menu's position */
  update: () => menu.value?.update(),
})
</script>
