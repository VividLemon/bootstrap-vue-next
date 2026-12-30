<template>
  <!-- #region template -->
  <BCarousel>
    <BCarouselSlide v-for="i in 4" :key="i">
      <div class="p-5 text-center bg-2 rounded">Slide {{ i }}</div>
    </BCarouselSlide>
    <template #controls="{ prev, next, indicators }">
      <div class="carousel-indicators" aria-label="Choose a slide">
        <button v-for="(indicator, i) in indicators" :key="i" v-bind="indicator.props" />
      </div>
      <div class="d-flex justify-content-center gap-2">
        <BButton size="sm" v-bind="prev.props">Previous</BButton>
        <BButton size="sm" v-bind="next.props">Next</BButton>
      </div>
    </template>
  </BCarousel>
  <!-- #endregion template -->
</template>
