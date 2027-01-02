<template>
  <BForm @submit.prevent @reset.prevent="form = initialForm()">
    <BFormField v-slot="{ props }" label="Name">
      <BFormInput v-model="form.name" v-bind="props" />
    </BFormField>
    <BFormField v-slot="{ props }" label="Volume">
      <BFormRange v-model="form.volume" v-bind="props" />
    </BFormField>
    <BFormField v-slot="{ props }" label="Code">
      <BFormOtp v-model="form.code" v-bind="props" />
    </BFormField>
    <BButton type="reset" class="mt-3">Reset</BButton>
  </BForm>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const initialForm = () => ({ name: '', volume: 50, code: '' })
const form = ref(initialForm())
</script>
