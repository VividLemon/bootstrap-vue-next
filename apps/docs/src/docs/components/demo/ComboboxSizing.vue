<template>
  <div class="vstack gap-2">
    <BCombobox size="sm" :options="options" placeholder="Small" aria-label="Small" />
    <BCombobox :options="options" placeholder="Default" aria-label="Default" />
    <BCombobox size="lg" :options="options" placeholder="Large" aria-label="Large" />
    <BCombobox disabled :options="options" placeholder="Disabled" aria-label="Disabled" />
    <BCombobox
      :options="[...options, { value: 'x', text: 'Unavailable', disabled: true }]"
      placeholder="With a disabled option"
      aria-label="With a disabled option"
    />
  </div>
</template>

<script setup lang="ts">
const options = ['One', 'Two', 'Three']
</script>
