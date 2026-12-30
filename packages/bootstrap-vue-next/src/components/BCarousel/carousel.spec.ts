import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, Fragment, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import BCarousel from './BCarousel.vue'
import BCarouselSlide from './BCarouselSlide.vue'
import BButton from '../BButton/BButton.vue'
import type { BvCarouselEvent } from '../../utils/classes'
import type { CarouselControlsSlotProps } from '../../types'

const slides = (n = 3) =>
  Array.from({ length: n }, (_, i) =>
    h(BCarouselSlide, { key: i, id: `s${i}` }, { default: () => `Slide ${i}` }),
  )

const activeSlide = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.carousel-item').findIndex((s) => s.classes().includes('active'))

// No layout in happy-dom: drive the engine's no-observer / no-animation path
beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', undefined)
  vi.stubGlobal('requestAnimationFrame', undefined)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('carousel', () => {
  enableAutoUnmount(afterEach)

  describe('markup', () => {
    it('renders v6 markup without v5 classes', () => {
      const wrapper = mount(BCarousel, { slots: { default: () => slides() } })
      expect(wrapper.classes()).toEqual(['carousel'])
      const inner = wrapper.get('.carousel-inner')
      expect(inner.attributes('tabindex')).toBe('0')
      expect(wrapper.findAll('.carousel-inner > .carousel-item')).toHaveLength(3)
      const html = wrapper.html()
      for (const cls of ['slide', 'pointer-event', 'carousel-control-prev', 'carousel-caption']) {
        expect(html).not.toContain(`class="${cls}`)
      }
    })

    it('marks the modelValue slide active', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 1 },
        slots: { default: () => slides() },
      })
      await nextTick()
      expect(activeSlide(wrapper)).toBe(1)
    })

    it('renders no control bar by default', () => {
      const wrapper = mount(BCarousel, { slots: { default: () => slides() } })
      expect(wrapper.find('button').exists()).toBe(false)
    })

    it.each([
      ['fade', 'carousel-fade'],
      ['center', 'carousel-center'],
      ['auto', 'carousel-auto'],
      ['overlay', 'carousel-overlay'],
    ] as const)('%s adds %s', (prop, cls) => {
      const wrapper = mount(BCarousel, { props: { [prop]: true } })
      expect(wrapper.classes()).toContain(cls)
    })

    it('noTransition sets the fade duration to 0s', () => {
      const wrapper = mount(BCarousel, { props: { noTransition: true } })
      expect(wrapper.attributes('style')).toContain('--bs-carousel-fade-duration: 0s')
    })
  })

  describe('indicators', () => {
    it('renders one 1-based labelled button per slide', () => {
      const wrapper = mount(BCarousel, {
        props: { indicators: true, id: 'c1' },
        slots: { default: () => slides() },
      })
      const group = wrapper.get('.carousel-indicators')
      expect(group.attributes('aria-label')).toBe('Select a slide to display')
      const buttons = group.findAll('button')
      expect(buttons.map((b) => b.attributes('aria-label'))).toEqual([
        'Slide 1',
        'Slide 2',
        'Slide 3',
      ])
      expect(buttons.every((b) => b.attributes('data-bs-target') === '#c1')).toBe(true)
      expect(buttons[0]?.classes()).toContain('active')
      expect(buttons[0]?.attributes('aria-current')).toBe('true')
      expect(buttons[1]?.attributes('aria-current')).toBeUndefined()
    })

    it('clicking an indicator moves to that slide and emits slide/slid', async () => {
      const wrapper = mount(BCarousel, {
        props: { indicators: true },
        slots: { default: () => slides() },
      })
      await wrapper.findAll('.carousel-indicators button')[2]?.trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
      const slide = wrapper.emitted<[BvCarouselEvent]>('slide')?.[0]?.[0]
      expect(slide?.prevValue).toBe(0)
      expect(slide?.newValue).toBe(2)
      expect(slide?.direction).toBe('left')
      expect(slide?.cancelable).toBe(true)
      expect(wrapper.emitted('slid')).toHaveLength(1)
      expect(activeSlide(wrapper)).toBe(2)
    })
  })

  describe('controls', () => {
    it('renders prev/next icon buttons with hidden labels in a bar below the slides', () => {
      const wrapper = mount(BCarousel, {
        props: { controls: true },
        slots: { default: () => slides() },
      })
      const bar = wrapper.element.lastElementChild as HTMLElement
      expect(bar.className).toBe('d-flex justify-content-between align-items-center')
      const buttons = wrapper.findAll('button.btn-icon')
      expect(buttons).toHaveLength(2)
      expect(buttons[0]?.find('.carousel-icon-prev').exists()).toBe(true)
      expect(buttons[0]?.get('.visually-hidden').text()).toBe('Previous')
      expect(buttons[1]?.find('.carousel-icon-next').exists()).toBe(true)
      expect(buttons[1]?.get('.visually-hidden').text()).toBe('Next')
    })

    it('overlay uses the overlay bar and subtle buttons', () => {
      const wrapper = mount(BCarousel, {
        props: { controls: true, overlay: true },
        slots: { default: () => slides() },
      })
      expect(wrapper.find('.carousel-overlay-controls').exists()).toBe(true)
      expect(wrapper.get('button.btn-icon').classes()).toEqual(
        expect.arrayContaining(['btn-subtle', 'theme-secondary']),
      )
    })

    it('next and prev move the model', async () => {
      const wrapper = mount(BCarousel, {
        props: { controls: true },
        slots: { default: () => slides() },
      })
      const [prev, next] = wrapper.findAll('button.btn-icon')
      await next?.trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])
      await prev?.trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
    })

    it('ends wrap jumps from the first slide to the last', async () => {
      const wrapper = mount(BCarousel, {
        props: { controls: true, ends: 'wrap' },
        slots: { default: () => slides() },
      })
      await wrapper.findAll('button.btn-icon')[0]?.trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
    })

    it('ends loop continues from the last slide to the first through a clone', async () => {
      const wrapper = mount(BCarousel, {
        props: { controls: true, modelValue: 2 },
        slots: { default: () => slides() },
        attachTo: document.body,
      })
      await wrapper.findAll('button.btn-icon')[1]?.trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
      expect(wrapper.emitted<[BvCarouselEvent]>('slid')?.[0]?.[0]?.newValue).toBe(0)
      expect(wrapper.find('.carousel-item-clone').exists()).toBe(false)
    })

    it('ends stop disables prev at the start and next at the end', async () => {
      const wrapper = mount(BCarousel, {
        props: { controls: true, ends: 'stop' },
        slots: { default: () => slides(2) },
      })
      await nextTick()
      const [prev, next] = wrapper.findAll('button.btn-icon')
      expect(prev?.attributes('disabled')).toBeDefined()
      expect(next?.attributes('disabled')).toBeUndefined()
      await next?.trigger('click')
      await nextTick()
      expect(prev?.attributes('disabled')).toBeUndefined()
      expect(next?.attributes('disabled')).toBeDefined()
    })

    it('a prevented slide event cancels navigation', async () => {
      const wrapper = mount(BCarousel, {
        props: {
          controls: true,
          modelValue: 0,
          onSlide: (e: BvCarouselEvent) => e.preventDefault(),
        },
        slots: { default: () => slides() },
      })
      await wrapper.findAll('button.btn-icon')[1]?.trigger('click')
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.emitted('slid')).toBeUndefined()
      expect(activeSlide(wrapper)).toBe(0)
    })

    it('does not emit prev-click / next-click any more', async () => {
      const wrapper = mount(BCarousel, {
        props: { controls: true },
        slots: { default: () => slides() },
      })
      await wrapper.findAll('button.btn-icon')[1]?.trigger('click')
      expect(wrapper.emitted('next-click')).toBeUndefined()
    })
  })

  describe('v-model', () => {
    it('a model change navigates and emits slide', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 0 },
        slots: { default: () => slides() },
      })
      await wrapper.setProps({ modelValue: 2 })
      expect(activeSlide(wrapper)).toBe(2)
      expect(wrapper.emitted('slide')).toHaveLength(1)
    })

    it('a prevented model change reverts the model', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 0, onSlide: (e: BvCarouselEvent) => e.preventDefault() },
        slots: { default: () => slides() },
      })
      await wrapper.setProps({ modelValue: 1 })
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
      expect(activeSlide(wrapper)).toBe(0)
    })
  })

  describe('keyboard', () => {
    it('ArrowRight / ArrowLeft navigate', async () => {
      const wrapper = mount(BCarousel, { slots: { default: () => slides() } })
      await wrapper.trigger('keydown', { key: 'ArrowRight' })
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])
      await wrapper.trigger('keydown', { key: 'ArrowLeft' })
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
    })

    it('RTL: ArrowLeft goes to the next slide and ArrowRight back', async () => {
      const wrapper = mount(BCarousel, {
        attrs: { style: 'direction: rtl' },
        slots: { default: () => slides() },
        attachTo: document.body,
      })
      await wrapper.trigger('keydown', { key: 'ArrowLeft' })
      expect(activeSlide(wrapper)).toBe(1)
      await wrapper.trigger('keydown', { key: 'ArrowRight' })
      expect(activeSlide(wrapper)).toBe(0)
      const events = wrapper.emitted<[BvCarouselEvent]>('slide')
      expect(events?.map(([event]) => event.direction)).toEqual(['right', 'left'])
      // Past the start: loops to the last slide
      await wrapper.trigger('keydown', { key: 'ArrowRight' })
      expect(activeSlide(wrapper)).toBe(2)
    })

    it('keyboard false ignores arrows', async () => {
      const wrapper = mount(BCarousel, {
        props: { keyboard: false, modelValue: 0 },
        slots: { default: () => slides() },
      })
      await wrapper.trigger('keydown', { key: 'ArrowRight' })
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })
  })

  describe('autoplay', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([
        {} as DOMRect,
      ] as unknown as DOMRectList)
    })

    it('advances after the interval and marks the root playing', async () => {
      const wrapper = mount(BCarousel, {
        props: { autoplay: true, interval: 1000, indicators: true },
        slots: { default: () => slides() },
      })
      await nextTick()
      expect(wrapper.classes()).toContain('carousel-playing')
      expect(wrapper.attributes('style')).toContain('--bs-carousel-interval: 1000ms')
      vi.advanceTimersByTime(1000)
      await nextTick()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])
    })

    it('uses the slide interval', async () => {
      const wrapper = mount(BCarousel, {
        props: { autoplay: true, interval: 1000, modelValue: 0 },
        slots: {
          default: () => [
            h(BCarouselSlide, { interval: 3000 }, () => 'A'),
            h(BCarouselSlide, () => 'B'),
          ],
        },
      })
      await nextTick()
      expect(wrapper.get('.carousel-item').attributes('data-bs-interval')).toBe('3000')
      vi.advanceTimersByTime(1000)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      vi.advanceTimersByTime(2000)
      await nextTick()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])
    })

    it('stops for good when a control is used', async () => {
      const wrapper = mount(BCarousel, {
        props: { autoplay: true, interval: 1000, controls: true, modelValue: 0 },
        slots: { default: () => slides() },
      })
      await nextTick()
      await wrapper.findAll('button.btn-icon')[1]?.trigger('click')
      expect(wrapper.classes()).not.toContain('carousel-playing')
      vi.advanceTimersByTime(5000)
      expect(wrapper.emitted('update:modelValue')).toEqual([[1]])
    })

    // twbs/bootstrap#43561: the tick re-armed its timer even after a `slide` listener paused
    it('stays paused when a slide listener pauses', async () => {
      const wrapper = mount(BCarousel, {
        props: {
          autoplay: true,
          interval: 1000,
          onSlide: () => (wrapper.vm as unknown as { pause: () => void }).pause(),
        },
        slots: { default: () => slides() },
      })
      await nextTick()
      vi.advanceTimersByTime(1000)
      await nextTick()
      expect(wrapper.emitted('slide')).toHaveLength(1)
      expect(vi.getTimerCount()).toBe(0)
      vi.advanceTimersByTime(5000)
      await nextTick()
      expect(wrapper.emitted('slide')).toHaveLength(1)
      expect(wrapper.classes()).not.toContain('carousel-playing')
    })

    it('keeps one timer when a slide listener restarts cycling', async () => {
      const wrapper = mount(BCarousel, {
        props: {
          autoplay: true,
          interval: 1000,
          onSlide: () => (wrapper.vm as unknown as { cycle: () => void }).cycle(),
        },
        slots: { default: () => slides() },
      })
      await nextTick()
      vi.advanceTimersByTime(1000)
      await nextTick()
      expect(vi.getTimerCount()).toBe(1)
    })

    it('pauses on hover and resumes on leave', async () => {
      const wrapper = mount(BCarousel, {
        props: { autoplay: true, interval: 1000 },
        slots: { default: () => slides() },
      })
      await nextTick()
      await wrapper.trigger('mouseenter')
      expect(wrapper.classes()).not.toContain('carousel-playing')
      await wrapper.trigger('mouseleave')
      expect(wrapper.classes()).toContain('carousel-playing')
    })

    describe.each([
      ['exposed', 'exposed'],
      ['controls slot', 'slot'],
    ])('%s pause() and cycle()', (_, source) => {
      const mountPlaying = async (props: Record<string, unknown> = {}) => {
        let scope: CarouselControlsSlotProps | undefined
        const wrapper = mount(BCarousel, {
          props: { autoplay: true, interval: 1000, ...props },
          slots: {
            default: () => slides(),
            ...(source === 'slot' && {
              controls: (slotScope: CarouselControlsSlotProps) => {
                scope = slotScope
                return []
              },
            }),
          },
        })
        await nextTick()
        const api = () =>
          source === 'slot'
            ? scope!
            : (wrapper.vm as unknown as Pick<CarouselControlsSlotProps, 'cycle' | 'pause'>)
        return { wrapper, api }
      }

      it('pause() lasts through a hover, until cycle()', async () => {
        const { wrapper, api } = await mountPlaying()
        api().pause()
        await wrapper.trigger('mouseenter')
        await wrapper.trigger('mouseleave')
        expect(wrapper.classes()).not.toContain('carousel-playing')
        vi.advanceTimersByTime(5000)
        expect(wrapper.emitted('slide')).toBeUndefined()
        api().cycle()
        await nextTick()
        expect(wrapper.classes()).toContain('carousel-playing')
        vi.advanceTimersByTime(1000)
        expect(wrapper.emitted('slide')).toHaveLength(1)
      })

      it('pause() while hovering is not resumed by leaving', async () => {
        const { wrapper, api } = await mountPlaying()
        await wrapper.trigger('mouseenter')
        api().pause()
        await wrapper.trigger('mouseleave')
        expect(wrapper.classes()).not.toContain('carousel-playing')
      })

      it('cycle() turns autoplay on without the autoplay prop, and hovering then pauses it', async () => {
        const { wrapper, api } = await mountPlaying({ autoplay: false })
        api().cycle()
        await nextTick()
        expect(wrapper.classes()).toContain('carousel-playing')
        await wrapper.trigger('mouseenter')
        expect(wrapper.classes()).not.toContain('carousel-playing')
        await wrapper.trigger('mouseleave')
        expect(wrapper.classes()).toContain('carousel-playing')
      })
    })

    it('the play/pause button shows Play after pause(), and starts autoplay again', async () => {
      const wrapper = mount(BCarousel, {
        props: { autoplay: true, playPause: true },
        slots: { default: () => slides() },
      })
      await nextTick()
      const button = wrapper.get('.carousel-control-play-pause')
      // Hovering is not a pause: the button keeps its state
      await wrapper.trigger('mouseenter')
      expect(button.attributes('aria-label')).toBe('Pause')
      const vm = wrapper.vm as unknown as { pause: () => void; playing: boolean }
      vm.pause()
      await nextTick()
      expect(vm.playing).toBe(false)
      expect(button.attributes('aria-label')).toBe('Play')
      expect(button.classes()).toContain('paused')
      await button.trigger('click')
      expect(button.attributes('aria-label')).toBe('Pause')
      expect(wrapper.classes()).toContain('carousel-playing')
    })

    describe("the end with ends: 'stop'", () => {
      type Vm = { pause: () => void; cycle: () => void; playing: boolean }
      const mountStop = async (props: Record<string, unknown> = {}, count = 2) => {
        const wrapper = mount(BCarousel, {
          props: { autoplay: true, interval: 1000, ends: 'stop', playPause: true, ...props },
          slots: { default: () => slides(count) },
        })
        await nextTick()
        return {
          wrapper,
          vm: wrapper.vm as unknown as Vm,
          button: wrapper.get('.carousel-control-play-pause'),
          wait: async (ms: number) => {
            vi.advanceTimersByTime(ms)
            await nextTick()
          },
        }
      }

      it('counts as paused once the last slide had its interval, and hovering does not resume', async () => {
        const { wrapper, vm, button, wait } = await mountStop()
        await wait(1000)
        expect(activeSlide(wrapper)).toBe(1)
        expect(vm.playing).toBe(true)
        await wait(1000)
        expect(vm.playing).toBe(false)
        expect(button.attributes('aria-label')).toBe('Play')
        expect(wrapper.classes()).not.toContain('carousel-playing')
        await wrapper.trigger('mouseenter')
        await wrapper.trigger('mouseleave')
        expect(wrapper.classes()).not.toContain('carousel-playing')
        expect(vi.getTimerCount()).toBe(0)
      })

      it('Play starts again from the first slide', async () => {
        const { wrapper, vm, button, wait } = await mountStop()
        await wait(2000)
        await button.trigger('click')
        expect(vm.playing).toBe(true)
        expect(activeSlide(wrapper)).toBe(0)
        expect(button.attributes('aria-label')).toBe('Pause')
        await wait(1000)
        expect(activeSlide(wrapper)).toBe(1)
        await wait(1000)
        expect(vm.playing).toBe(false)
      })

      it('Play before the end goes on from the current slide', async () => {
        const { wrapper, button, wait } = await mountStop({ autoplay: false, modelValue: 1 }, 3)
        await button.trigger('click')
        expect(activeSlide(wrapper)).toBe(1)
        await wait(1000)
        expect(activeSlide(wrapper)).toBe(2)
      })

      it('starting on the last slide does not leave it', async () => {
        const { wrapper, vm, wait } = await mountStop({ modelValue: 1 })
        expect(vm.playing).toBe(true)
        await wait(1000)
        expect(activeSlide(wrapper)).toBe(1)
        expect(vm.playing).toBe(false)
      })

      it('waits for slides that are not there yet', async () => {
        const { vm, wait } = await mountStop({}, 0)
        await wait(3000)
        expect(vm.playing).toBe(true)
      })

      it.each([
        ['advances', { modelValue: 0 }, 1000],
        ['starts again from the first slide', { modelValue: 1, autoplay: false }, 0],
      ])('a slide listener that calls pause() wins when autoplay %s', async (_, props, ms) => {
        const { wrapper, vm, button, wait } = await mountStop({
          ...props,
          onSlide: () => vm.pause(),
        })
        if (ms) await wait(ms)
        else await button.trigger('click')
        expect(wrapper.emitted('slide')).toHaveLength(1)
        expect(vm.playing).toBe(false)
        expect(vi.getTimerCount()).toBe(0)
      })

      it('a slide listener that calls cycle() keeps one timer when it starts again', async () => {
        const { wrapper, vm, button } = await mountStop({
          modelValue: 1,
          autoplay: false,
          onSlide: () => vm.cycle(),
        })
        await button.trigger('click')
        expect(wrapper.emitted('slide')).toHaveLength(1)
        expect(activeSlide(wrapper)).toBe(0)
        expect(vm.playing).toBe(true)
        expect(vi.getTimerCount()).toBe(1)
      })

      it('stays paused on the last slide when a slide listener prevents the restart', async () => {
        const { wrapper, vm, button } = await mountStop({
          modelValue: 1,
          autoplay: false,
          onSlide: (event: BvCarouselEvent) => event.preventDefault(),
        })
        await button.trigger('click')
        expect(activeSlide(wrapper)).toBe(1)
        expect(vm.playing).toBe(false)
      })
    })

    it('pause false does not pause on hover', async () => {
      const wrapper = mount(BCarousel, {
        props: { autoplay: true, pause: false },
        slots: { default: () => slides() },
      })
      await nextTick()
      await wrapper.trigger('mouseenter')
      expect(wrapper.classes()).toContain('carousel-playing')
    })

    it('playPause toggles with labels and the paused class', async () => {
      const wrapper = mount(BCarousel, {
        props: { autoplay: true, playPause: true },
        slots: { default: () => slides() },
      })
      await nextTick()
      const button = wrapper.get('.carousel-control-play-pause')
      expect(button.attributes('aria-label')).toBe('Pause')
      expect(button.classes()).not.toContain('paused')
      await button.trigger('click')
      expect(button.attributes('aria-label')).toBe('Play')
      expect(button.classes()).toContain('paused')
      expect(wrapper.classes()).not.toContain('carousel-playing')
      await button.trigger('click')
      expect(wrapper.classes()).toContain('carousel-playing')
    })
  })

  describe('several visible slides', () => {
    const ITEM_WIDTH = 100
    const VISIBLE = 3

    // No layout in happy-dom: a viewport showing three 100px slides of six, scrolled to `scrollLeft`
    const fakeScrollLayout = (wrapper: ReturnType<typeof mount>, scrollLeft: number) => {
      const viewport = wrapper.get('.carousel-inner').element as HTMLElement
      const items = Array.from(viewport.querySelectorAll<HTMLElement>(':scope > .carousel-item'))
      let left = scrollLeft
      Object.defineProperties(viewport, {
        clientWidth: { configurable: true, get: () => ITEM_WIDTH * VISIBLE },
        scrollWidth: { configurable: true, get: () => ITEM_WIDTH * items.length },
        scrollLeft: { configurable: true, get: () => left },
      })
      viewport.scrollTo = ((options: ScrollToOptions) => {
        left = options.left ?? left
      }) as HTMLElement['scrollTo']
      viewport.getBoundingClientRect = () =>
        ({ left: 0, right: ITEM_WIDTH * VISIBLE, width: ITEM_WIDTH * VISIBLE }) as DOMRect
      items.forEach((item, i) => {
        item.getBoundingClientRect = () =>
          ({
            left: i * ITEM_WIDTH - left,
            right: (i + 1) * ITEM_WIDTH - left,
            width: ITEM_WIDTH,
          }) as DOMRect
      })
    }

    // Slide 3 is the last active slide: slides 3, 4 and 5 fill the viewport at the end of the scroll
    const mountAtEnd = (ends: 'wrap' | 'stop', props: Record<string, unknown> = {}) => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 3, ends, ...props },
        slots: { default: () => slides(6) },
      })
      fakeScrollLayout(wrapper, ITEM_WIDTH * (6 - VISIBLE))
      return wrapper
    }

    it('next wraps to the first slide from the end of the scroll range', async () => {
      const wrapper = mountAtEnd('wrap')
      ;(wrapper.vm as unknown as { next: () => void }).next()
      await nextTick()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
    })

    it('next before the end still steps one slide', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 1, ends: 'wrap' },
        slots: { default: () => slides(6) },
      })
      fakeScrollLayout(wrapper, ITEM_WIDTH)
      ;(wrapper.vm as unknown as { next: () => void }).next()
      await nextTick()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
    })

    it('ends stop does not wrap at the end', async () => {
      const wrapper = mountAtEnd('stop')
      ;(wrapper.vm as unknown as { next: () => void }).next()
      await nextTick()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).not.toEqual([0])
    })

    it('ends stop: autoplay ends at the end of the scroll range', async () => {
      vi.useFakeTimers()
      vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([
        {} as DOMRect,
      ] as unknown as DOMRectList)
      const wrapper = mountAtEnd('stop', { autoplay: true, interval: 1000 })
      await nextTick()
      vi.advanceTimersByTime(3000)
      await nextTick()
      expect(wrapper.emitted('slide')).toBeUndefined()
      expect((wrapper.vm as unknown as { playing: boolean }).playing).toBe(false)
    })

    it('autoplay wraps to the first slide from the end of the scroll range', async () => {
      vi.useFakeTimers()
      vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([
        {} as DOMRect,
      ] as unknown as DOMRectList)
      const wrapper = mountAtEnd('wrap', { autoplay: true, interval: 1000 })
      await nextTick()
      // The tick, then the 300ms scroll animation (fake timers also drive requestAnimationFrame)
      vi.advanceTimersByTime(1000)
      vi.advanceTimersByTime(400)
      await nextTick()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
    })
  })

  describe('jumps', () => {
    const WIDTH = 100
    let observed: () => void
    let reducedMotion: boolean

    // No layout in happy-dom: slides of 100px, one per view. Each scroll runs the observer's callback,
    // as a browser does for every slide that a scroll passes
    beforeEach(() => {
      vi.useFakeTimers()
      observed = () => {}
      reducedMotion = false
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          targets = new Set<Element>()
          constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
            observed = () =>
              callback(
                [...this.targets].map((target) => {
                  const { left } = target.getBoundingClientRect()
                  const intersectionRatio = Math.max(0, 1 - Math.abs(left) / WIDTH)
                  return { target, intersectionRatio, isIntersecting: intersectionRatio > 0 }
                }),
              )
          }
          observe = (target: Element) => this.targets.add(target)
          disconnect = () => this.targets.clear()
        },
      )
      vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
        setTimeout(() => callback(performance.now()), 16),
      )
      vi.stubGlobal('cancelAnimationFrame', (handle: number) => clearTimeout(handle))
      vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }))
      vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([
        {},
      ] as unknown as DOMRectList)
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: HTMLElement,
      ) {
        const track = this.parentElement
        if (!track || !this.classList.contains('carousel-item')) return new DOMRect(0, 0, WIDTH, 10)
        const index = Array.from(track.children).indexOf(this)
        return new DOMRect(index * WIDTH - track.scrollLeft, 0, WIDTH, 10)
      })
    })

    const layout = (wrapper: ReturnType<typeof mount>) => {
      const track = wrapper.get<HTMLElement>('.carousel-inner').element
      let left = 0
      const max = () => (track.children.length - 1) * WIDTH
      const scroll = (value: number) => {
        left = Math.min(Math.max(value, 0), max())
        observed()
      }
      Object.defineProperties(track, {
        clientWidth: { configurable: true, get: () => WIDTH },
        scrollWidth: { configurable: true, get: () => max() + WIDTH },
        scrollLeft: { configurable: true, get: () => left },
      })
      track.scrollTo = ((options: ScrollToOptions) =>
        scroll(options.left ?? left)) as HTMLElement['scrollTo']
      track.scrollBy = ((options: ScrollToOptions) =>
        scroll(left + (options.left ?? 0))) as HTMLElement['scrollBy']
      return { scroll, position: () => left / WIDTH }
    }

    const mountTrack = async (props: Record<string, unknown> = {}, count = 5) => {
      const wrapper = mount(BCarousel, {
        props: {
          modelValue: 0,
          'onUpdate:modelValue': (modelValue: unknown) => void wrapper.setProps({ modelValue }),
          indicators: true,
          controls: true,
          ...props,
        },
        slots: { default: () => slides(count) },
      })
      const track = layout(wrapper)
      await nextTick()
      const events = (name: 'slide' | 'slid') =>
        (wrapper.emitted<[BvCarouselEvent]>(name) ?? []).map(([event]) => [
          event.prevValue,
          event.newValue,
        ])
      return {
        wrapper,
        track,
        events,
        model: () => (wrapper.emitted('update:modelValue') ?? []).map(([value]) => value),
        indicator: (index: number) =>
          wrapper.findAll('.carousel-indicators button')[index]!.trigger('click'),
        wait: async (ms: number) => {
          await vi.advanceTimersByTimeAsync(ms)
          await nextTick()
        },
      }
    }

    it('an indicator reports only the slide it lands on', async () => {
      const { events, model, indicator, track, wait, wrapper } = await mountTrack()
      await indicator(3)
      await wait(200)
      expect(track.position()).toBeGreaterThan(1)
      expect(events('slid')).toEqual([])
      expect(activeSlide(wrapper)).toBe(0)
      await wait(400)
      expect(track.position()).toBe(3)
      expect(events('slide')).toEqual([[0, 3]])
      expect(events('slid')).toEqual([[0, 3]])
      expect(model()).toEqual([3])
      expect(activeSlide(wrapper)).toBe(3)
    })

    it('to() and a model change report only the slide they land on', async () => {
      const { events, model, wait, wrapper } = await mountTrack()
      ;(wrapper.vm as unknown as { to: (key: number) => void }).to(3)
      await wait(400)
      await wrapper.setProps({ modelValue: 1 })
      await wait(400)
      expect(events('slid')).toEqual([
        [0, 3],
        [3, 1],
      ])
      expect(model()).toEqual([3])
    })

    it("the user's own scrolling reports each slide it passes", async () => {
      const { events, model, track } = await mountTrack()
      for (let left = 0; left <= 300; left += 20) track.scroll(left)
      expect(events('slide')).toEqual([])
      expect(events('slid')).toEqual([
        [0, 1],
        [1, 2],
        [2, 3],
      ])
      expect(model()).toEqual([1, 2, 3])
    })

    it.each([
      ['another slide', 4],
      ['the slide being passed', 2],
    ])('a second jump to %s replaces the first', async (_, target) => {
      const { events, indicator, track, wait } = await mountTrack()
      await indicator(3)
      while (track.position() < 1.6) await wait(16)
      expect(Math.round(track.position())).toBe(2)
      await indicator(target)
      await wait(400)
      expect(track.position()).toBe(target)
      expect(events('slide')).toEqual([
        [0, 3],
        [3, target],
      ])
      expect(events('slid')).toEqual([[0, target]])
    })

    it('the same target again during a jump does nothing', async () => {
      const { events, indicator, wait } = await mountTrack()
      await indicator(3)
      await wait(150)
      await indicator(3)
      await wait(400)
      expect(events('slide')).toEqual([[0, 3]])
      expect(events('slid')).toEqual([[0, 3]])
    })

    it('setting the model back during a jump returns to that slide', async () => {
      const { events, track, wait, wrapper } = await mountTrack()
      await wrapper.setProps({ modelValue: 3 })
      await wait(150)
      await wrapper.setProps({ modelValue: 0 })
      await wait(400)
      expect(track.position()).toBe(0)
      expect(events('slid')).toEqual([])
      expect(wrapper.props('modelValue')).toBe(0)
    })

    it('loop: going past the end during a jump to the last slide', async () => {
      const { events, indicator, track, wait, wrapper } = await mountTrack({}, 4)
      await indicator(3)
      while (track.position() < 2.6) await wait(16)
      ;(wrapper.vm as unknown as { next: () => void }).next()
      await wait(400)
      expect(track.position()).toBe(0)
      expect(events('slide')).toEqual([
        [0, 3],
        [3, 0],
      ])
      expect(activeSlide(wrapper)).toBe(0)
      expect(wrapper.find('.carousel-item-clone').exists()).toBe(false)
    })

    it('reduced motion: one report, at once', async () => {
      reducedMotion = true
      const { events, indicator, track } = await mountTrack()
      await indicator(3)
      expect(track.position()).toBe(3)
      expect(events('slid')).toEqual([[0, 3]])
    })

    it('slides added during a jump: it finishes on its slide', async () => {
      const count = ref(4)
      const model = ref<string | number | undefined>(0)
      const wrapper = mount(
        defineComponent(
          () => () =>
            h(
              BCarousel,
              {
                modelValue: model.value,
                'onUpdate:modelValue': (value) => (model.value = value),
                indicators: true,
                // A lazy list: more slides once the user goes to the last one
                onSlide: () => (count.value = 8),
              },
              { default: () => slides(count.value) },
            ),
        ),
      )
      const track = layout(wrapper)
      await nextTick()
      await wrapper.findAll('.carousel-indicators button')[3]?.trigger('click')
      await vi.advanceTimersByTimeAsync(400)
      expect(wrapper.findAll('.carousel-item')).toHaveLength(8)
      expect(track.position()).toBe(3)
      expect(model.value).toBe(3)
    })
  })

  describe('controls slot and exposed', () => {
    const mountControls = (
      controls: (scope: CarouselControlsSlotProps) => unknown,
      props: Record<string, unknown> = {},
      count = 3,
    ) => {
      let scope: CarouselControlsSlotProps | undefined
      const wrapper = mount(BCarousel, {
        props: { controls: true, indicators: true, id: 'c1', ...props },
        slots: {
          default: () => slides(count),
          controls: (slotScope: CarouselControlsSlotProps) => {
            scope = slotScope
            return controls(slotScope)
          },
        },
        attachTo: document.body,
      })
      return { wrapper, scope: () => scope! }
    }

    it('the controls slot replaces the bar', () => {
      const { wrapper, scope } = mountControls(() => h('i', { class: 'custom' }))
      expect(wrapper.find('.custom').exists()).toBe(true)
      expect(wrapper.find('.carousel-indicators').exists()).toBe(false)
      expect(wrapper.find('button').exists()).toBe(false)
      expect(Object.keys(scope()).sort()).toEqual([
        'count',
        'cycle',
        'index',
        'indicators',
        'next',
        'pause',
        'play',
        'playing',
        'prev',
        'to',
      ])
      expect(scope()).toMatchObject({ count: 3, index: 0, playing: false })
    })

    it('buttons bound to prev.props and next.props navigate and stop autoplay', async () => {
      const { wrapper, scope } = mountControls(
        ({ prev, next }) => [
          h('button', { ...prev.props, id: 'prev' }, 'Back'),
          h('button', { ...next.props, id: 'next' }, 'Forward'),
        ],
        { autoplay: true },
      )
      await nextTick()
      expect(scope().playing).toBe(true)
      const next = wrapper.get('#next')
      expect(next.attributes('type')).toBe('button')
      // The text names the button
      expect(next.attributes('aria-label')).toBeUndefined()
      expect(next.attributes('class')).toBeUndefined()
      await next.trigger('click')
      expect(activeSlide(wrapper)).toBe(1)
      expect(scope().playing).toBe(false)
      await wrapper.get('#prev').trigger('click')
      expect(activeSlide(wrapper)).toBe(0)
    })

    it('labels reach the slot once their props are set', async () => {
      const { scope } = mountControls(() => [], {
        controlsPrevText: 'Zurück',
        controlsNextText: 'Weiter',
        playLabel: 'Abspielen',
        pauseLabel: 'Anhalten',
        indicatorsButtonLabel: 'Bild',
      })
      expect(scope().prev.props['aria-label']).toBe('Zurück')
      expect(scope().next.props['aria-label']).toBe('Weiter')
      expect(scope().play.props['aria-label']).toBe('Abspielen')
      expect(scope().indicators[1]?.props['aria-label']).toBe('Bild 2')
      scope().cycle()
      await nextTick()
      expect(scope().play.props['aria-label']).toBe('Anhalten')
    })

    it('a disabled control does nothing, also on an element that is not a button', async () => {
      const { wrapper, scope } = mountControls(
        ({ prev, next }) => [
          h('span', { ...prev.props, id: 'prev' }),
          h('span', { ...next.props, id: 'next' }),
        ],
        { ends: 'stop', autoplay: true },
        2,
      )
      await nextTick()
      expect(scope().prev).toMatchObject({ disabled: true, props: { disabled: true } })
      expect(scope().next).toMatchObject({ disabled: false, props: { disabled: false } })
      scope().prev.props.onClick()
      await nextTick()
      expect(scope().playing).toBe(true)
      expect(wrapper.emitted('slide')).toBeUndefined()
      scope().next.props.onClick()
      await nextTick()
      expect(scope().next.disabled).toBe(true)
      scope().next.props.onClick()
      expect(wrapper.emitted('slide')).toHaveLength(1)
    })

    it.each([
      ['native buttons', 'button'],
      ['components', BButton],
    ])('%s keep focus in the carousel when they get disabled', async (_, tag) => {
      const { wrapper } = mountControls(
        ({ prev, next }) => [
          h(tag as typeof BButton, { ...prev.props, id: 'prev' }, () => 'Back'),
          h(tag as typeof BButton, { ...next.props, id: 'next' }, () => 'Forward'),
        ],
        { ends: 'stop' },
      )
      await nextTick()
      const next = wrapper.get<HTMLElement>('#next')
      next.element.focus()
      await next.trigger('click')
      expect(document.activeElement?.id).toBe('next')
      await next.trigger('click')
      await nextTick()
      expect(next.attributes('disabled')).toBeDefined()
      expect(document.activeElement?.id).toBe('prev')
    })

    it('a button bound to play.props toggles autoplay', async () => {
      const { wrapper, scope } = mountControls(({ play }) => h('button', play.props))
      const button = wrapper.get('button')
      expect(button.attributes('type')).toBe('button')
      expect(button.classes()).toEqual(['carousel-control-play-pause', 'paused'])
      await button.trigger('click')
      expect(scope().playing).toBe(true)
      expect(button.classes()).toEqual(['carousel-control-play-pause'])
      await button.trigger('click')
      expect(scope().playing).toBe(false)
    })

    it('indicators have one entry per slide, with what Bootstrap styles them through', async () => {
      const { wrapper, scope } = mountControls(({ indicators }) =>
        indicators.map(({ props }, i) => h('button', { key: i, ...props })),
      )
      const buttons = wrapper.findAll('button')
      expect(buttons.map((b) => b.attributes('aria-label'))).toEqual([
        'Slide 1',
        'Slide 2',
        'Slide 3',
      ])
      expect(buttons.every((b) => b.attributes('data-bs-target') === '#c1')).toBe(true)
      expect(buttons.map((b) => b.classes('active'))).toEqual([true, false, false])
      await buttons[2]?.trigger('click')
      expect(scope().index).toBe(2)
      expect(buttons.map((b) => b.attributes('aria-current'))).toEqual([
        undefined,
        undefined,
        'true',
      ])
    })

    it('exposes to, next, prev', async () => {
      const wrapper = mount(BCarousel, { slots: { default: () => slides() } })
      const vm = wrapper.vm as unknown as {
        to: (i: number) => void
        next: () => void
        prev: () => void
      }
      vm.to(2)
      await nextTick()
      expect(activeSlide(wrapper)).toBe(2)
      vm.prev()
      await nextTick()
      expect(activeSlide(wrapper)).toBe(1)
      vm.next()
      await nextTick()
      expect(activeSlide(wrapper)).toBe(2)
    })
  })

  describe('prop and slide changes', () => {
    it('switching ends updates the disabled controls right away', async () => {
      const wrapper = mount(BCarousel, {
        props: { controls: true, ends: 'stop' },
        slots: { default: () => slides() },
      })
      await nextTick()
      const prev = () => wrapper.findAll('button.btn-icon')[0]
      expect(prev()?.attributes('disabled')).toBeDefined()
      await wrapper.setProps({ ends: 'wrap' })
      await nextTick()
      expect(prev()?.attributes('disabled')).toBeUndefined()
      await wrapper.setProps({ ends: 'stop' })
      await nextTick()
      expect(prev()?.attributes('disabled')).toBeDefined()
    })

    it('moves focus to the viewport when the opposite control is still disabled', async () => {
      const wrapper = mount(BCarousel, {
        props: { controls: true, ends: 'stop', fade: true },
        slots: { default: () => slides(2) },
        attachTo: document.body,
      })
      await nextTick()
      const next = wrapper.findAll('button.btn-icon')[1]!
      ;(next.element as HTMLElement).focus()
      await next.trigger('click')
      await nextTick()
      expect(document.activeElement).toBe(wrapper.get('.carousel-inner').element)
    })

    it('leaving fade scrolls to the active slide before observing', async () => {
      const wrapper = mount(BCarousel, {
        props: { fade: true, modelValue: 2 },
        slots: { default: () => slides() },
      })
      const viewport = wrapper.get('.carousel-inner').element as HTMLElement
      const items = Array.from(viewport.querySelectorAll<HTMLElement>(':scope > .carousel-item'))
      viewport.getBoundingClientRect = () => ({ left: 0, right: 100, width: 100 }) as DOMRect
      items.forEach((item, i) => {
        item.getBoundingClientRect = () =>
          ({ left: i * 100, right: (i + 1) * 100, width: 100 }) as DOMRect
      })
      const scrollBy = vi.fn<(options: ScrollToOptions) => void>()
      viewport.scrollBy = scrollBy as HTMLElement['scrollBy']
      await wrapper.setProps({ fade: false })
      await nextTick()
      expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 200 }))
    })

    it('observes replacement slides even when the count stays the same', async () => {
      const observed = new Set<Element>()
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          observe = (el: Element) => observed.add(el)
          disconnect = () => observed.clear()
        },
      )
      const prefix = ref('a')
      const wrapper = mount(
        defineComponent(
          () => () =>
            h(BCarousel, null, {
              default: () =>
                [0, 1, 2].map((i) =>
                  h(BCarouselSlide, { key: `${prefix.value}${i}`, id: `${prefix.value}${i}` }),
                ),
            }),
        ),
      )
      await nextTick()
      prefix.value = 'b'
      await nextTick()
      await nextTick()
      const ids = [...observed].map((el) => el.id).sort()
      expect(ids).toEqual(['b0', 'b1', 'b2'])
      expect(wrapper.findAll('.carousel-item')).toHaveLength(3)
    })
  })

  describe('selection by key', () => {
    const keyed = (values: readonly (string | number | undefined)[]) =>
      values.map((value, i) =>
        h(BCarouselSlide, { key: i, id: `k${i}`, value }, { default: () => `Slide ${i}` }),
      )

    it('the model holds the slide value', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 'b', indicators: true },
        slots: { default: () => keyed(['a', 'b', 'c']) },
      })
      await nextTick()
      expect(activeSlide(wrapper)).toBe(1)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      await wrapper.findAll('.carousel-indicators button')[2]?.trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['c'])
      const slide = wrapper.emitted<[BvCarouselEvent]>('slide')?.[0]?.[0]
      expect(slide?.prevValue).toBe('b')
      expect(slide?.newValue).toBe('c')
    })

    it('a slide without value is keyed by its index', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 2 },
        slots: { default: () => keyed(['a', undefined, undefined]) },
      })
      await nextTick()
      expect(activeSlide(wrapper)).toBe(2)
      await wrapper.setProps({ modelValue: 'a' })
      expect(activeSlide(wrapper)).toBe(0)
    })

    it('a model change to a value navigates', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 'a' },
        slots: { default: () => keyed(['a', 'b', 'c']) },
      })
      await wrapper.setProps({ modelValue: 'c' })
      expect(activeSlide(wrapper)).toBe(2)
      expect(wrapper.emitted<[BvCarouselEvent]>('slide')?.[0]?.[0]?.newValue).toBe('c')
    })

    it('without a model, emits the first slide key on mount', async () => {
      const wrapper = mount(BCarousel, { slots: { default: () => keyed(['a', 'b']) } })
      await nextTick()
      expect(activeSlide(wrapper)).toBe(0)
      expect(wrapper.emitted('update:modelValue')).toEqual([['a']])
    })

    it('an initial key that no slide has rests on the first slide and emits its key', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 'zzz' },
        slots: { default: () => keyed(['a', 'b']) },
      })
      await nextTick()
      expect(activeSlide(wrapper)).toBe(0)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['a'])
    })

    it('a model change to an unknown key reverts the model to the active slide', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 'b' },
        slots: { default: () => keyed(['a', 'b', 'c']) },
      })
      await wrapper.setProps({ modelValue: 'zzz' })
      expect(activeSlide(wrapper)).toBe(1)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
      expect(wrapper.emitted('slide')).toBeUndefined()
    })

    it('exposed to() takes a key and ignores unknown keys', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 'a' },
        slots: { default: () => keyed(['a', 'b', 'c']) },
      })
      const vm = wrapper.vm as unknown as { to: (key: string | number) => void }
      vm.to('c')
      await nextTick()
      expect(activeSlide(wrapper)).toBe(2)
      vm.to('zzz')
      await nextTick()
      expect(activeSlide(wrapper)).toBe(2)
    })

    it('duplicate keys: the first slide wins', async () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 'x' },
        slots: { default: () => keyed(['a', 'x', 'x']) },
      })
      await nextTick()
      expect(activeSlide(wrapper)).toBe(1)
    })

    it('treats a changed key on the active slide like an unknown key: stays and emits the new key', async () => {
      const values = ref(['a', 'b', 'c'])
      const model = ref<string | number | undefined>('b')
      const wrapper = mount(
        defineComponent(
          () => () =>
            h(
              BCarousel,
              { modelValue: model.value, 'onUpdate:modelValue': (v) => (model.value = v) },
              { default: () => keyed(values.value) },
            ),
        ),
      )
      await nextTick()
      values.value = ['a', 'B', 'c']
      await nextTick()
      await nextTick()
      expect(model.value).toBe('B')
      expect(activeSlide(wrapper)).toBe(1)
    })

    it('stays on the model slide when slides are inserted before it, without a slide event', async () => {
      const values = ref(['a', 'b', 'c'])
      const onSlide = vi.fn<(event: BvCarouselEvent) => void>()
      const wrapper = mount(
        defineComponent(
          () => () =>
            h(
              BCarousel,
              { modelValue: 'c', onSlide },
              {
                default: () =>
                  values.value.map((value) =>
                    h(BCarouselSlide, { key: value, id: `v-${value}`, value }),
                  ),
              },
            ),
        ),
      )
      await nextTick()
      values.value = ['z', 'a', 'b', 'c']
      await nextTick()
      await nextTick()
      expect(wrapper.findAll('.carousel-item')[3]?.classes()).toContain('active')
      expect(wrapper.findAll('.carousel-item.active')).toHaveLength(1)
      expect(onSlide).not.toHaveBeenCalled()
    })

    it.each([
      ['appended', ['a', 'b', 'c'], 'c', 2],
      ['inserted first', ['z', 'a', 'b'], 'z', 0],
      ['among all new slides', ['x', 'y', 'w'], 'y', 1],
    ])('finds a slide %s and selected in the same tick', async (_, next, key, index) => {
      const values = ref(['a', 'b'])
      const model = ref<string | number | undefined>('a')
      const wrapper = mount(
        defineComponent(
          () => () =>
            h(
              BCarousel,
              { modelValue: model.value, 'onUpdate:modelValue': (v) => (model.value = v) },
              {
                default: () =>
                  values.value.map((value) =>
                    h(BCarouselSlide, { key: value, id: `t-${value}`, value }),
                  ),
              },
            ),
        ),
      )
      await nextTick()
      values.value = next
      model.value = key
      await nextTick()
      await nextTick()
      expect(model.value).toBe(key)
      expect(activeSlide(wrapper)).toBe(index)
    })

    it('stops a scroll animation when the slides change, so it cannot leave the model slide', async () => {
      const cancel = vi.fn<(handle: number) => void>()
      vi.stubGlobal(
        'requestAnimationFrame',
        vi.fn<() => number>(() => 7),
      )
      vi.stubGlobal('cancelAnimationFrame', cancel)
      // Each slide is 100px wide and never scrolls, so the animation stays in flight
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: HTMLElement,
      ) {
        const index = this.classList.contains('carousel-item')
          ? Array.from(this.parentElement?.children ?? []).indexOf(this)
          : 0
        return new DOMRect(index * 100, 0, 100, 10)
      })
      const values = ref(['a', 'b', 'c'])
      const model = ref<string | number | undefined>('a')
      const wrapper = mount(
        defineComponent(
          () => () =>
            h(
              BCarousel,
              { modelValue: model.value, 'onUpdate:modelValue': (v) => (model.value = v) },
              {
                default: () =>
                  values.value.map((value) => h(BCarouselSlide, { key: value, value })),
              },
            ),
        ),
      )
      await nextTick()
      model.value = 'c'
      await nextTick()
      expect(cancel).not.toHaveBeenCalled()
      const viewport = wrapper.find('.carousel-inner').element as HTMLElement
      expect(viewport.style.scrollSnapType).toBe('none')
      values.value = ['z', 'a', 'b', 'c']
      await nextTick()
      await nextTick()
      expect(cancel).toHaveBeenCalledWith(7)
      expect(viewport.style.scrollSnapType).toBe('')
      expect(model.value).toBe('c')
      expect(activeSlide(wrapper)).toBe(3)
    })

    it('the value never becomes a DOM id', () => {
      const wrapper = mount(BCarousel, {
        props: { modelValue: 'b' },
        slots: { default: () => keyed(['a', 'b']) },
      })
      expect(wrapper.findAll('.carousel-item').map((s) => s.attributes('id'))).toEqual(['k0', 'k1'])
    })
  })

  describe('slide counting', () => {
    it('counts slides inside nested fragments (template v-for) without slot warnings', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const wrapper = mount(BCarousel, {
        props: { indicators: true, modelValue: 0 },
        slots: {
          default: () => [
            h(
              Fragment,
              null,
              [0, 1, 2].map((i) =>
                h(Fragment, { key: i }, [h(BCarouselSlide, { id: `f${i}` }, () => `Slide ${i}`)]),
              ),
            ),
          ],
        },
      })
      await nextTick()
      expect(wrapper.findAll('.carousel-indicators button')).toHaveLength(3)
      expect(warn).not.toHaveBeenCalled()
    })

    it('counts slides rendered by a wrapper component', async () => {
      const Wrapped = defineComponent(() => () => h(BCarouselSlide, null, () => 'Wrapped'))
      const wrapper = mount(BCarousel, {
        props: { indicators: true, modelValue: 0 },
        slots: { default: () => [h(Wrapped), h(Wrapped)] },
      })
      await nextTick()
      expect(wrapper.findAll('.carousel-indicators button')).toHaveLength(2)
    })

    it('updates the indicators when slides are added and removed', async () => {
      const count = ref(2)
      const wrapper = mount(
        defineComponent(
          () => () =>
            h(
              BCarousel,
              { indicators: true, modelValue: 0 },
              { default: () => slides(count.value) },
            ),
        ),
      )
      await nextTick()
      expect(wrapper.findAll('.carousel-indicators button')).toHaveLength(2)
      count.value = 4
      await nextTick()
      expect(wrapper.findAll('.carousel-indicators button')).toHaveLength(4)
      count.value = 1
      await nextTick()
      expect(wrapper.findAll('.carousel-indicators button')).toHaveLength(1)
    })
  })

  describe('ssr', () => {
    it('renders the active slide and indicator on the server', async () => {
      const html = await renderToString(
        h(BCarousel, { id: 'c', modelValue: 1, indicators: true }, { default: () => slides() }),
      )
      expect(html.match(/class="carousel-item active"/g)).toHaveLength(1)
      expect(html).toContain('id="s1" class="carousel-item active"')
      expect(html.match(/aria-current="true"/g)).toHaveLength(1)
      expect(html).toContain('aria-label="Slide 2"')
    })

    it('renders the slide with the model value active, and every indicator, on the server', async () => {
      const html = await renderToString(
        h(
          BCarousel,
          { id: 'c', modelValue: 'c', indicators: true },
          {
            default: () =>
              ['a', 'b', 'c'].map((value) => h(BCarouselSlide, { id: `v-${value}`, value })),
          },
        ),
      )
      expect(html.match(/class="carousel-item active"/g)).toHaveLength(1)
      expect(html).toContain('id="v-c" class="carousel-item active"')
      expect(html.match(/aria-label="Slide \d"/g)).toHaveLength(3)
      expect(html.match(/aria-current="true"/g)).toHaveLength(1)
      expect(html).toMatch(/aria-current="true" aria-label="Slide 3"/)
    })
  })
})
