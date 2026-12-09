<template>
  <button
    class="btn-icon navbar-toggler"
    type="button"
    :disabled="props.disabled"
    :aria-label="props.label"
    :aria-controls="computedTarget"
    :aria-expanded="computedTarget ? (expanded ? 'true' : 'false') : undefined"
    @click="onClick"
  >
    <slot :expanded="expanded">
      <span class="navbar-toggler-icon" aria-hidden="true" />
    </slot>
  </button>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { useDefaults } from '../../composables/useDefaults'
import { navbarInjectionKey, showHideRegistryKey } from '../../utils/keys'
import { getActiveShowHide, getShowHideValue } from '../../utils/registryAccess'
import type { BNavbarToggleEmits, BNavbarToggleProps, BNavbarToggleSlots } from '../../types'

const _props = withDefaults(defineProps<BNavbarToggleProps>(), {
  label: 'Toggle navigation',
  disabled: false,
  target: undefined,
})
const props = useDefaults(_props, 'BNavbarToggle')
const emit = defineEmits<BNavbarToggleEmits>()
defineSlots<BNavbarToggleSlots>()

const showHideData = inject(showHideRegistryKey, null)
const navbar = inject(navbarInjectionKey, null)

/** Without `target`, the drawer inside the parent `BNavbar` */
const computedTarget = computed(() => props.target || navbar?.drawerId?.value || undefined)

// Read from the registry in the template, so `aria-expanded` is in the SSR output ("false" until
// the target registers)
const expanded = computed(() =>
  computedTarget.value && showHideData
    ? getShowHideValue(showHideData.values, computedTarget.value)
    : false,
)

const onClick = (e: Readonly<MouseEvent>): void => {
  if (props.disabled) return
  emit('click', e)
  if (!computedTarget.value || !showHideData) return
  getActiveShowHide(showHideData.values, computedTarget.value)?.toggle()
}
</script>
