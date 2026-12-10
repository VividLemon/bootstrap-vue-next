<template>
  <!-- #region template -->
  <BForm @submit.prevent>
    <BFormField
      v-slot="{ props }"
      label="Verification code"
      description="Enter the 6-digit code we sent to your phone."
    >
      <BFormOtp v-bind="props" v-model="value" name="code" pattern="[0-9]{6}" required />
    </BFormField>
  </BForm>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref('')
</script>
