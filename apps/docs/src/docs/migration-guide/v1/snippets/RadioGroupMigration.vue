<!-- eslint-disable vue/no-v-html -->
<template>
  <div>
    <BFormGroup class="form-group" label="Color" label-for="color-group" label-class="mb-1">
      <BFormRadioGroup
        id="color-group"
        v-model="model"
        name="color-group"
        button-variant="outline-secondary"
        :options="options"
        buttons
      >
        <template #option="{ text }"> <span v-html="text" /> </template>
      </BFormRadioGroup>
    </BFormGroup>
    <b>model = </b>{{ model }}
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'

const myColors = ['Black', 'Red', 'Green', 'Blue', 'Purple']

const model = ref(myColors[0])
const options = myColors.map((e) => ({
  value: e,
  text: `<span style="color:${e.toLowerCase()}">${e}</span>`,
}))
</script>
