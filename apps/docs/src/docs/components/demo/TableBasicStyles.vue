<template>
  <div>
    <BFormField
      v-slot="{props}"
      label="Table Options"
      :label-cols="{lg: 2}"
    >
      <div class="d-flex flex-wrap column-gap-5">
        <BFormCheckbox
          v-model="striped"
          v-bind="props"
          >Striped</BFormCheckbox
        >
        <BFormCheckbox
          v-model="stripedColumns"
          v-bind="props"
          >Striped Columns</BFormCheckbox
        >
        <BFormCheckbox
          v-model="bordered"
          v-bind="props"
          >Bordered</BFormCheckbox
        >
        <BFormCheckbox
          v-model="borderless"
          v-bind="props"
          >Borderless</BFormCheckbox
        >
        <BFormCheckbox
          v-model="outlined"
          v-bind="props"
          >Outlined</BFormCheckbox
        >
        <BFormCheckbox
          v-model="small"
          v-bind="props"
          >Small</BFormCheckbox
        >
        <BFormCheckbox
          v-model="hover"
          v-bind="props"
          >Hover</BFormCheckbox
        >
        <BFormCheckbox
          v-model="dark"
          v-bind="props"
          >Dark</BFormCheckbox
        >
        <BFormCheckbox
          v-model="fixed"
          v-bind="props"
          >Fixed</BFormCheckbox
        >
        <BFormCheckbox
          v-model="footClone"
          v-bind="props"
          >Foot Clone</BFormCheckbox
        >
        <BFormCheckbox
          v-model="noCollapse"
          v-bind="props"
          >No border collapse</BFormCheckbox
        >
      </div>
    </BFormField>

    <BFormField
      label="Theme"
      label-for="table-style-theme"
      :label-cols="{lg: 2}"
      class="my-2"
    >
      <BFormSelect
        id="table-style-theme"
        v-model="theme"
        :options="themes"
      >
        <template #first>
          <option :value="null">-- None --</option>
        </template>
      </BFormSelect>
    </BFormField>

    <BFormField
      label="Head Theme"
      label-for="head-style-theme"
      :label-cols="{lg: 2}"
      class="my-2"
    >
      <BFormSelect
        id="head-style-theme"
        v-model="headTheme"
        :options="themes"
      >
        <template #first>
          <option :value="null">-- None --</option>
        </template>
      </BFormSelect>
    </BFormField>

    <BFormField
      label="Foot Theme"
      label-for="foot-style-theme"
      :label-cols="{lg: 2}"
      class="my-2"
    >
      <BFormSelect
        id="foot-style-theme"
        v-model="footTheme"
        :options="themes"
      >
        <template #first>
          <option :value="null">-- None --</option>
        </template>
      </BFormSelect>
    </BFormField>

    <BTable
      :striped="striped"
      :striped-columns="stripedColumns"
      :bordered="bordered"
      :borderless="borderless"
      :outlined="outlined"
      :small="small"
      :hover="hover"
      :data-bs-theme="dark ? 'dark' : 'light'"
      :fixed="fixed"
      :foot-clone="footClone"
      :no-border-collapse="noCollapse"
      :items="items"
      :fields="fields"
      :color="{theme: theme}"
      :thead="{color: {theme: headTheme}}"
      :tfoot="{color: {theme: footTheme}}"
    />
  </div>
</template>

<script setup lang="ts">
import type {ThemeColor} from 'bootstrap-vue-next'
import {ref} from 'vue'

const fields = ['first_name', 'last_name', 'age']
const items = [
  {age: 40, first_name: 'Dickerson', last_name: 'Macdonald'},
  {age: 21, first_name: 'Larsen', last_name: 'Shaw'},
  {age: 89, first_name: 'Geneva', last_name: 'Wilson'},
]

const striped = ref(false)
const stripedColumns = ref(false)
const bordered = ref(false)
const borderless = ref(false)
const outlined = ref(false)
const small = ref(false)
const hover = ref(false)
const dark = ref(false)
const fixed = ref(false)
const footClone = ref(false)
const theme = ref<ThemeColor | null>(null)
const headTheme = ref<ThemeColor | null>(null)
const footTheme = ref<ThemeColor | null>(null)
const noCollapse = ref(false)

const themeLabels = {
  primary: 'Primary',
  secondary: 'Secondary',
  accent: 'Accent',
  info: 'Info',
  danger: 'Danger',
  warning: 'Warning',
  success: 'Success',
  inverse: 'Inverse',
} as const satisfies Record<ThemeColor, string>

const themes = (Object.keys(themeLabels) as ThemeColor[]).map((value) => ({
  text: themeLabels[value],
  value,
}))
</script>
