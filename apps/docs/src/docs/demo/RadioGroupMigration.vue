<!-- eslint-disable vue/no-v-html -->
<template>
  <div>
    <BFormGroup label="Color">
      <BFormRadioGroup
        id="color-group"
        v-model="model"
        name="color-group"
        button-variant="outline"
        :button-color="{ theme: 'secondary' }"
        :options="myColors"
        buttons
      >
        <template #option="{ value }"> <div v-html="html[value]" /> </template>
      </BFormRadioGroup>
    </BFormGroup>
    <b>model = </b>{{ model }}
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'

// as const for security reasons: used to build the v-html below
const myColors = ['Black', 'Red', 'Green', 'Blue', 'Purple'] as const

const model = ref<(typeof myColors)[number]>(myColors[0])
const html = Object.fromEntries(
  myColors.map((e) => [e, `<span style="color:${e.toLowerCase()}">${e}</span>`]),
)
</script>
