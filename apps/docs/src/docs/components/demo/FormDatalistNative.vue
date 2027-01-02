<template>
  <!-- #region template -->
  <label for="native-with-list" class="form-label">City</label>
  <BFormDatalist :options="cities">
    <template #input="{ props }">
      <input id="native-with-list" v-bind="props" class="form-control" />
    </template>
  </BFormDatalist>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
const cities = ['Amsterdam', 'Berlin', 'Lisbon', 'Paris']
</script>
