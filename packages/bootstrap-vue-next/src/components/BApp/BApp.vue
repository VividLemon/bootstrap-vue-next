<template>
  <BOrchestrator v-if="!noOrchestrator" :append-toast="appendToast" :teleport-to="teleportTo" />
  <slot />
</template>

<script setup lang="ts">
import type { BAppProps, BAppSlots } from '../../types'
import BOrchestrator from './BOrchestrator.vue'
import { useProvideDefaults } from '../../composables/useProvideDefaults'
import { useRegistry } from '../../composables/useRegistry'
import { useOrchestratorRegistry } from '../../composables/orchestratorShared'
import { computed } from 'vue'

const props = withDefaults(defineProps<BAppProps>(), {
  appendToast: false,
  teleportTo: undefined,
  defaults: undefined,
  mergeDefaults: false,
  noOrchestrator: false,
})
defineSlots<BAppSlots>()

useProvideDefaults(
  computed(() => props.defaults),
  props.mergeDefaults,
)
useRegistry()
if (!props.noOrchestrator) {
  useOrchestratorRegistry()
}
</script>
