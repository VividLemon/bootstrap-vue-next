<template>
  <component :is="props.tag" :id="props.id" :class="computedClasses">
    <slot>
      {{ props.text }}
    </slot>
  </component>
</template>

<script setup lang="ts">
import { resolvePartColor, useThemeClasses } from '../../composables/useThemeClasses'
import { computed, inject } from 'vue'
import { inputGroupKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import type { BFormTextProps, BFormTextSlots } from '../../types'

const _props = withDefaults(defineProps<BFormTextProps>(), {
  id: undefined,
  inline: false,
  tag: 'small',
  text: undefined,
  color: undefined,
})
const props = useDefaults(_props, 'BFormText')
const computedColor = computed(() => resolvePartColor(props.color, { fg: '2' }))
defineSlots<BFormTextSlots>()

const { classes: colorClasses } = useThemeClasses(computed(() => ({ fg: computedColor.value.fg })))
// Inside a BInputGroup, v6 `.input-group-ignore` keeps this out of the joined border radii
const inInputGroup = inject(inputGroupKey, false)

const computedClasses = computed(() => [
  colorClasses.value,
  {
    'form-text': !props.inline,
    'input-group-ignore': inInputGroup,
  },
])
</script>
