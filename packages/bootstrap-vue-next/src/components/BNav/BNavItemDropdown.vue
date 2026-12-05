<template>
  <li class="nav-item" :class="{ show: !!modelValue }">
    <BMenu
      ref="menu"
      v-bind="props"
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
          class="nav-link"
          v-bind="mergeProps($attrs, toggleProps)"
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
import { mergeProps, useTemplateRef } from 'vue'
import BMenu from '../BMenu/BMenu.vue'
import { useDefaults } from '../../composables/useDefaults'
import type { BMenuEmits, BMenuProps, BNavItemDropdownSlots } from '../../types'

// Interim: renders the v6 nav menu markup (`li.nav-item` > `button.nav-link` + `.menu`) on top of
// BMenu until `BNavItemMenu` replaces this component (G2 step 3)
// Fallthrough attrs go to the toggle, not the `li`
defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(defineProps<Omit<BMenuProps, 'modelValue'>>(), {
  autoClose: true,
  boundary: 'clippingAncestors',
  boundaryPadding: undefined,
  color: undefined,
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
  offset: 2,
  placement: 'bottom-start',
  reference: undefined,
  responsivePlacement: undefined,
  scrollable: false,
  show: false,
  size: undefined,
  strategy: 'absolute',
  submenuDelay: () => ({ show: 0, hide: 100 }),
  submenuTriggers: () => ['click', 'hover'],
  teleportTo: undefined,
  text: undefined,
  translucent: false,
  unmountLazy: false,
  variant: 'solid',
  visible: false,
})
const props = useDefaults(_props, 'BNavItemDropdown')
const emit = defineEmits<BMenuEmits>()
defineSlots<BNavItemDropdownSlots>()

const modelValue = defineModel<Exclude<BMenuProps['modelValue'], undefined>>({ default: false })

const menu = useTemplateRef('menu')

defineExpose({
  hide: (trigger?: string) => menu.value?.hide(trigger),
  show: () => menu.value?.show(),
  toggle: () => menu.value?.toggle(),
  update: () => menu.value?.update(),
})
</script>
