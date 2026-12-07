<template>
  <!-- #region template -->
  <BCarousel>
    <BCarouselSlide v-for="i in 4" :key="i">
      <div class="p-5 text-center bg-2 rounded">Slide {{ i }}</div>
    </BCarouselSlide>
    <template #controls="{ prev, next, to, index, count, canPrev, canNext }">
      <div class="d-flex flex-column align-items-center gap-2 mt-2">
        <div class="carousel-indicators" aria-label="Choose a slide">
          <button
            v-for="i in count"
            :key="i"
            type="button"
            :class="{ active: i - 1 === index }"
            :aria-current="i - 1 === index ? 'true' : undefined"
            :aria-label="`Slide ${i}`"
            @click="to(i - 1)"
          />
        </div>
        <div class="d-flex gap-2">
          <BButton size="sm" :disabled="!canPrev" @click="prev">Previous</BButton>
          <BButton size="sm" :disabled="!canNext" @click="next">Next</BButton>
        </div>
      </div>
    </template>
  </BCarousel>
  <!-- #endregion template -->
</template>
