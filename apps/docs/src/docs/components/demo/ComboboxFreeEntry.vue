<template>
  <BFormField v-slot="{ props }" label="Tags" description="Press Enter or type a comma">
    <BCombobox
      v-bind="props"
      v-model="tags"
      multiple
      allow-custom
      separator=","
      :max-items="5"
      :options="['vue', 'bootstrap', 'typescript']"
      placeholder="Type a tag and press Enter"
    />
  </BFormField>
  <p class="mt-2">Value: {{ tags }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// With `allow-custom`, the model may also hold typed strings
const tags = ref<string[]>(['vue'])
</script>
