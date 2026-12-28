<template>
  <!-- #region template -->
  <BCarousel v-model="slide" controls indicators>
    <BCarouselSlide
      v-for="photo in photos"
      :key="photo.src"
      :value="photo.src"
      :img-src="photo.src"
      :img-alt="photo.alt"
    />
  </BCarousel>
  <p class="mt-2">Slide: {{ slide }}</p>
  <BButton size="sm" @click="goToSecond">Go to the second slide</BButton>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { SelectionKey } from 'bootstrap-vue-next'

const photos = [
  { src: 'https://picsum.photos/1024/480/?image=70', alt: 'Forest' },
  { src: 'https://picsum.photos/1024/480/?image=71', alt: 'Road' },
  { src: 'https://picsum.photos/1024/480/?image=72', alt: 'Harbor' },
]

const slide = ref<SelectionKey | undefined>(photos[0]?.src)
const goToSecond = () => {
  if (photos[1]) slide.value = photos[1].src
}
</script>
