<template>
  <div class="vstack gap-3">
    <div class="hstack gap-3">
      <!-- .stop: the menu closes on clicks outside it, and this click would count as one -->
      <BButton @click.stop="open = !open">{{ open ? 'Close' : 'Open' }} the menu</BButton>
      <span>Open: {{ open }}</span>
    </div>
    <BFormField v-slot="{ props }" label="Country">
      <BCombobox
        v-bind="props"
        v-model="country"
        v-model:open="open"
        button
        :options="['Canada', 'France', 'Japan']"
        placeholder="Select a country…"
      >
        <template #caret="{ props: caretProps }">
          <span v-bind="caretProps">▾</span>
        </template>
      </BCombobox>
    </BFormField>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const country = ref<string | null>(null)
const open = ref(false)
</script>
