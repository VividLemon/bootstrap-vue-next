/**
 * What consumers can reach of the orchestrator store: `useToast()` / `usePopover()` hand out
 * read-only handles (`get`, `list`), `useOrchestratorRegistry()` a read-only store, and the
 * composables read their input through a `shallowRef`
 */
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { computed, defineComponent, h, isProxy, nextTick, reactive, ref, watch } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import BApp from '../../components/BApp/BApp.vue'
import { useToast } from '../useToast'
import { usePopover } from '../usePopover'
import { useDialog } from '../useDialog'
import { useOrchestratorRegistry } from './index'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.restoreAllMocks()
})

const mountWith = (setup: () => void) => {
  const TestComponent = defineComponent({
    setup() {
      setup()
      return () => h('div')
    },
  })
  return mount(BApp, { slots: { default: () => h(TestComponent) } })
}

describe('useToast get / list', () => {
  it('no longer returns the store', () => {
    let toast: ReturnType<typeof useToast> | undefined
    mountWith(() => {
      toast = useToast()
    })
    expect(toast).not.toHaveProperty('store')
  })

  it('finds created toasts by id and lists them reactively', async () => {
    let toast: ReturnType<typeof useToast> | undefined
    let count: { value: number } | undefined
    mountWith(() => {
      toast = useToast()
      count = computed(() => toast!.list().length)
    })
    expect(count?.value).toBe(0)

    const first = toast!.create({ id: 'first', title: 'First' })
    toast!.create({ title: 'No id' })
    await nextTick()

    expect(count?.value).toBe(2)
    expect(toast!.get('first')?.props.title).toBe('First')
    expect(toast!.get('missing')).toBeNull()
    expect(toast!.list().map((handle) => handle.props.title)).toEqual(['First', 'No id'])

    await first.destroy()
    expect(count?.value).toBe(1)
    expect(toast!.get('first')).toBeNull()
  })

  it('hands out read-only props, changed only through the controller', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let toast: ReturnType<typeof useToast> | undefined
    mountWith(() => {
      toast = useToast()
    })
    const controller = toast!.create({ id: 'ro', title: 'Before' })
    const handle = toast!.get('ro')!

    ;(handle.props as { title?: string }).title = 'Mutated'
    expect(handle.props.title).toBe('Before')
    expect(controller.get()?.value.props.title).toBe('Before')
    expect(warnSpy).toHaveBeenCalled()

    controller.set({ title: 'After' })
    expect(handle.props.title).toBe('After')
  })

  // `list()` tracks which toasts exist, not their props: building a handle must not read the item.
  // Otherwise every `set()` would run these watchers, and one that calls `set()` would loop
  it('does not run a watcher of list() again when a toast changes', async () => {
    let toast: ReturnType<typeof useToast> | undefined
    const onList = vi.fn<(count: number) => void>()
    mountWith(() => {
      toast = useToast()
      const status = toast.create({ id: 'status', title: 'Status' })
      watch(
        () => toast!.list(),
        (toasts) => {
          onList(toasts.length)
          status.set({ body: `${toasts.length} toasts` })
        },
      )
    })

    toast!.create({ id: 'other', title: 'Other' })
    await nextTick()
    await nextTick()
    expect(onList).toHaveBeenCalledTimes(1)
    expect(toast!.get('status')?.props.body).toBe('2 toasts')

    toast!.get('other')!.hide()
    expect(onList).toHaveBeenCalledTimes(1)
  })

  it('shows and hides through a handle taken before the toast mounted, and after a remount', async () => {
    let toast: ReturnType<typeof useToast> | undefined
    const wrapper = mountWith(() => {
      toast = useToast()
    })
    const controller = toast!.create({ id: 'early', body: 'early', noFade: true })
    const handle = toast!.get('early')!
    const expectState = (state: string) =>
      vi.waitFor(() => expect(controller as { state?: string }).toHaveProperty('state', state))

    handle.show()
    await expectState('shown')
    handle.hide()
    await expectState('hidden')

    await wrapper.setProps({ noOrchestrator: true })
    await wrapper.setProps({ noOrchestrator: false })
    handle.show()
    await expectState('shown')
    handle.hide()
    await expectState('hidden')
  })

  it('shows and hides through the handle', async () => {
    let toast: ReturnType<typeof useToast> | undefined
    mountWith(() => {
      toast = useToast()
    })
    const controller = toast!.create({ id: 'via-handle', body: 'via handle', noFade: true })
    await nextTick()

    toast!.get('via-handle')!.show()
    await vi.waitFor(() =>
      expect(controller as { state?: string }).toHaveProperty('state', 'shown'),
    )
    toast!.get('via-handle')!.hide('handle')
    await vi.waitFor(() =>
      expect(controller as { state?: string }).toHaveProperty('state', 'hidden'),
    )
  })
})

describe('usePopover get / list', () => {
  it('no longer returns the store, and tells popovers from tooltips', async () => {
    let popovers: ReturnType<typeof usePopover> | undefined
    mountWith(() => {
      popovers = usePopover()
    })
    await nextTick()
    expect(popovers).not.toHaveProperty('store')

    popovers!.popover({ id: 'pop', title: 'Pop' })
    popovers!.tooltip({ id: 'tip', title: 'Tip' })

    expect(popovers!.get('pop')?.tooltip).toBe(false)
    expect(popovers!.get('tip')?.tooltip).toBe(true)
    expect(popovers!.get('tip')?.props.title).toBe('Tip')
    expect(popovers!.get('missing')).toBeNull()
    expect(popovers!.list().map((handle) => handle.id)).toEqual(['pop', 'tip'])
  })
})

describe('useOrchestratorRegistry', () => {
  it('returns a read-only store', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let registry: ReturnType<typeof useOrchestratorRegistry> | undefined
    let toast: ReturnType<typeof useToast> | undefined
    mountWith(() => {
      registry = useOrchestratorRegistry()
      toast = useToast()
    })
    toast!.create({ id: 'kept', title: 'Kept' })

    const toasts = registry!.store.value.toast as unknown as Map<string, unknown>
    expect(toasts.size).toBe(1)
    toasts.delete('kept')
    toasts.clear()
    expect(registry!.store.value.toast.size).toBe(1)
    expect(toast!.get('kept')).not.toBeNull()
    expect(warnSpy).toHaveBeenCalled()
  })
})

describe('create() input', () => {
  it('reads a plain object without making it deeply reactive', () => {
    let toast: ReturnType<typeof useToast> | undefined
    let dialog: ReturnType<typeof useDialog> | undefined
    mountWith(() => {
      toast = useToast()
      dialog = useDialog()
    })
    const nested = { color: 'red' }
    const items = [
      toast!.create({ title: 'T', style: nested } as never),
      dialog!.create({ title: 'D', style: nested } as never),
    ]
    for (const controller of items) {
      const style = (controller.get()?.value.props as { style?: unknown } | undefined)?.style
      expect(style).toBe(nested)
      expect(isProxy(style)).toBe(false)
    }
  })

  it('binds a ref both ways', async () => {
    let toast: ReturnType<typeof useToast> | undefined
    mountWith(() => {
      toast = useToast()
    })
    const input = ref({ title: 'One' })
    const controller = toast!.create(input)

    input.value = { title: 'Two' }
    expect(controller.get()?.value.props.title).toBe('Two')

    controller.set({ title: 'Three' })
    expect(input.value.title).toBe('Three')

    input.value = { title: 'Four' }
    expect(controller.get()?.value.props.title).toBe('Four')

    // A ref is deep, so editing its value in place is tracked too
    input.value.title = 'Five'
    expect(controller.get()?.value.props.title).toBe('Five')
  })

  it('reads a reactive() object until the first change made from inside', () => {
    let toast: ReturnType<typeof useToast> | undefined
    mountWith(() => {
      toast = useToast()
    })
    const input = reactive({ title: 'One' })
    const controller = toast!.create(input)

    input.title = 'Two'
    expect(controller.get()?.value.props.title).toBe('Two')

    // The setter replaces the value: the caller's object is no longer read, nor written
    controller.set({ title: 'Three' })
    expect(input.title).toBe('Two')
    input.title = 'Four'
    expect(controller.get()?.value.props.title).toBe('Three')
  })
})
