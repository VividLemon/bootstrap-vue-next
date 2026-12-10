<template>
  <BFormOtp
    v-model="value"
    type="alphanumeric"
    :paste-transformer="toCode"
    aria-label="Recovery code"
  />
  <p class="mt-2">Value: {{ value }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref('')

// Codes are often read aloud or copied from email: uppercase them and fix letters that look like digits
const toCode = (text: string) => text.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1')
</script>
