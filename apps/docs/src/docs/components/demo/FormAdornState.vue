<template>
  <!-- #region template -->
  <BFormField
    v-slot="{props}"
    label="Email"
    invalid-feedback="Enter a valid email address."
    :state="false"
  >
    <BFormAdorn>
      <template #start>
        <EnvelopeIcon />
      </template>
      <BFormInput
        v-bind="props"
        type="email"
        model-value="not-an-email"
        :state="false"
      />
    </BFormAdorn>
  </BFormField>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import EnvelopeIcon from '~icons/bi/envelope'
</script>
