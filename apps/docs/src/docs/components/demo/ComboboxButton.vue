<template>
  <div class="vstack gap-3">
    <BFormField v-slot="{ props }" label="Option">
      <BCombobox
        v-bind="props"
        v-model="option"
        button
        :options="['Option one', 'Option two', 'Option three']"
        placeholder="Select an item…"
      />
    </BFormField>
    <BFormField v-slot="{ props }" label="Country">
      <BCombobox
        v-bind="props"
        v-model="country"
        button
        search
        search-normalize
        :options="countries"
        placeholder="Select a country…"
      />
    </BFormField>
    <BFormField v-slot="{ props }" label="Skills">
      <BCombobox
        v-bind="props"
        v-model="skills"
        button
        multiple
        :options="['HTML', 'CSS', 'JavaScript', 'Python', 'Ruby']"
        placeholder="Select skills…"
      />
    </BFormField>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const countries = [
  { value: 'us', text: 'United States' },
  { value: 'uk', text: 'United Kingdom' },
  { value: 'ca', text: 'Canada' },
  { value: 'fr', text: 'France' },
  { value: 'de', text: 'Germany' },
  { value: 'mx', text: 'México' },
  { value: 'jp', text: 'Japan' },
]
const option = ref<string | null>(null)
const country = ref<string | null>(null)
const skills = ref<string[]>([])
</script>
