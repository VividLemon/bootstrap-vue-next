<template>
  <!-- #region template -->
  <BFormCheckbox
    v-model="disabled"
    switch
    class="mb-3"
    >Disable the group</BFormCheckbox
  >
  <BFormGroup
    label="Account"
    :disabled="disabled"
  >
    <BFormField
      v-slot="{props}"
      label="Username"
    >
      <BFormInput v-bind="props" />
    </BFormField>
    <BFormField
      v-slot="{props}"
      label="Plan"
    >
      <BFormSelect
        v-bind="props"
        :options="['Free', 'Pro']"
        model-value="Free"
      />
    </BFormField>
    <BFormCheckbox>Subscribe to the newsletter</BFormCheckbox>
  </BFormGroup>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import {ref} from 'vue'

const disabled = ref(true)
</script>
