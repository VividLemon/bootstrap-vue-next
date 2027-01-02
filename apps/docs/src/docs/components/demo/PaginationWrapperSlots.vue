<template>
  <!-- `vp-raw` is for this docs site only: it keeps VitePress from following the links -->
  <BPagination v-model="currentPage" :total-rows="200" :per-page="10" class="vp-raw">
    <template #prev-wrapper="{ props }">
      <BButton v-bind="props">Previous</BButton>
    </template>
    <template #page-wrapper="{ props, page }">
      <a v-bind="props" :href="`?page=${page}`" @click.prevent>{{ page }}</a>
    </template>
    <template #ellipsis-wrapper="{ props }">
      <button
        v-bind="props"
        type="button"
        aria-label="Go to the middle page"
        @click="currentPage = 10"
      >
        &hellip;
      </button>
    </template>
    <template #next-wrapper="{ props }">
      <BButton v-bind="props">Next</BButton>
    </template>
  </BPagination>

  <p class="mt-3">Current page: {{ currentPage }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const currentPage = ref(1)
</script>
