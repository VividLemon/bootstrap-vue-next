<template>
  <button
    class="btn-icon navbar-toggler"
    type="button"
    :disabled="props.disabled"
    :aria-label="props.label"
    :aria-controls="props.target || undefined"
    :aria-expanded="props.target ? (expanded ? 'true' : 'false') : undefined"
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
import { showHideRegistryKey } from '../../utils/keys'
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

// Read from the registry in the template, so `aria-expanded` is in the SSR output ("false" until
// the target registers)
const expanded = computed(() =>
  props.target && showHideData ? getShowHideValue(showHideData.values, props.target) : false,
)

const onClick = (e: Readonly<MouseEvent>): void => {
  if (props.disabled) return
  emit('click', e)
  if (!props.target || !showHideData) return
  getActiveShowHide(showHideData.values, props.target)?.toggle()
}
</script>
