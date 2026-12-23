import { addProps } from '@skirtle/vue-vnode-utils'
import { defineComponent, onUpdated } from 'vue'
import BCarouselSlide from './BCarouselSlide.vue'

/**
 * Renders the slides of BCarousel (internal) and tells each `BCarouselSlide` in the slot its
 * position, through the internal `renderIndex` prop. The walk goes through fragments at any depth
 * (`v-for`, `<template v-for>`, `v-if`), so the positions follow the slot order of this render; no
 * DOM sorting is needed. A slide rendered by a wrapper component is not in the slot's vnodes and
 * gets no position.
 *
 * Its own component, so the slot (forwarded by BCarousel) is tracked here and `updated` reports
 * every re-render of the slides.
 */
export default defineComponent({
  name: 'CarouselSlideTrack',
  emits: ['updated'],
  setup(_, { emit, slots }) {
    onUpdated(() => emit('updated'))
    return () => {
      let index = 0
      return addProps(slots.default?.() ?? [], (vnode) =>
        vnode.type === BCarouselSlide ? { renderIndex: index++ } : undefined,
      )
    }
  },
})
