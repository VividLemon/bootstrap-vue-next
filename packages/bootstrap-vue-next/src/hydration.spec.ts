import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import {
  type Component,
  createSSRApp,
  defineComponent,
  Fragment,
  h,
  nextTick,
  ref,
  type VNode,
} from 'vue'
import { renderToString, type SSRContext } from 'vue/server-renderer'
import * as Components from './components'
import { componentsWithExternalPath, type ComponentType } from './types/BootstrapVueOptions'
import { createBootstrap } from './plugins/createBootstrap'
import { getSafeWindow } from './utils/dom'

/**
 * Hydration smoke test: every component, with default props, renders on the server and hydrates
 * on the client without a hydration warning.
 *
 * Server: `createSSRApp` + Vue's `renderToString(app, ssrContext)`. (Vue Test Utils'
 * `renderToString` passes no SSR context, so teleported content would be lost and every
 * teleporting component would mismatch against an empty target.) While it runs, `window` and
 * `document` are removed, so code that goes through `getSafeWindow()` / `getSafeDocument()` takes
 * its server branch. Values captured when a module loads (VueUse's `defaultWindow`) still see the
 * test DOM.
 *
 * Client: the HTML goes into the document (teleports into their targets, as Nuxt does), then
 * `createSSRApp(...).mount()` hydrates it. Development builds report each mismatch with the node
 * and the reason.
 */

type Render = (component: Component) => VNode

const content = () => 'Content'

/** The component inside `parent` (with the parent's own content around it, if any) */
const inside =
  (parent: Component, parentProps: Record<string, unknown> = {}): Render =>
  (component) =>
    h(parent, parentProps, () => h(component, null, content))

/** Table parts need a valid table around them: the HTML parser drops a `<tr>` outside a table */
const inTable =
  (...wrappers: Component[]): Render =>
  (component) =>
    h(Components.BTableSimple, null, () =>
      wrappers.reduceRight<() => VNode>(
        (child, wrapper) => () => h(wrapper, null, child),
        () => h(component, null, content),
      )(),
    )

// How to render the components that only make sense inside a parent. Everything else renders on
// its own with a default slot
const renders: Partial<Record<ComponentType, Render>> = {
  BAccordionItem: inside(Components.BAccordion),
  BBreadcrumbItem: inside(Components.BBreadcrumb),
  BBreadcrumbDivider: inside(Components.BBreadcrumb),
  BCarouselSlide: inside(Components.BCarousel),
  BFormSelectOption: inside(Components.BFormSelect),
  BFormSelectOptionGroup: inside(Components.BFormSelect),
  BListGroupItem: inside(Components.BListGroup),
  BMenuDivider: inside(Components.BMenu),
  BMenuHeader: inside(Components.BMenu),
  BMenuItem: inside(Components.BMenu),
  BMenuText: inside(Components.BMenu),
  BSubmenu: inside(Components.BMenu),
  BNavForm: inside(Components.BNav),
  BNavItem: inside(Components.BNav),
  BNavItemMenu: inside(Components.BNav),
  BNavText: inside(Components.BNav),
  BNavbarBrand: inside(Components.BNavbar),
  BNavbarNav: inside(Components.BNavbar),
  BNavbarDrawer: inside(Components.BNavbar),
  BNavbarToggle: inside(Components.BNavbar),
  BProgressBar: inside(Components.BProgress),
  BTab: inside(Components.BTabs),
  BTbody: inTable(),
  BTfoot: inTable(),
  BThead: inTable(),
  BTr: inTable(Components.BTbody),
  BTd: inTable(Components.BTbody, Components.BTr),
  BTh: inTable(Components.BThead, Components.BTr),
}

// Not rendered by users directly: BApp renders it
const skipped = new Set<ComponentType>(['BOrchestrator'])

// Real mismatches, not yet fixed. These run with `it.fails`, so a fix turns them red until the
// entry is removed
const knownIssues: Partial<Record<ComponentType, string>> = {}

const hydrate = async (render: () => VNode) => {
  const Root = defineComponent({ render })

  const server = createSSRApp(Root).use(createBootstrap())
  const ssrContext: SSRContext = {}
  vi.stubGlobal('window', undefined)
  vi.stubGlobal('document', undefined)
  let html: string
  try {
    html = await renderToString(server, ssrContext)
  } finally {
    vi.unstubAllGlobals()
  }

  const container = document.createElement('div')
  container.innerHTML = html
  document.body.append(container)
  for (const [target, teleported] of Object.entries(ssrContext.teleports ?? {})) {
    document.querySelector(target)?.insertAdjacentHTML('beforeend', teleported)
  }

  const warnings: string[] = []
  const client = createSSRApp(Root).use(createBootstrap())
  client.config.warnHandler = (msg) => warnings.push(msg)
  // Vue also logs "Hydration completed but contains mismatches." through console.error
  const errorSpy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    warnings.push(args.map(String).join(' '))
  })
  try {
    client.mount(container)
  } finally {
    errorSpy.mockRestore()
  }
  return { client, warnings, html }
}

const apps: { unmount: () => void }[] = []
afterEach(() => {
  apps.splice(0).forEach((app) => app.unmount())
  document.body.innerHTML = ''
})

const hydrationWarnings = (warnings: readonly string[]) =>
  warnings.filter((warning) => /hydrat|mismatch/i.test(warning))

describe('hydration harness', () => {
  it('reports a mismatch when the server and client render differently', async () => {
    const { client, warnings } = await hydrate(() =>
      h('span', getSafeWindow() ? 'client' : 'server'),
    )
    apps.push(client)
    expect(hydrationWarnings(warnings)).not.toEqual([])
  })
})

describe('hydration with default props', () => {
  const names = (Object.keys(componentsWithExternalPath) as ComponentType[]).filter(
    (name) => !skipped.has(name) && !knownIssues[name],
  )

  it.each(names)('%s hydrates without a mismatch', async (name) => {
    expect(await hydrationWarningsFor(name)).toEqual([])
  })

  it.fails.each(Object.keys(knownIssues) as ComponentType[])(
    '%s hydrates without a mismatch (known issue)',
    async (name) => {
      expect(await hydrationWarningsFor(name)).toEqual([])
    },
  )
})

describe('hydration with a URL hash', () => {
  afterEach(() => window.history.replaceState(null, '', '#'))

  it('BTabs / BCollapse `hash` hydrate without a mismatch, then open the hash target', async () => {
    window.history.replaceState(null, '', '#two')
    const { client, warnings } = await hydrate(() =>
      h('div', [
        h(Components.BTabs, { hash: true }, () => [
          h(Components.BTab, { id: 'one', title: 'One' }, content),
          h(Components.BTab, { id: 'two', title: 'Two' }, content),
        ]),
        h(Components.BCollapse, { id: 'two-details', hash: true, noTransition: true }, content),
      ]),
    )
    apps.push(client)
    expect(hydrationWarnings(warnings)).toEqual([])
    // The hash is read after mount: the first client render matched the server, then it opens
    await nextTick()
    await nextTick()
    expect(document.getElementById('two')?.classList.contains('active')).toBe(true)
    expect(document.getElementById('one')?.classList.contains('active')).toBe(false)
  })
})

describe('BNavOverflow first paint', () => {
  it('renders no overflow on the server, hydrates without a mismatch, then measures', async () => {
    const { client, warnings, html } = await hydrate(() =>
      h(Components.BNavOverflow, null, () =>
        h(Components.BNav, { pills: true }, () => [
          h(Components.BNavItem, { active: true, keep: true }, () => 'Home'),
          h(Components.BNavItem, null, () => 'Two'),
          h(Components.BNavItemMenu, { text: 'Menu' }, () =>
            h(Components.BMenuItem, null, () => 'Item'),
          ),
        ]),
      ),
    )
    apps.push(client)
    expect(hydrationWarnings(warnings)).toEqual([])
    // v6's CSS hides the nav until `.nav-overflow-initialized`, so the server shows no item in a
    // state the client has not measured
    expect(html).toContain('class="nav-overflow"')
    expect(html).not.toContain('nav-overflow-initialized')
    expect(html).not.toContain('data-bs-nav-overflow')
    expect(html).not.toContain('nav-overflow-item')
    await nextTick()
    await nextTick()
    expect(document.querySelector('.nav-overflow')?.classList).toContain('nav-overflow-initialized')
  })
})

describe('BTabs first paint', () => {
  /** The server HTML, parsed */
  const parse = (html: string) => {
    const template = document.createElement('template')
    template.innerHTML = html
    return template.content
  }
  const texts = (root: ParentNode, selector: string) =>
    [...root.querySelectorAll(selector)].map((node) => node.textContent?.trim())

  const WrappedTab = defineComponent({
    props: { title: { type: String, default: '' } },
    setup:
      (props, { slots }) =>
      () =>
        h(Components.BTab, { title: props.title }, slots),
  })

  it.each([
    [
      'no ids, no model',
      {},
      () => [
        h(Components.BTab, { title: 'A' }, () => 'A'),
        h(Components.BTab, { title: 'B' }, () => 'B'),
      ],
      'A',
    ],
    [
      '`v-model` names the second tab',
      { modelValue: 'b' },
      () => [
        h(Components.BTab, { id: 'a', title: 'A' }, () => 'A'),
        h(Components.BTab, { id: 'b', title: 'B' }, () => 'B'),
      ],
      'B',
    ],
    [
      'wrapped tabs',
      {},
      () => [h(WrappedTab, { title: 'A' }, () => 'A'), h(WrappedTab, { title: 'B' }, () => 'B')],
      'A',
    ],
  ] as const)(
    '%s: the server renders the active pane, and it hydrates without a mismatch',
    async (_, props, tabs, active) => {
      const { client, warnings, html } = await hydrate(() => h(Components.BTabs, props, tabs))
      apps.push(client)
      expect(hydrationWarnings(warnings)).toEqual([])
      // The server renders the panes (the active one, no empty pane); the tab buttons need the tabs
      // to have registered, so they come with the client
      const server = parse(html)
      expect(texts(server, '.tab-pane.active')).toEqual([active])
      expect(server.querySelectorAll('.tab-pane')).toHaveLength(2)
      await nextTick()
      await nextTick()
      expect(texts(document, '.tab-pane.active')).toEqual([active])
      expect(texts(document, '.nav-link.active')).toEqual([active])
      for (const button of document.querySelectorAll('.nav-link')) {
        const pane = document.getElementById(button.getAttribute('aria-controls') ?? '')
        expect(pane?.getAttribute('aria-labelledby')).toBe(button.id)
      }
    },
  )
})

describe('BTabs written order', () => {
  it('keeps the order of the server panes on hydration, then follows a replaced list', async () => {
    const keys = ref(['a', 'b', 'c'])
    const updates: unknown[] = []
    const { client, warnings, html } = await hydrate(() =>
      h(
        Components.BTabs,
        { modelValue: 'b', 'onUpdate:modelValue': (key: unknown) => updates.push(key) },
        () =>
          keys.value.map((key) =>
            h(Components.BTab, { key, value: key, title: key, onClick: () => {} }, () => key),
          ),
      ),
    )
    apps.push(client)
    expect(hydrationWarnings(warnings)).toEqual([])
    const texts = (selector: string) =>
      [...document.querySelectorAll(selector)].map((node) => node.textContent?.trim())
    expect(
      [...html.matchAll(/role="tabpanel"[^>]*>(?:<!--.*?-->)*(\w)/g)].map((m) => m[1]),
    ).toEqual(['a', 'b', 'c'])
    await nextTick()
    await nextTick()
    expect(texts('.nav-link')).toEqual(['a', 'b', 'c'])
    expect(texts('.tab-pane.active')).toEqual(['b'])
    expect(updates).toEqual([])

    keys.value = ['x', 'b', 'y']
    await nextTick()
    await nextTick()
    expect(texts('.nav-link')).toEqual(['x', 'b', 'y'])
    expect(texts('.tab-pane.active')).toEqual(['b'])
    expect(updates).toEqual([])
  })
})

describe('value-keyed first paint', () => {
  it('BCarousel renders the `v-model` slide and its indicator, and hydrates without a mismatch', async () => {
    const { client, warnings, html } = await hydrate(() =>
      h(Components.BCarousel, { modelValue: 'c', indicators: true }, () =>
        // Nested fragments, as `<template v-for>` compiles
        h(
          Fragment,
          null,
          ['a', 'b', 'c'].map((value) =>
            h(Fragment, { key: value }, [h(Components.BCarouselSlide, { value }, () => value)]),
          ),
        ),
      ),
    )
    apps.push(client)
    expect(hydrationWarnings(warnings)).toEqual([])
    const server = document.createElement('template')
    server.innerHTML = html
    expect(server.content.querySelector('.carousel-item.active')?.textContent).toBe('c')
    expect(server.content.querySelectorAll('.carousel-indicators button')).toHaveLength(3)
    expect(
      server.content
        .querySelector('.carousel-indicators button[aria-current="true"]')
        ?.getAttribute('aria-label'),
    ).toBe('Slide 3')
    await nextTick()
    expect(document.querySelector('.carousel-item.active')?.textContent).toBe('c')
  })

  it('BAccordion opens the `v-model` item by `value`, and hydrates without a mismatch', async () => {
    const { client, warnings, html } = await hydrate(() =>
      h(Components.BAccordion, { modelValue: 2 }, () => [
        h(Components.BAccordionItem, { value: 1, title: 'One' }, () => 'One'),
        h(Components.BAccordionItem, { value: 2, title: 'Two' }, () => 'Two'),
      ]),
    )
    apps.push(client)
    expect(hydrationWarnings(warnings)).toEqual([])
    expect(html.match(/<details[^>]* open/g)).toHaveLength(1)
    expect(document.querySelector('details[open] summary')?.textContent).toContain('Two')
  })

  it('a standalone BAccordionItem with the `open` prop hydrates open, without a mismatch', async () => {
    const { client, warnings, html } = await hydrate(() =>
      h(Components.BAccordionItem, { open: true, lazy: true, title: 'One' }, () => 'Body'),
    )
    apps.push(client)
    expect(hydrationWarnings(warnings)).toEqual([])
    expect(html).toMatch(/<details[^>]* open/)
    expect(html).toContain('Body')
    expect(document.querySelector('details[open] .accordion-body')?.textContent).toBe('Body')
  })
})

// Props that render a component in its shown state on the server, where it differs from the
// default render, and an element that only the shown state renders
const shownCases: Partial<
  Record<ComponentType, { props: Record<string, unknown>; selector: string }>
> = {
  BOverlay: { props: { show: true }, selector: '.b-overlay.show' },
}

describe('hydration while shown', () => {
  it.each(Object.keys(shownCases) as ComponentType[])(
    '%s hydrates without a mismatch',
    async (name) => {
      const { props, selector } = shownCases[name]!
      expect(await hydrationWarningsFor(name, props)).toEqual([])
      expect(document.querySelector(selector)).not.toBeNull()
    },
  )
})

describe('hydration of an open BCombobox', () => {
  it('renders the open menu on the server and hydrates', async () => {
    const { client, warnings, html } = await hydrate(() =>
      h(Components.BCombobox, { open: true, options: ['One'] }),
    )
    apps.push(client)
    expect(html).toContain('aria-expanded="true"')
    expect(hydrationWarnings(warnings)).toEqual([])
    expect(document.querySelector('.menu.show .menu-item')).not.toBeNull()
    // Floating UI positions in microtasks: they must end before the next test removes `window`
    await new Promise((resolve) => setTimeout(resolve))
  })
})

describe('hydration of a disabled menu with a true model', () => {
  it.each([
    ['BMenu', { modelValue: true }],
    ['BNavItemMenu', { modelValue: true }],
    ['BDatepicker', { open: true }],
    ['BCombobox', { open: true }],
    ['BCombobox', { open: true, button: true }],
  ] as const)('%s renders closed on the server and hydrates', async (name, props) => {
    const { client, warnings, html } = await hydrate(() =>
      h(Components[name] as Component, { id: 'm', disabled: true, ...props }, () => 'Content'),
    )
    apps.push(client)
    const server = document.createElement('div')
    server.innerHTML = html
    expect(server.querySelector('.menu')).not.toBeNull()
    expect(server.querySelector('.show')).toBeNull()
    expect(server.querySelector('[aria-expanded="true"]')).toBeNull()
    await nextTick()
    expect(hydrationWarnings(warnings)).toEqual([])
    expect(document.querySelector('.show')).toBeNull()
  })
})

describe('hydration of BDatepicker with a value', () => {
  // Without `locale` the server renders ISO dates, and the browser formats them after mounting
  it.each([
    [{ modelValue: '2026-03-05' }, '2026-03-05', '3/5/2026'],
    [{ modelValue: '2026-03-05', locale: 'en-US' }, '3/5/2026', '3/5/2026'],
    [
      {
        modelValue: ['2026-03-05', '2026-03-09'],
        selectionMode: 'multiple-ranged',
        locale: 'en-US',
      },
      '3/5/2026 – 3/9/2026',
      '3/5/2026 – 3/9/2026',
    ],
  ])('%o renders the value on the server and hydrates', async (props, server, client) => {
    const {
      client: app,
      warnings,
      html,
    } = await hydrate(() => h(Components.BDatepicker, { id: 'dp', ...props }))
    apps.push(app)
    expect(html).toContain(`value="${server}"`)
    expect(hydrationWarnings(warnings)).toEqual([])
    await nextTick()
    expect((document.getElementById('dp') as HTMLInputElement).value).toBe(
      props.locale ? client : new Date(2026, 2, 5).toLocaleDateString(),
    )
    expect(document.querySelector('#dp-menu [data-vc="calendar"]')).not.toBeNull()
  })

  it('inline renders without a mismatch', async () => {
    const { client, warnings } = await hydrate(() =>
      h(Components.BDatepicker, { inline: true, modelValue: '2026-03-05', name: 'date' }),
    )
    apps.push(client)
    expect(hydrationWarnings(warnings)).toEqual([])
    expect(document.querySelector('.b-datepicker-inline [data-vc="calendar"]')).not.toBeNull()
  })
})

/** Hydrates the component's case and returns the hydration warnings it produced */
async function hydrationWarningsFor(
  name: ComponentType,
  props: Record<string, unknown> | null = null,
) {
  const component = (Components as unknown as Record<string, Component | undefined>)[name]
  if (!component) throw new Error(`${name} is not exported from ./components`)

  const render = renders[name]
  const { client, warnings } = await hydrate(() =>
    render ? render(component) : h(component, props, content),
  )
  apps.push(client)
  return hydrationWarnings(warnings)
}
