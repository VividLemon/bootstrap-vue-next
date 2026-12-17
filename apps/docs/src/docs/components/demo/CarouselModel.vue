<template>
  <!-- #region template -->
  <BCarousel v-model="slide" controls indicators>
    <BCarouselSlide
      v-for="photo in photos"
      :key="photo.value"
      :value="photo.value"
      :img-src="photo.src"
      :img-alt="photo.alt"
    />
  </BCarousel>
  <p class="mt-2">Slide: {{ slide }}</p>
  <BButton size="sm" @click="slide = 'harbor'">Go to the harbor</BButton>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { SelectionKey } from 'bootstrap-vue-next'

const photos = [
  { value: 'forest', src: 'https://picsum.photos/1024/480/?image=70', alt: 'Forest' },
  { value: 'road', src: 'https://picsum.photos/1024/480/?image=71', alt: 'Road' },
  { value: 'harbor', src: 'https://picsum.photos/1024/480/?image=72', alt: 'Harbor' },
]

const slide = ref<SelectionKey>('road')
</script>
