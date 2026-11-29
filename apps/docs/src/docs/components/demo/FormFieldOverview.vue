<template>
  <BFormField
    v-slot="{props}"
    label="Enter your name"
    description="Let us know your name."
    valid-feedback="Thank you!"
    :invalid-feedback="invalidFeedback"
    :state="state"
  >
    <BFormInput
      v-bind="props"
      v-model="name"
      :state="state"
      trim
    />
  </BFormField>
  <div class="mt-2">
    Name: <strong>{{ name }}</strong>
  </div>
</template>

<script setup lang="ts">
import {computed, ref} from 'vue'

const name = ref('')

const state = computed(() => name.value.length >= 4)
const invalidFeedback = computed(() =>
  name.value.length > 0 ? 'Enter at least 4 characters.' : 'Please enter something.'
)
</script>
