<template>
  <div>
    <label for="input-with-list">Input with datalist</label>
    <BFormDatalist :options="datalistOptions">
      <template #input="{ props }">
        <BFormInput id="input-with-list" v-bind="props" />
      </template>
    </BFormDatalist>
  </div>
</template>

<script setup lang="ts">
const datalistOptions = ['Apple', 'Banana', 'Grape', 'Kiwi', 'Orange']
</script>
