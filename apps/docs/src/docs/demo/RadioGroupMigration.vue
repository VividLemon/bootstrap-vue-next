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
        <template #option="{ option }"> <div v-html="html[option.value]" /> </template>
      </BFormRadioGroup>
    </BFormGroup>
    <b>model = </b>{{ model }}
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'

const myColors = ['Black', 'Red', 'Green', 'Blue', 'Purple'] as const

const model = ref<(typeof myColors)[number]>(myColors[0])

// as const for security reasons: rendered with v-html
const html = {
  Black: '<span style="color:black">Black</span>',
  Red: '<span style="color:red">Red</span>',
  Green: '<span style="color:green">Green</span>',
  Blue: '<span style="color:blue">Blue</span>',
  Purple: '<span style="color:purple">Purple</span>',
} as const satisfies Record<(typeof myColors)[number], string>
</script>
