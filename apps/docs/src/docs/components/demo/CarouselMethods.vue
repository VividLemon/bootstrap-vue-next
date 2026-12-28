<template>
  <!-- #region template -->
  <BCarousel ref="carousel" indicators>
    <BCarouselSlide v-for="name in slides" :key="name" :value="name">
      <div class="p-5 text-center bg-2 rounded text-capitalize">{{ name }}</div>
    </BCarouselSlide>
  </BCarousel>
  <div class="d-flex gap-2 mt-2">
    <BButton size="sm" @click="carousel?.prev()">Prev</BButton>
    <BButton size="sm" @click="carousel?.next()">Next</BButton>
    <BButton size="sm" @click="carousel?.to('summary')">Summary</BButton>
    <BButton size="sm" @click="carousel?.cycle()">Cycle</BButton>
    <BButton size="sm" @click="carousel?.pause()">Pause</BButton>
    <span>Autoplay: {{ carousel?.playing ? 'on' : 'off' }}</span>
  </div>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { useTemplateRef } from 'vue'

const slides = ['intro', 'features', 'pricing', 'summary']
const carousel = useTemplateRef('carousel')
</script>
