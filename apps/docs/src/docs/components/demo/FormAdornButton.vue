<template>
  <!-- #region template -->
  <label for="adorn-search" class="form-label">Search</label>
  <BFormAdorn tag="div">
    <BFormInput id="adorn-search" ref="input" v-model="search" />
    <button v-if="search" type="button" class="btn-icon" aria-label="Clear search" @click="clear">
      <XIcon aria-hidden="true" />
    </button>
  </BFormAdorn>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import XIcon from '~icons/bi/x-lg'

const search = ref('Bootstrap')
const input = useTemplateRef('input')

const clear = () => {
  search.value = ''
  input.value?.focus()
}
</script>
