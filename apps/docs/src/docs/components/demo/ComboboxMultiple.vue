<template>
  <BFormField v-slot="{ props }" label="Interests">
    <BCombobox
      v-bind="props"
      v-model="interests"
      multiple
      :options="options"
      placeholder="Add an interest"
      :menu-attrs="{ 'aria-label': 'Interests' }"
    />
  </BFormField>
  <p class="mt-2">Value: {{ interests }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const options = [
  { value: 'design', text: 'Design' },
  { value: 'art,music', text: 'Art and music' },
  { value: 'engineering', text: 'Engineering' },
  { value: 'writing', text: 'Writing' },
]
const interests = ref<string[]>(['design'])
</script>
