<template>
  <BFormField v-slot="{ props }" label="Language">
    <BCombobox
      v-bind="props"
      v-model="language"
      :options="languages"
      placeholder="Choose a language"
      :menu-attrs="{ 'aria-label': 'Languages' }"
    />
  </BFormField>
  <p class="mt-2">Value: {{ language }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const languages = [
  { value: 'en', text: 'English' },
  { value: 'fr', text: 'French' },
  { value: 'de', text: 'German' },
  { value: 'ja', text: 'Japanese' },
  { value: 'es', text: 'Spanish' },
]
const language = ref<string | null>('fr')
</script>
