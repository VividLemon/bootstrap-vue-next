<template>
  <!-- #region template -->
  <BFormField
    v-slot="{props}"
    label="Email"
    description="We'll never share your email."
    invalid-feedback="Enter a valid email address."
    valid-feedback="Looks good!"
    :state="state"
  >
    <!-- The field shows the feedback; the control shows its own state -->
    <BFormInput
      v-bind="props"
      v-model="email"
      type="email"
      :state="state"
    />
  </BFormField>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import {computed, ref} from 'vue'

const email = ref('')
const state = computed(() => (email.value === '' ? null : /^\S+@\S+\.\S+$/.test(email.value)))
</script>
