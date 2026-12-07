<template>
  <!-- #region template -->
  <div class="d-flex flex-column gap-2">
    <BFormRadio
      v-for="plan in plans"
      :key="plan.value"
      v-model="selected"
      name="plan-card"
      :value="plan.value"
      :color="{ theme: 'success' }"
      :description="plan.description"
      card
    >
      {{ plan.text }}
    </BFormRadio>
  </div>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const plans = [
  { value: 'free', text: 'Free', description: 'For personal projects.' },
  { value: 'team', text: 'Team', description: 'Shared workspaces and roles.' },
]
const selected = ref('free')
</script>
