<template>
  <!-- #region template -->
  <BFormField
    v-slot="{props}"
    label="Search"
    description="Search across all pages and posts."
  >
    <BFormAdorn>
      <template #start>
        <SearchIcon />
      </template>
      <BFormInput
        v-bind="props"
        type="search"
        placeholder="Search..."
      />
    </BFormAdorn>
  </BFormField>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import SearchIcon from '~icons/bi/search'
</script>
