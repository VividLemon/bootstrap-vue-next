<template>
  <!-- #region template -->
  <BFormGroup
    label="Shipping method"
    description="Choose your preferred shipping speed."
  >
    <BFormRadio
      v-model="method"
      name="shipping"
      value="standard"
      >Standard</BFormRadio
    >
    <BFormRadio
      v-model="method"
      name="shipping"
      value="express"
      >Express</BFormRadio
    >
  </BFormGroup>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import {ref} from 'vue'

const method = ref('standard')
</script>
