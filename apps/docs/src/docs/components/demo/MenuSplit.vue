<template>
  <!-- #region template -->
  <BButtonGroup>
    <BButton :color="{ theme: 'primary' }" @click="clicks++">Save</BButton>
    <BMenu placement="bottom-end" reference="parent">
      <template #activator="{ props }">
        <BButton v-bind="props" :color="{ theme: 'primary' }" class="menu-toggle-split">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="currentColor"
            viewBox="0 0 16 16"
            aria-hidden="true"
          >
            <path
              fill-rule="evenodd"
              d="M3.646 9.146a.5.5 0 0 1 .708 0L8 12.793l3.646-3.647a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 0-.708m0-2.292a.5.5 0 0 0 .708 0L8 3.207l3.646 3.647a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 0 0 0 .708"
            />
          </svg>
          <span class="visually-hidden">More save options</span>
        </BButton>
      </template>
      <BMenuItem>Save as draft</BMenuItem>
      <BMenuItem>Save and publish</BMenuItem>
      <BMenuItem>Save a copy</BMenuItem>
    </BMenu>
  </BButtonGroup>
  <p class="mt-2">Main button clicks: {{ clicks }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const clicks = ref(0)
</script>
