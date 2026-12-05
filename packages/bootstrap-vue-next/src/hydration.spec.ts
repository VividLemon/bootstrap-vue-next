import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { type Component, createSSRApp, defineComponent, h, type VNode } from 'vue'
import { renderToString, type SSRContext } from 'vue/server-renderer'
import * as Components from './components'
import {
  type BootstrapVueOptions,
  componentsWithExternalPath,
  type ComponentType,
} from './types/BootstrapVueOptions'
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
  BNavItemDropdown: inside(Components.BNav),
  BNavText: inside(Components.BNav),
  BNavbarBrand: inside(Components.BNavbar),
  BNavbarNav: inside(Components.BNavbar),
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
const knownIssues: Partial<Record<ComponentType, string>> = {
  // Vue can't hydrate a Teleport to `body`: body holds other server-rendered content, so the
  // teleported nodes have no known start. Vue's SSR guide says to teleport to a dedicated
  // container instead. The Nuxt module sets `#teleports`, so only other SSR setups see this
  BOffcanvas: "default `teleportTo: 'body'`",
}

type Phase = 'server' | 'client'

interface HydrateOptions {
  /** Options for `createBootstrap`, used by both apps */
  plugin?: BootstrapVueOptions
  /** Runs before each pass, to make the server and the client see a different environment */
  environment?: (phase: Phase) => (() => void) | void
  /** Ids of teleport containers that exist in the page (as Nuxt's `#teleports` does) */
  targets?: string[]
}

const hydrate = async (render: () => VNode, options: HydrateOptions = {}) => {
  const Root = defineComponent({ render })

  const server = createSSRApp(Root).use(createBootstrap(options.plugin))
  const ssrContext: SSRContext = {}
  const restoreServer = options.environment?.('server')
  vi.stubGlobal('window', undefined)
  vi.stubGlobal('document', undefined)
  let html: string
  try {
    html = await renderToString(server, ssrContext)
  } finally {
    vi.unstubAllGlobals()
    restoreServer?.()
  }

  for (const id of options.targets ?? []) {
    const target = document.createElement('div')
    target.id = id
    document.body.append(target)
  }
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.append(container)
  for (const [target, teleported] of Object.entries(ssrContext.teleports ?? {})) {
    document.querySelector(target)?.insertAdjacentHTML('beforeend', teleported)
  }

  const warnings: string[] = []
  const client = createSSRApp(Root).use(createBootstrap(options.plugin))
  client.config.warnHandler = (msg) => warnings.push(msg)
  // Vue also logs "Hydration completed but contains mismatches." through console.error
  const errorSpy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    warnings.push(args.map(String).join(' '))
  })
  const restoreClient = options.environment?.('client')
  try {
    client.mount(container)
  } finally {
    errorSpy.mockRestore()
    restoreClient?.()
  }
  return { client, warnings }
}

/**
 * The server and the browser run with different default locales: everything that formats or
 * compares without an explicit locale (`Intl.NumberFormat`, `localeCompare`, `toLocaleString`)
 * uses `en-US` on the server pass and `de-DE` on the client pass. Calls with an explicit locale
 * are untouched, so a component that passes one hydrates.
 */
const differentDefaultLocales = (phase: Phase) => {
  const fallback = phase === 'server' ? 'en-US' : 'de-DE'
  // `'locale'` is not a real locale; `Intl` falls back to the default for it as for `undefined`
  const orDefault = (locales?: Intl.LocalesArgument) => {
    const list = locales === undefined ? [] : Array.isArray(locales) ? locales : [locales]
    return list.every((locale) => locale === 'locale') ? fallback : locales
  }
  const RealNumberFormat = Intl.NumberFormat
  const realLocaleCompare = String.prototype.localeCompare
  const realDateToLocaleString = Date.prototype.toLocaleString
  const realNumberToLocaleString = Number.prototype.toLocaleString

  const NumberFormat = function (
    locales?: Intl.LocalesArgument,
    numberOptions?: Intl.NumberFormatOptions,
  ) {
    return new RealNumberFormat(orDefault(locales), numberOptions)
  } as unknown as typeof Intl.NumberFormat
  NumberFormat.supportedLocalesOf = RealNumberFormat.supportedLocalesOf
  Intl.NumberFormat = NumberFormat
  String.prototype.localeCompare = function (that, locales, collatorOptions) {
    // Swedish sorts `ä` after `z`; English sorts it next to `a`
    return realLocaleCompare.call(
      this,
      that,
      locales === undefined ? (phase === 'server' ? 'en-US' : 'sv-SE') : locales,
      collatorOptions,
    )
  }
  Date.prototype.toLocaleString = function (locales, dateOptions) {
    return realDateToLocaleString.call(this, orDefault(locales), {
      timeZone: 'UTC',
      ...dateOptions,
    })
  }
  Number.prototype.toLocaleString = function (locales, numberOptions) {
    return realNumberToLocaleString.call(this, orDefault(locales), numberOptions)
  }
  return () => {
    Intl.NumberFormat = RealNumberFormat
    String.prototype.localeCompare = realLocaleCompare
    Date.prototype.toLocaleString = realDateToLocaleString
    Number.prototype.toLocaleString = realNumberToLocaleString
  }
}

const apps: { unmount: () => void }[] = []
afterEach(async () => {
  apps.splice(0).forEach((app) => app.unmount())
  document.body.innerHTML = ''
  // Let async work started by an open component (Floating UI positioning) settle, so it doesn't
  // run during the next test's server pass, when `window` and `document` are removed
  await new Promise((resolve) => setTimeout(resolve, 0))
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

/** Hydrates the component's case and returns the hydration warnings it produced */
async function hydrationWarningsFor(name: ComponentType) {
  const component = (Components as unknown as Record<string, Component | undefined>)[name]
  if (!component) throw new Error(`${name} is not exported from ./components`)

  const render = renders[name]
  const { client, warnings } = await hydrate(() =>
    render ? render(component) : h(component, null, content),
  )
  apps.push(client)
  return hydrationWarnings(warnings)
}

interface PropCase {
  render: () => VNode
  options?: HydrateOptions
}

const C = Components
const tabs = (props: Record<string, unknown>, ids = false) =>
  h(C.BTabs, props, () => [
    h(C.BTab, { title: 'A', id: ids ? 'a' : undefined }, content),
    h(C.BTab, { title: 'B', id: ids ? 'b' : undefined }, content),
  ])
const items = [{ name: 'b' }, { name: 'a' }]

/**
 * Non-default props and options that change what the server renders. Each must hydrate: the
 * first client render reads the same props and nothing from the browser
 */
const propCases: Record<string, PropCase> = {
  // Open states and their transition options
  'BDialog open': { render: () => h(C.BDialog, { modelValue: true, title: 'T' }, content) },
  'BDialog open, noTransition': {
    render: () => h(C.BDialog, { modelValue: true, noTransition: true }, content),
  },
  'BCollapse open': { render: () => h(C.BCollapse, { modelValue: true }, content) },
  'BCollapse lazy, closed': { render: () => h(C.BCollapse, { lazy: true }, content) },
  'BAlert shown': { render: () => h(C.BAlert, { modelValue: true, dismissible: true }, content) },
  'BAlert shown, initialAnimation': {
    render: () => h(C.BAlert, { modelValue: true, initialAnimation: true }, content),
  },
  'BToast shown': { render: () => h(C.BToast, { modelValue: true, title: 'T' }, content) },
  'BPopover open': { render: () => h(C.BPopover, { modelValue: true, title: 'T' }, content) },
  'BTooltip open': { render: () => h(C.BTooltip, { modelValue: true }, content) },
  'BMenu open': {
    render: () =>
      h(C.BMenu, { modelValue: true, text: 'Menu' }, () => h(C.BMenuItem, null, content)),
  },
  'BOverlay shown': { render: () => h(C.BOverlay, { show: true }, content) },
  // Teleporting to a dedicated container hydrates; `body` does not (see the known mismatches)
  'BPopover open, teleported to a container': {
    render: () => h(C.BPopover, { modelValue: true, teleportTo: '#teleports' }, content),
    options: { targets: ['teleports'] },
  },
  'BMenu open, teleported to a container': {
    render: () =>
      h(C.BMenu, { modelValue: true, teleportTo: '#teleports' }, () =>
        h(C.BMenuItem, null, content),
      ),
    options: { targets: ['teleports'] },
  },
  'BPopover open, teleportTo body but disabled': {
    render: () =>
      h(C.BPopover, { modelValue: true, teleportTo: 'body', teleportDisabled: true }, content),
  },

  // Selection and models
  'BCarousel second slide, fade': {
    render: () =>
      h(C.BCarousel, { modelValue: 1, fade: true, controls: true, indicators: true }, () => [
        h(C.BCarouselSlide, null, content),
        h(C.BCarouselSlide, null, content),
      ]),
  },
  'BAccordion item open, lazy': {
    render: () =>
      h(C.BAccordion, null, () => [
        h(C.BAccordionItem, { title: 'A', modelValue: true, lazy: true }, content),
        h(C.BAccordionItem, { title: 'B', lazy: true }, content),
      ]),
  },
  'BTabs selected by id': { render: () => tabs({ modelValue: 'b' }, true) },
  'BTabs lazy, selected by id': { render: () => tabs({ modelValue: 'b', lazy: true }, true) },
  'BFormSelect multiple': {
    render: () => h(C.BFormSelect, { multiple: true, modelValue: ['a'], options: ['a', 'b'] }),
  },
  'BFormChips with chips': { render: () => h(C.BFormChips, { modelValue: ['a', 'b'] }) },
  'BFormOtp with a value': { render: () => h(C.BFormOtp, { length: 4, modelValue: '12' }) },
  'BFormRange with bubble and ticks': {
    render: () => h(C.BFormRange, { modelValue: 40, bubble: true, ticks: [0, 50, 100] }),
  },
  'BFormTextarea with maxRows': {
    render: () => h(C.BFormTextarea, { modelValue: 'a\nb\nc', rows: 2, maxRows: 4 }),
  },
  'BFormSpinbutton with a locale': {
    render: () => h(C.BFormSpinbutton, { modelValue: 1234.5, step: 0.5, locale: 'de' }),
    options: { environment: differentDefaultLocales },
  },
  'BFormRating with a locale': {
    render: () =>
      h(C.BFormRating, { modelValue: 3.5, precision: 1, showValue: true, locale: 'en-US' }),
    options: { environment: differentDefaultLocales },
  },
  'BAutocomplete open': { render: () => h(C.BAutocomplete, { open: true, options: ['a', 'b'] }) },
  'BDatePicker open': { render: () => h(C.BDatePicker, { open: true }) },

  // Layout and display
  'BTable stacked, responsive, sticky header, busy': {
    render: () =>
      h(C.BTable, { items, stacked: 'md', responsive: true, stickyHeader: true, busy: true }),
  },
  'BTable sorted with a comparer': {
    render: () =>
      h(C.BTable, {
        items,
        fields: [{ key: 'name', sortable: true }],
        sortBy: [{ key: 'name', order: 'asc' }],
        sortCompare: (a: { name: string }, b: { name: string }) => (a.name < b.name ? -1 : 1),
      }),
  },
  'BImg blank': { render: () => h(C.BImg, { blank: true, width: 50, height: 20 }) },
  'BProgress with value text': {
    render: () =>
      h(C.BProgress, { max: 3 }, () =>
        h(C.BProgressBar, { value: 1, showValue: true, precision: 2 }),
      ),
  },
  'BAvatar with status': { render: () => h(C.BAvatar, { text: 'AB', status: 'online' }) },
  'BGrid columns and gap': {
    render: () => h(C.BGrid, { columns: 3, gap: '1rem' }, () => h(C.BGridItem, null, content)),
  },
  'BRow and BCol responsive': {
    render: () =>
      h(C.BRow, { cols: { md: 2 } }, () => h(C.BCol, { cols: { xs: 12, md: 6 } }, content)),
  },
  'BContainer fluid at a breakpoint': { render: () => h(C.BContainer, { fluid: 'md' }, content) },

  // Global defaults reach every prop read, with their own path for `class` and `style`
  'createBootstrap component defaults': {
    render: () => h('div', [h(C.BButton, null, content), h(C.BCard, null, content)]),
    options: {
      plugin: {
        components: {
          BButton: { size: 'lg', class: 'from-defaults' },
          BCard: { style: { color: 'red' } },
        },
      },
    },
  },
}

describe('hydration with non-default props', () => {
  it.each(Object.keys(propCases))('%s hydrates without a mismatch', async (name) => {
    const { render, options } = propCases[name] as PropCase
    const { client, warnings } = await hydrate(render, options)
    apps.push(client)
    expect(hydrationWarnings(warnings)).toEqual([])
  })
})

/**
 * Real mismatches with non-default props or a different server and browser locale, not yet
 * fixed. These run with `it.fails`, so a fix turns them red until the case moves to `propCases`
 */
const knownPropIssues: Record<string, PropCase> = {
  // Vue can't hydrate a Teleport to `body` (see `knownIssues`)
  'BPopover teleported to body': {
    render: () => h(C.BPopover, { modelValue: true, teleportTo: 'body' }, content),
  },
  'BTooltip teleported to body': {
    render: () => h(C.BTooltip, { modelValue: true, teleportTo: 'body' }, content),
  },
  'BMenu teleported to body': {
    render: () =>
      h(C.BMenu, { modelValue: true, teleportTo: 'body' }, () => h(C.BMenuItem, null, content)),
  },
  'BApp orchestrator teleported to body': {
    render: () => h(C.BApp, { teleportTo: 'body' }, content),
  },
  // Formatting with the runtime's default locale: `1234.5` on the server, `1234,5` in the browser
  'BFormSpinbutton without a locale': {
    render: () => h(C.BFormSpinbutton, { modelValue: 1234.5, step: 0.5 }),
    options: { environment: differentDefaultLocales },
  },
  'BFormRating without a locale': {
    render: () => h(C.BFormRating, { modelValue: 3.5, precision: 1, showValue: true }),
    options: { environment: differentDefaultLocales },
  },
  // Local sorting compares with the runtime's default locale, so rows come out in another order
  'BTable sorted locally without a comparer': {
    render: () =>
      h(C.BTable, {
        items: ['ä', 'z', 'a'].map((name) => ({ name })),
        fields: [{ key: 'name', sortable: true }],
        sortBy: [{ key: 'name', order: 'asc' }],
      }),
    options: { environment: differentDefaultLocales },
  },
  // Date options are labelled with `toLocaleString()` in the runtime's locale
  'BFormSelectOptionGroup with Date options': {
    render: () =>
      h(C.BFormSelect, null, () =>
        h(C.BFormSelectOptionGroup, { label: 'Dates', options: [new Date(0)] }),
      ),
    options: { environment: differentDefaultLocales },
  },
}

describe('hydration with non-default props (known mismatches)', () => {
  it.fails.each(Object.keys(knownPropIssues))('%s hydrates without a mismatch', async (name) => {
    const { render, options } = knownPropIssues[name] as PropCase
    const { client, warnings } = await hydrate(render, options)
    apps.push(client)
    expect(hydrationWarnings(warnings)).toEqual([])
  })
})
