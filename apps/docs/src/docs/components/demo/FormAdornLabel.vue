<template>
  <!-- #region template -->
  <BFormField
    label="Search"
    description="Search across all pages and posts."
  >
    <BFormAdorn>
      <template #start>
        <SearchIcon />
      </template>
      <BFormInput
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
