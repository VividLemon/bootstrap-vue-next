<template>
  <!-- #region template -->
  <p><a href="#collapse-hash-details">#collapse-hash-details</a></p>
  <BButton v-bind="collapseToggle">Toggle details</BButton>
  <BCollapse id="collapse-hash-details" v-model="visible" hash>
    <BCard class="mt-3">Opened by the URL fragment, or by the button.</BCard>
  </BCollapse>
  <p class="mt-2">Visible: {{ visible }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useComponentToggle } from 'bootstrap-vue-next/composables/useComponentToggle'

const visible = ref(false)
const { props: collapseToggle } = useComponentToggle('collapse-hash-details')
</script>
