<template>
  <slot />
</template>

<script setup lang="ts">
import { onMounted, provide } from 'vue'
import { orchestratorItemKey } from '../../utils/keys'
import type { OrchestratorItemLink } from '../../types/ComponentOrchestratorTypes'
import { warn } from '../../utils/console'

/**
 * Wraps one item `BOrchestrator` renders. It provides the item's link, through which the first
 * show/hide component inside connects its state machine to the item's controller.
 *
 * @internal
 */
const props = defineProps<{
  link: OrchestratorItemLink
}>()

defineSlots<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default?: (props: Record<string, never>) => any
}>()

provide(orchestratorItemKey, props.link)

onMounted(() => {
  // Children mount first, so a show/hide component has connected by now
  if (!props.link.connected()) {
    warn(
      'BOrchestrator',
      'An orchestrated item rendered no show/hide component (such as BDialog, BToast or BPopover), so its controller cannot show or hide it.',
    )
  }
})
</script>
