<template>
  <BFormSelect v-model="selected" :options="options">
    <template #option="{ option, index }">
      {{ index + 1 }}. {{ option.text }} ({{ option.price }} €)
    </template>
  </BFormSelect>

  <div class="mt-3">Selected: <strong>{{ selected }}</strong></div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const selected = ref('espresso')

const options = [
  { value: 'espresso', text: 'Espresso', price: 2 },
  { value: 'latte', text: 'Latte', price: 4 },
  { value: 'mocha', text: 'Mocha', price: 5 },
]
</script>
