<template>
  <BFormField v-slot="{ props }" label="Fruit" description="Results load as you type">
    <BCombobox
      v-bind="props"
      v-model="fruit"
      v-model:query="query"
      :options="results"
      :filter="false"
      placeholder="Search fruit"
    />
  </BFormField>
  <p class="mt-2">Value: {{ fruit }}</p>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const fruits = ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry', 'Grape', 'Mango', 'Peach']
const fruit = ref<string | null>(null)
const query = ref('')
const results = ref<string[]>(fruits)

// Stands in for a request to a server
const search = (text: string) =>
  new Promise<string[]>((resolve) =>
    setTimeout(
      () => resolve(fruits.filter((f) => f.toLowerCase().startsWith(text.toLowerCase()))),
      200,
    ),
  )

watch(query, async (text) => {
  results.value = await search(text)
})
</script>
