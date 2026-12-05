<template>
  <component :is="props.tag" class="avatar-stack" :class="computedClasses" role="group">
    <slot />
  </component>
</template>

<script setup lang="ts">
import { computed, provide } from 'vue'
import { avatarGroupInjectionKey } from '../../utils/keys'
import { useDefaults } from '../../composables/useDefaults'
import { useToNumber } from '@vueuse/core'
import type { BAvatarGroupProps, BAvatarGroupSlots } from '../../types'

const _props = withDefaults(defineProps<BAvatarGroupProps>(), {
  overlap: 0.3,
  size: undefined,
  tag: 'div',
})
const props = useDefaults(_props, 'BAvatarGroup')
defineSlots<BAvatarGroupSlots>()

const overlapNumber = useToNumber(() => props.overlap)

const computedClasses = computed(() => ({
  [`avatar-stack-${props.size}`]: !!props.size,
}))

provide(avatarGroupInjectionKey, {
  overlap: overlapNumber,
})
</script>
