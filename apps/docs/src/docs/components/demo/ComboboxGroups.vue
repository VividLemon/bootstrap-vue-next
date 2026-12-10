<template>
  <BFormField v-slot="{ props }" label="Language">
    <BCombobox v-bind="props" v-model="language" :options="options" placeholder="Pick one" />
  </BFormField>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const options = [
  { label: 'Frontend', options: ['HTML', 'CSS', 'JavaScript'] },
  { label: 'Backend', options: ['Python', 'Ruby', 'Go'] },
]
const language = ref<string | null>(null)
</script>
