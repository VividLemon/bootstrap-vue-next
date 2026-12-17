<template>
  <BForm @submit.prevent="onSubmit">
    <BFormField v-slot="{ props }" label="Countries">
      <BCombobox
        v-bind="props"
        v-model="countries"
        multiple
        name="countries"
        :options="[
          { value: 'us', text: 'United States' },
          { value: 'ca', text: 'Canada' },
          { value: 'mx', text: 'Mexico' },
        ]"
        placeholder="Add a country"
      />
    </BFormField>
    <BButton type="submit" class="mt-2">Submit</BButton>
  </BForm>
  <p class="mt-2">Submitted: {{ submitted }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const countries = ref<string[]>(['us', 'ca'])
const submitted = ref('')

const onSubmit = (event: Event) => {
  const data = new FormData(event.target as HTMLFormElement)
  submitted.value = JSON.stringify(data.getAll('countries'))
}
</script>
