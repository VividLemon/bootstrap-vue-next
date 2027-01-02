<template>
  <!-- #region template -->
  <BFormField label="Fruit" description="Pick one, or enter your own.">
    <template #default="{ props: field }">
      <BFormDatalist :options="fruits">
        <template #input="{ props: datalist }">
          <BFormInput v-model="fruit" v-bind="{ ...field, ...datalist }" />
        </template>
      </BFormDatalist>
    </template>
  </BFormField>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const fruits = ['Apple', 'Banana', 'Grape', 'Kiwi', 'Orange']
const fruit = ref('')
</script>
