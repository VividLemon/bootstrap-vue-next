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

// Stands in for `fetch(url, { signal })`: a request that rejects when it is aborted
const search = (text: string, signal: AbortSignal) =>
  new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(
      () => resolve(fruits.filter((f) => f.toLowerCase().startsWith(text.toLowerCase()))),
      // A random delay, so responses can come back out of order
      100 + Math.random() * 300,
    )
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })

watch(query, async (text, _old, onCleanup) => {
  // A newer query aborts the request in flight, so a slow, stale response never overwrites a
  // newer one
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  try {
    results.value = await search(text, controller.signal)
  } catch (error) {
    if (!controller.signal.aborted) throw error
  }
})
</script>
