<template>
  <!-- #region template -->
  <div class="accordion mb-2">
    <BAccordionItem open title="An item without BAccordion" @toggle="state = $event.newState">
      Without a <code>BAccordion</code> an item is a plain <code>&lt;details&gt;</code>. The
      <code>open</code> attribute opens it at first; the browser opens and closes it from there. The
      <code>.accordion</code> wrapper provides the styling tokens.
    </BAccordionItem>
  </div>
  <p>Last <code>toggle</code>: <code>{{ state }}</code></p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const state = ref('')
</script>
