<template>
  <div>
    <label for="input-with-list-id">Input with datalist</label>
    <BFormInput id="input-with-list-id" :list="listId" />
    <BFormDatalist :id="listId" :options="datalistOptions" />
  </div>
</template>

<script setup lang="ts">
import { useId } from 'vue'

const listId = useId()
const datalistOptions = ['Apple', 'Banana', 'Grape', 'Kiwi', 'Orange']
</script>
