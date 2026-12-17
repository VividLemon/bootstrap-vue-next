<template>
  <div
    :id="computedId"
    ref="el"
    class="carousel-item"
    :class="{ active: isActive }"
    :data-bs-interval="props.interval"
  >
    <slot name="img" :props="imgProps">
      <BImg
        v-if="props.imgSrc || props.imgSrcset"
        v-bind="imgProps"
        :alt="props.imgAlt"
        :srcset="props.imgSrcset"
        :src="props.imgSrc"
      />
    </slot>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, toRef, useTemplateRef } from 'vue'
import { carouselInjectionKey } from '../../utils/keys'
import BImg from '../BImg/BImg.vue'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import type { BCarouselSlideProps, BCarouselSlideSlots, CarouselSlideImgProps } from '../../types'

const _props = withDefaults(defineProps<BCarouselSlideProps>(), {
  id: undefined,
  imgAlt: undefined,
  imgSrc: undefined,
  imgSrcset: undefined,
  interval: undefined,
  value: undefined,
})
const props = useDefaults(_props, 'BCarouselSlide')
defineSlots<BCarouselSlideSlots>()

const imgProps: CarouselSlideImgProps = { class: 'd-block w-100' }

const computedId = useId(() => props.id, 'carousel-slide')
const parentData = inject(carouselInjectionKey, null)

const slide = {
  el: useTemplateRef<HTMLElement>('el'),
  value: toRef(() => props.value),
}
parentData?.register(slide)
onBeforeUnmount(() => parentData?.unregister(slide))

const isActive = computed(() => !!parentData?.isActive(slide))
</script>
