import { describe, expect, it } from 'vite-plus/test'
import { computed, defineComponent, h, nextTick, ref, watchEffect } from 'vue'
import { mount } from '@vue/test-utils'
import BApp from '../../components/BApp/BApp.vue'
import { usePopover } from './index'

describe('usePopover', () => {
  it('create/tooltip/popover accept a plain object and read back the initial props', async () => {
    let popoverRef: ReturnType<ReturnType<typeof usePopover>['popover']> | undefined
    let tooltipRef: ReturnType<ReturnType<typeof usePopover>['tooltip']> | undefined
    const TestComponent = defineComponent({
      setup() {
        const { popover, tooltip } = usePopover()
        popoverRef = popover({ title: 'Plain Popover Title' })
        tooltipRef = tooltip({ title: 'Plain Tooltip Title' })
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    expect(popoverRef?.get()?.value.props.title).toBe('Plain Popover Title')
    expect(tooltipRef?.get()?.value.props.title).toBe('Plain Tooltip Title')
  })

  it('popover accepts a ref and stays reactive both ways (external ref -> internal state)', async () => {
    let popoverRef: ReturnType<ReturnType<typeof usePopover>['popover']> | undefined
    const myPopover = ref({ title: 'Initial Title' })
    const TestComponent = defineComponent({
      setup() {
        const { popover } = usePopover()
        popoverRef = popover(myPopover)
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    expect(popoverRef?.get()?.value.props.title).toBe('Initial Title')

    myPopover.value = { ...myPopover.value, title: 'Updated From External Ref' }
    await nextTick()

    expect(popoverRef?.get()?.value.props.title).toBe('Updated From External Ref')
  })

  it('popover accepts a ref and stays reactive both ways (controller.set -> external ref)', async () => {
    let popoverRef: ReturnType<ReturnType<typeof usePopover>['popover']> | undefined
    const myPopover = ref({ title: 'Initial Title' })
    const TestComponent = defineComponent({
      setup() {
        const { popover } = usePopover()
        popoverRef = popover(myPopover)
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    popoverRef?.set({ title: 'Updated Via Controller' })
    await nextTick()

    expect(myPopover.value.title).toBe('Updated Via Controller')
  })

  it('tooltip supports the computed + watchEffect + ref pattern for derived reactive values', async () => {
    let tooltipRef: ReturnType<ReturnType<typeof usePopover>['tooltip']> | undefined
    const title = ref('Hello')
    const TestComponent = defineComponent({
      setup() {
        const { tooltip } = usePopover()
        const derivedTitle = computed(() => title.value)
        const myTooltip = ref({ title: derivedTitle.value })
        watchEffect(() => {
          myTooltip.value.title = derivedTitle.value
        })
        tooltipRef = tooltip(myTooltip)
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    expect(tooltipRef?.get()?.value.props.title).toBe('Hello')

    title.value = 'World'
    await nextTick()

    expect(tooltipRef?.get()?.value.props.title).toBe('World')
  })

  it('takes options as a second argument, keeps them out of the store item, and persists until destroy', async () => {
    let popoverRef: ReturnType<ReturnType<typeof usePopover>['popover']> | undefined
    let popoverGet: ReturnType<typeof usePopover>['get'] | undefined
    const popoverId = 'lifecycle-popover'
    const TestComponent = defineComponent({
      setup() {
        const { popover, get } = usePopover()
        popoverGet = get
        popoverRef = popover(
          {
            id: popoverId,
            title: 'Lifecycle Popover',
          },
          { resolveOnHide: true },
        )
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    expect(popoverRef?.get()?.value).not.toHaveProperty('options')
    expect(popoverRef?.get()?.value.props).not.toHaveProperty('options')

    popoverRef?.hide()
    await nextTick()
    expect(popoverGet?.(popoverId)?.tooltip).toBe(false)

    await popoverRef?.destroy()
    expect(popoverGet?.(popoverId)).toBeNull()
  })

  it('a pending show() of a popover replaced before it mounted resolves with dispose', async () => {
    let results: Promise<{ trigger: string | null }>[] = []
    const TestComponent = defineComponent({
      setup() {
        const { popover } = usePopover()
        const first = popover({ id: 'replaced-early' })
        const pending = first.show()
        const second = popover({ id: 'replaced-early' })
        results = [pending, first.show(), second.show()]
        return () => h('div')
      },
    })
    const wrapper = mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    const waiting = Symbol('waiting')
    const settled = await Promise.all(
      results.map((result) =>
        Promise.race([
          result.then(({ trigger }) => trigger),
          new Promise((resolve) => setTimeout(resolve, 50, waiting)),
        ]),
      ),
    )
    expect(settled).toEqual(['dispose', 'dispose', waiting])
    wrapper.unmount()
  })

  it('a pending show() of a tooltip replaced before it mounted resolves with dispose', async () => {
    let results: Promise<{ trigger: string | null }>[] = []
    const TestComponent = defineComponent({
      setup() {
        const { tooltip } = usePopover()
        const first = tooltip({ id: 'replaced-early' })
        const pending = first.show()
        const second = tooltip({ id: 'replaced-early' })
        results = [pending, first.show(), second.show()]
        return () => h('div')
      },
    })
    const wrapper = mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    const waiting = Symbol('waiting')
    const settled = await Promise.all(
      results.map((result) =>
        Promise.race([
          result.then(({ trigger }) => trigger),
          new Promise((resolve) => setTimeout(resolve, 50, waiting)),
        ]),
      ),
    )
    expect(settled).toEqual(['dispose', 'dispose', waiting])
    wrapper.unmount()
  })
})
