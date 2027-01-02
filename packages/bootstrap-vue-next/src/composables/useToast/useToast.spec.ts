import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { computed, defineComponent, h, nextTick, onMounted, ref, watchEffect } from 'vue'
import { mount } from '@vue/test-utils'
import BAlert from '../../components/BAlert/BAlert.vue'
import BApp from '../../components/BApp/BApp.vue'
import BOrchestrator from '../../components/BApp/BOrchestrator.vue'
import BCollapse from '../../components/BCollapse/BCollapse.vue'
import BToast from '../../components/BToast/BToast.vue'
import type { BvTriggerableEvent } from '../../utils'
import { orchestratorPlugin } from '../../plugins/orchestrator'
import { useToast } from './index'

// BOrchestrator binds the create payload's `onHide` on the component and re-invokes it from its
// own `@hide` handler, so an orchestrated toast reports the same event object twice. Compare
// events by identity to count hide cycles rather than listener calls
const uniqueEvents = (events: readonly BvTriggerableEvent[]) => [...new Set(events)]

/** The controller's internal state: the toast's own state machine, not a copy in the store */
const stateOf = (controller: unknown) => (controller as { state?: string } | undefined)?.state

describe('useToast', () => {
  it('create accepts a plain object and reads back the initial props', async () => {
    let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
    const TestComponent = defineComponent({
      setup() {
        const { create } = useToast()
        toastRef = create({ title: 'Plain Object Title' })
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    expect(toastRef?.get()?.value.props.title).toBe('Plain Object Title')
  })

  it('create accepts a ref and stays reactive both ways (external ref -> internal state)', async () => {
    let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
    const myToast = ref({ title: 'Initial Title' })
    const TestComponent = defineComponent({
      setup() {
        const { create } = useToast()
        toastRef = create(myToast)
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    expect(toastRef?.get()?.value.props.title).toBe('Initial Title')

    myToast.value = { ...myToast.value, title: 'Updated From External Ref' }
    await nextTick()

    expect(toastRef?.get()?.value.props.title).toBe('Updated From External Ref')
  })

  it('create accepts a ref and stays reactive both ways (controller.set -> external ref)', async () => {
    let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
    const myToast = ref({ title: 'Initial Title' })
    const TestComponent = defineComponent({
      setup() {
        const { create } = useToast()
        toastRef = create(myToast)
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    toastRef?.set({ title: 'Updated Via Controller' })
    await nextTick()

    expect(myToast.value.title).toBe('Updated Via Controller')
  })

  it('supports the computed + watchEffect + ref pattern for derived reactive values', async () => {
    let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
    const title = ref('Hello')
    const TestComponent = defineComponent({
      setup() {
        const { create } = useToast()
        const derivedTitle = computed(() => title.value)
        const myToast = ref({ title: derivedTitle.value })
        watchEffect(() => {
          myToast.value.title = derivedTitle.value
        })
        toastRef = create(myToast)
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    expect(toastRef?.get()?.value.props.title).toBe('Hello')

    title.value = 'World'
    await nextTick()

    expect(toastRef?.get()?.value.props.title).toBe('World')
  })

  it('preserves numeric modelValue when show is called immediately after create', async () => {
    let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
    const TestComponent = defineComponent({
      setup() {
        const { create } = useToast()
        toastRef = create({ title: 'Countdown Toast', modelValue: 10000 })
        void toastRef.show()
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    expect(toastRef?.get()?.value.props.modelValue).toBe(10000)
    toastRef?.hide('test')
  })

  it('keeps instances in the store after hide and removes them only on destroy', async () => {
    let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
    let toastGet: ReturnType<typeof useToast>['get'] | undefined
    const toastId = 'lifecycle-toast'
    const TestComponent = defineComponent({
      setup() {
        const { create, get } = useToast()
        toastGet = get
        toastRef = create({ id: toastId, title: 'Lifecycle Toast' })
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    expect(toastGet?.(toastId)).not.toBeNull()

    toastRef?.hide()
    await nextTick()
    expect(toastGet?.(toastId)).not.toBeNull()

    await toastRef?.destroy()
    expect(toastGet?.(toastId)).toBeNull()
  })

  describe('hide', () => {
    it('hides a toast by id and passes the trigger along', async () => {
      const hideEvents: BvTriggerableEvent[] = []
      let toastHide: ReturnType<typeof useToast>['hide'] | undefined
      const TestComponent = defineComponent({
        setup() {
          const { create, hide } = useToast()
          toastHide = hide
          create({
            id: 'hide-by-id',
            title: 'Hide By Id',
            modelValue: true,
            onHide: (e: BvTriggerableEvent) => {
              hideEvents.push(e)
            },
          })
          return () => h('div')
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      toastHide?.('clear', 'hide-by-id')
      await nextTick()

      expect(uniqueEvents(hideEvents)).toHaveLength(1)
      expect(hideEvents[0].trigger).toBe('clear')
    })

    it('hides a toast created without an id through its store entry', async () => {
      let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
      let toastHide: ReturnType<typeof useToast>['hide'] | undefined
      const TestComponent = defineComponent({
        setup() {
          const { create, hide } = useToast()
          toastHide = hide
          toastRef = create({ title: 'Symbol Keyed Toast', modelValue: true })
          return () => h('div')
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      await vi.waitFor(() => expect(stateOf(toastRef)).toBe('shown'))

      toastHide?.('clear', toastRef?.id)

      await vi.waitFor(() => expect(stateOf(toastRef)).toBe('hidden'))
    })

    it('hides a toast declared in a template', async () => {
      const hideEvents: BvTriggerableEvent[] = []
      let toastHide: ReturnType<typeof useToast>['hide'] | undefined
      const TestComponent = defineComponent({
        setup() {
          const { hide } = useToast()
          toastHide = hide
          return () =>
            h(BToast, {
              id: 'template-toast',
              modelValue: true,
              title: 'Template Toast',
              onHide: (e: BvTriggerableEvent) => {
                hideEvents.push(e)
              },
            })
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      toastHide?.('clear', 'template-toast')
      await nextTick()

      expect(hideEvents).toHaveLength(1)
      expect(hideEvents[0].trigger).toBe('clear')
    })

    it('leaves other show/hide components that share the id alone', async () => {
      const collapseHideEvents: BvTriggerableEvent[] = []
      let toastHide: ReturnType<typeof useToast>['hide'] | undefined
      const TestComponent = defineComponent({
        setup() {
          const { hide } = useToast()
          toastHide = hide
          return () =>
            h(BCollapse, {
              id: 'shared-id',
              modelValue: true,
              onHide: (e: BvTriggerableEvent) => {
                collapseHideEvents.push(e)
              },
            })
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      toastHide?.('clear', 'shared-id')
      await nextTick()

      expect(collapseHideEvents).toHaveLength(0)
    })

    it('hides the toast, not the component that shares its id', async () => {
      const hideEvents: BvTriggerableEvent[] = []
      const collapseHideEvents: BvTriggerableEvent[] = []
      let toastHide: ReturnType<typeof useToast>['hide'] | undefined
      const TestComponent = defineComponent({
        setup() {
          const { create, hide } = useToast()
          toastHide = hide
          create({
            id: 'shared-id',
            title: 'Shared Id Toast',
            modelValue: true,
            onHide: (e: BvTriggerableEvent) => {
              hideEvents.push(e)
            },
          })
          return () =>
            h(BCollapse, {
              id: 'shared-id',
              modelValue: true,
              onHide: (e: BvTriggerableEvent) => {
                collapseHideEvents.push(e)
              },
            })
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      toastHide?.('clear', 'shared-id')
      await nextTick()

      expect(uniqueEvents(hideEvents)).toHaveLength(1)
      expect(hideEvents[0].trigger).toBe('clear')
      expect(collapseHideEvents).toHaveLength(0)
    })

    it('does nothing when no toast matches the id', async () => {
      let toastHide: ReturnType<typeof useToast>['hide'] | undefined
      const TestComponent = defineComponent({
        setup() {
          const { hide } = useToast()
          toastHide = hide
          return () => h('div')
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      expect(() => toastHide?.('clear', 'not-a-toast')).not.toThrow()
    })
  })

  describe('hideAll', () => {
    it('hides every toast in the store', async () => {
      const hideEvents: BvTriggerableEvent[] = []
      let toastHideAll: ReturnType<typeof useToast>['hideAll'] | undefined
      const TestComponent = defineComponent({
        setup() {
          const { create, hideAll } = useToast()
          toastHideAll = hideAll
          const onHide = (e: BvTriggerableEvent) => {
            hideEvents.push(e)
          }
          create({ id: 'hide-all-1', title: 'One', modelValue: true, onHide })
          create({ id: 'hide-all-2', title: 'Two', modelValue: true, onHide })
          return () => h('div')
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      toastHideAll?.('route-change')
      await nextTick()

      expect(uniqueEvents(hideEvents)).toHaveLength(2)
      expect(uniqueEvents(hideEvents).map((e) => e.trigger)).toEqual([
        'route-change',
        'route-change',
      ])
    })

    it('is what hide falls back to when no id is given', async () => {
      const hideEvents: BvTriggerableEvent[] = []
      let toastHide: ReturnType<typeof useToast>['hide'] | undefined
      const TestComponent = defineComponent({
        setup() {
          const { create, hide } = useToast()
          toastHide = hide
          const onHide = (e: BvTriggerableEvent) => {
            hideEvents.push(e)
          }
          create({ id: 'hide-no-id-1', title: 'One', modelValue: true, onHide })
          create({ id: 'hide-no-id-2', title: 'Two', modelValue: true, onHide })
          return () => h('div')
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      toastHide?.('route-change')
      await nextTick()

      expect(uniqueEvents(hideEvents)).toHaveLength(2)
    })

    it('hides toasts the orchestrator has not rendered yet', async () => {
      let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
      const TestComponent = defineComponent({
        setup() {
          const { create, hideAll } = useToast()
          toastRef = create({ id: 'not-rendered-yet', title: 'Pending Toast', modelValue: true })
          hideAll('route-change')
          return () => h('div')
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      expect(toastRef?.get()?.value.props.modelValue).toBe(false)
    })
  })

  it('closing another show/hide component of a custom component does not settle show()', async () => {
    const WithAlert = defineComponent({
      inheritAttrs: false,
      setup: (_, { attrs }) => {
        return () => [
          h(BAlert, {
            id: 'extra',
            body: 'alert',
            modelValue: true,
            dismissible: true,
            noTransition: true,
          }),
          h(BToast, attrs),
        ]
      },
    })
    let toast: ReturnType<ReturnType<typeof useToast>['create']> | undefined
    const TestComponent = defineComponent({
      setup() {
        toast = useToast().create({ title: 'toast' }, { component: WithAlert })
        return () => h('div')
      },
    })
    const wrapper = mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()
    const settled = vi.fn<(trigger: string | null) => void>()
    void toast?.show().then((result) => settled(result.trigger))
    await vi.waitFor(() => expect(stateOf(toast)).toBe('shown'))

    const alert = wrapper.getComponent(BAlert)
    await alert.get('.btn-close').trigger('click')
    await vi.waitFor(() => expect(alert.emitted('hidden')).toHaveLength(1))
    await nextTick()
    expect(settled).not.toHaveBeenCalled()

    toast?.hide('done')
    await vi.waitFor(() => expect(settled).toHaveBeenCalledWith('done'))
  })

  it('create({signal}) removes the toast when aborted, and an aborted one creates none', async () => {
    const scope = new AbortController()
    let api: ReturnType<typeof useToast> | undefined
    const TestComponent = defineComponent({
      setup() {
        api = useToast()
        api.create({ id: 'scoped', modelValue: true }, { signal: scope.signal })
        api.create({ id: 'late', modelValue: true }, { signal: AbortSignal.abort() })
        return () => h('div')
      },
    })
    const wrapper = mount(BApp, { slots: { default: () => h(TestComponent) } })
    await vi.waitFor(() => expect(wrapper.findAllComponents(BToast)).toHaveLength(1))
    expect(api?.list().map((toast) => toast.id)).toEqual(['scoped'])

    scope.abort()
    await vi.waitFor(() => expect(api?.list()).toHaveLength(0))
  })

  it('calls onHide and onHidden from create() once per hide', async () => {
    const onHide = vi.fn<(event: BvTriggerableEvent) => void>()
    const onHidden = vi.fn<(event: BvTriggerableEvent) => void>()
    let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
    const TestComponent = defineComponent({
      setup() {
        toastRef = useToast().create({ title: 'Once', onHide, onHidden })
        return () => h('div')
      },
    })
    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await nextTick()

    const shown = toastRef?.show()
    await vi.waitFor(() => expect(stateOf(toastRef)).toBe('shown'))
    toastRef?.hide('done')
    await shown
    expect(onHide).toHaveBeenCalledOnce()
    expect(onHidden).toHaveBeenCalledOnce()
  })

  it('counts down again when a toast that timed out is shown again', async () => {
    let toastRef: ReturnType<ReturnType<typeof useToast>['create']> | undefined
    const TestComponent = defineComponent({
      setup() {
        const { create } = useToast()
        toastRef = create({ title: 'Countdown Toast', modelValue: 100, noAnimation: true })
        return () => h('div')
      },
    })

    mount(BApp, { slots: { default: () => h(TestComponent) } })
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(stateOf(toastRef)).toBe('hidden')

    const shown = toastRef?.show()
    expect(stateOf(toastRef)).toBe('showing')
    // Timed out again: the countdown was put back
    expect((await shown)?.eventType).toBe('hidden')
    expect(stateOf(toastRef)).toBe('hidden')
    // The store keeps the countdown the toast was created with
    expect(toastRef?.get()?.value.props.modelValue).toBe(100)
  })

  describe('dismissal before the orchestrator renders the toast', () => {
    it('settles show()', async () => {
      let dismissed: Promise<unknown> | undefined
      const TestComponent = defineComponent({
        setup() {
          const { create, hide } = useToast()
          // BApp is the parent, so this runs before the orchestrator gets to render the toast
          onMounted(() => {
            dismissed = create({ id: 'dismissed-early', modelValue: true }).show()
            hide('route-change', 'dismissed-early')
          })
          return () => h('div')
        },
      })

      mount(BApp, { slots: { default: () => h(TestComponent) } })
      await nextTick()

      let settled = false
      void dismissed?.then(() => {
        settled = true
      })
      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(settled).toBe(true)
    })

    /** Creates a toast and runs `act` before the orchestrator gets to render it */
    const beforeRender = async (
      props: Parameters<ReturnType<typeof useToast>['create']>[0],
      act: (
        api: ReturnType<typeof useToast>,
        toast: ReturnType<ReturnType<typeof useToast>['create']>,
      ) => void,
    ) => {
      const TestComponent = defineComponent({
        setup() {
          const api = useToast()
          onMounted(() => act(api, api.create(props)))
          return () => h('div')
        },
      })
      const wrapper = mount(BApp, { slots: { default: () => h(TestComponent) } })
      await vi.waitFor(() => expect(wrapper.findComponent(BToast).exists()).toBe(true))
      await new Promise((resolve) => setTimeout(resolve, 20))
      return wrapper
    }

    it('hide(trigger, id) keeps the trigger, in the result and in onHidden', async () => {
      const onHidden = vi.fn<(event: BvTriggerableEvent) => void>()
      let shown: Promise<BvTriggerableEvent> | undefined
      const wrapper = await beforeRender({ id: 'early', onHidden }, ({ hide }, toast) => {
        shown = toast.show()
        hide('route-change', 'early')
      })
      expect((await shown)?.trigger).toBe('route-change')
      expect(onHidden).toHaveBeenCalledTimes(1)
      expect(onHidden.mock.calls[0]?.[0]).toMatchObject({
        eventType: 'hidden',
        trigger: 'route-change',
        componentId: 'early',
      })
      // It never shows
      expect(wrapper.find('.toast').exists()).toBe(false)
    })

    it('calls onHidden for a toast its modelValue would have shown', async () => {
      const onHidden = vi.fn<(event: BvTriggerableEvent) => void>()
      await beforeRender({ modelValue: 5000, onHidden }, ({ hideAll }) => hideAll('logout'))
      expect(onHidden.mock.calls.map(([event]) => event.trigger)).toEqual(['logout'])
    })

    it('does not call onHidden for a toast that was not going to show', async () => {
      const onHidden = vi.fn<(event: BvTriggerableEvent) => void>()
      await beforeRender({ onHidden }, ({ hideAll }) => hideAll('logout'))
      expect(onHidden).not.toHaveBeenCalled()
    })

    it('onHidden can show the toast again', async () => {
      let toast: ReturnType<ReturnType<typeof useToast>['create']> | undefined
      const onHidden = vi.fn<() => void>(() => {
        if (onHidden.mock.calls.length === 1) void toast?.show()
      })
      const wrapper = await beforeRender({ onHidden }, (_, created) => {
        toast = created
        void toast.show()
        toast.hide('early')
      })
      expect(onHidden).toHaveBeenCalledTimes(1)
      expect(wrapper.find('.toast').exists()).toBe(true)
    })
  })

  describe('create before any orchestrator mounts', () => {
    // Restore even when a test fails partway, so its console spy can't leak into the next test
    afterEach(() => {
      vi.restoreAllMocks()
    })

    // The plugin provides the registry without rendering an orchestrator, so the host decides when
    // one mounts. That is the window a router guard running before the app's first render hits
    const mountWithoutOrchestrator = (setup: () => void) => {
      const showOrchestrator = ref(false)
      const Host = defineComponent({
        setup() {
          setup()
          return () => h('div', [showOrchestrator.value ? h(BOrchestrator) : null])
        },
      })
      const wrapper = mount(Host, {
        global: { plugins: [orchestratorPlugin] },
        attachTo: document.body,
      })
      return { wrapper, showOrchestrator }
    }
    const isPreMountWarning = (args: unknown[]) =>
      String(args[1]).includes('before any BOrchestrator')
    // The warning fires once per module instance, so tests that count it need their own copy of
    // useToast. The plugin and BApp are imported alongside it so they share its injection keys
    const importFresh = async () => {
      vi.resetModules()
      const [{ useToast }, { orchestratorPlugin }, { default: BApp }] = await Promise.all([
        import('./index'),
        import('../../plugins/orchestrator'),
        import('../../components/BApp/BApp.vue'),
      ])
      return { useToast, orchestratorPlugin, BApp }
    }

    it('does not throw, and renders the toast once an orchestrator mounts', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      const { wrapper, showOrchestrator } = mountWithoutOrchestrator(() => {
        const { create } = useToast()
        expect(() => create({ id: 'early', body: 'early body', modelValue: true })).not.toThrow()
      })
      await nextTick()
      expect(document.body.textContent).not.toContain('early body')

      showOrchestrator.value = true
      await nextTick()
      await nextTick()

      expect(document.body.textContent).toContain('early body')
      wrapper.unmount()
    })

    it('warns only once, even across apps', async () => {
      const fresh = await importFresh()
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      // Each mount is its own app with its own registry, as each request is on an SSR server
      const mountApp = () =>
        mount(
          defineComponent({
            setup() {
              const { create } = fresh.useToast()
              create({ body: 'first' })
              create({ body: 'second' })
              return () => h('div')
            },
          }),
          { global: { plugins: [fresh.orchestratorPlugin] } },
        )
      const first = mountApp()
      const second = mountApp()

      const preMountWarnings = warnSpy.mock.calls.filter(isPreMountWarning)
      expect(preMountWarnings).toHaveLength(1)
      expect(preMountWarnings[0]?.[0]).toBe('[BootstrapVueNext:useToast]')
      first.unmount()
      second.unmount()
    })

    it('does not warn once an orchestrator has mounted', async () => {
      const fresh = await importFresh()
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const TestComponent = defineComponent({
        setup() {
          fresh.useToast().create({ body: 'after mount' })
          return () => h('div')
        },
      })
      mount(fresh.BApp, { slots: { default: () => h(TestComponent) } })

      expect(warnSpy.mock.calls.some(isPreMountWarning)).toBe(false)
    })

    it('settles show() and destroy() for a toast hidden before an orchestrator mounts', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      let toast: ReturnType<typeof useToast> | undefined
      let dismissed: Promise<unknown> | undefined
      const { wrapper, showOrchestrator } = mountWithoutOrchestrator(() => {
        toast = useToast()
        dismissed = toast
          .create({ id: 'never-shown', body: 'never shown', modelValue: true })
          .show()
      })

      toast?.hide('route-change', 'never-shown')

      let disposed = false
      void dismissed?.then(async (event) => {
        await (event as { [Symbol.asyncDispose]: () => Promise<void> })[Symbol.asyncDispose]()
        disposed = true
      })
      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(disposed).toBe(true)
      expect(toast?.list()).toHaveLength(0)

      showOrchestrator.value = true
      await nextTick()
      expect(document.body.textContent).not.toContain('never shown')
      wrapper.unmount()
    })
  })

  describe('two toasts created with the same id', () => {
    it('the second replaces the first, and destroying the first leaves it alone', async () => {
      let toast: ReturnType<typeof useToast> | undefined
      const TestComponent = defineComponent({
        setup() {
          toast = useToast()
          return () => h('div')
        },
      })
      const wrapper = mount(BApp, {
        slots: { default: () => h(TestComponent) },
        attachTo: document.body,
      })
      const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

      const first = toast?.create({ id: 'saved', body: 'first body', noTransition: true })
      const firstResult = first?.show()
      await settle()
      expect(document.body.textContent).toContain('first body')

      const second = toast?.create({ id: 'saved', body: 'second body', noTransition: true })
      const secondResult = second?.show()
      await settle()
      expect((await firstResult)?.trigger).toBe('dispose')
      expect(stateOf(second)).toBe('shown')
      expect(document.body.textContent).toContain('second body')
      expect(document.body.textContent).not.toContain('first body')

      await first?.destroy()
      await settle()
      expect(toast?.list()).toHaveLength(1)
      expect(stateOf(second)).toBe('shown')
      expect(document.body.textContent).toContain('second body')

      second?.hide('close')
      expect((await secondResult)?.trigger).toBe('close')
      wrapper.unmount()
    })
  })

  it('a pending show() of a toast replaced before it mounted resolves with dispose', async () => {
    let results: Promise<{ trigger: string | null }>[] = []
    const TestComponent = defineComponent({
      setup() {
        const { create } = useToast()
        const first = create({ id: 'replaced-early' })
        const pending = first.show()
        const second = create({ id: 'replaced-early' })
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
