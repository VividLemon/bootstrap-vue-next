<template>
  <!-- #region template -->
  <BCarousel ends="stop">
    <BCarouselSlide><div class="p-5 text-center bg-2 rounded">Slide 1</div></BCarouselSlide>
    <BCarouselSlide><div class="p-5 text-center bg-2 rounded">Slide 2</div></BCarouselSlide>
    <BCarouselSlide><div class="p-5 text-center bg-2 rounded">Slide 3</div></BCarouselSlide>
    <BCarouselSlide><div class="p-5 text-center bg-2 rounded">Slide 4</div></BCarouselSlide>
    <template #controls="{ prev, next, play, playing, index, count }">
      <div class="d-flex align-items-center justify-content-center gap-2">
        <BButton size="sm" v-bind="prev.props">Back</BButton>
        <span>{{ index + 1 }} / {{ count }}</span>
        <BButton size="sm" v-bind="next.props">Forward</BButton>
        <BButton size="sm" v-bind="play.props">{{ playing ? 'Pause' : 'Play' }}</BButton>
      </div>
    </template>
  </BCarousel>
  <!-- #endregion template -->
</template>
