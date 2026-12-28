<template>
  <BContainer fluid>
    <BRow class="mb-4">
      <BCol>
        <p>v-model: {{ modelValue }} — last event: {{ lastEvent }}</p>
        <BCarousel
          ref="carousel"
          v-model="modelValue"
          controls
          indicators
          play-pause
          autoplay
          :interval="8000"
          @slid="lastEvent = `slid ${$event.prevValue} → ${$event.newValue}`"
        >
          <BCarouselSlide
            v-for="photo in photos"
            :key="photo.src"
            :value="photo.src"
            :interval="photo.interval"
            :img-src="photo.src"
          />
        </BCarousel>
        <div class="d-flex gap-2 mt-2">
          <BButton size="sm" @click="goToLast">v-model = the last slide</BButton>
          <BButton size="sm" @click="addFirst"
            >Insert a slide first (stays on the model slide)</BButton
          >
          <BButton size="sm" @click="carousel?.pause()">pause()</BButton>
          <BButton size="sm" @click="carousel?.cycle()">cycle()</BButton>
        </div>
      </BCol>
    </BRow>
    <BRow class="mb-4">
      <BCol>
        <BCarousel controls indicators overlay fade>
          <BCarouselSlide img-src="https://picsum.photos/1024/480/?image=52" img-alt="First" />
          <BCarouselSlide img-src="https://picsum.photos/1024/480/?image=54" img-alt="Second" />
        </BCarousel>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <BCarousel
          controls
          indicators
          ends="stop"
          :style="{ '--bs-carousel-items': 3, '--bs-carousel-items-gap': '1rem' }"
        >
          <!-- `<template v-for>`: the indicators count the registered slides -->
          <template v-for="n in 7" :key="n">
            <BCarouselSlide>
              <div class="p-5 text-center bg-2 rounded">Slide {{ n }}</div>
            </BCarouselSlide>
          </template>
        </BCarousel>
      </BCol>
    </BRow>
  </BContainer>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import type { SelectionKey } from 'bootstrap-vue-next'

const photos = ref([
  { interval: 2000, src: 'https://picsum.photos/1024/480/?image=13' },
  { interval: 4000, src: 'https://picsum.photos/1024/480/?image=14' },
  { interval: undefined, src: 'https://picsum.photos/1024/480/?image=15' },
])
let added = 0
const addFirst = () => {
  added++
  photos.value = [
    {
      interval: undefined,
      src: `https://picsum.photos/1024/480/?image=${20 + added}`,
    },
    ...photos.value,
  ]
}

const modelValue = ref<SelectionKey | undefined>(photos.value[1]?.src)
const goToLast = () => {
  modelValue.value = photos.value.at(-1)?.src
}
const lastEvent = ref('')
const carousel = useTemplateRef('carousel')
</script>
