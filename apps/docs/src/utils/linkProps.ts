import type { BLinkProps } from 'bootstrap-vue-next'
import type { PropRecord, PropRecordWithOptions } from '../types'

export const linkTo = '/docs/components/link'

/**
 * The `BLink` props that the components built on it share. `hoverLift` is missing on purpose: only
 * `BLink` and `BButton` have it, and each documents it itself
 */
export const linkProps = {
  active: {
    type: 'boolean',
    default: undefined,
    description: 'When set to `true`, places the component in the active state with active styling',
  },
  activeClass: {
    type: 'string',
    default: 'router-link-active',
    description: 'Configure the active CSS class applied when the link is active.',
  },
  color: {
    type: 'ColorExtendables | null',
    default: undefined,
    description:
      'Colors the link with one object: `theme` renders `theme-*`, `bg` renders `bg-*` and `fg` renders `fg-*`',
  },
  disabled: {
    type: 'boolean',
    default: false,
    description:
      'When set to `true`, disables the link: it renders without `href`, with `aria-disabled` and `tabindex="-1"`, and does not emit `click`. See above for details and limitations',
  },
  exactActiveClass: {
    type: 'string',
    default: 'router-link-exact-active',
    description: 'Configure the active CSS class applied when the link is active with exact match.',
  },
  href: {
    type: 'string',
    default: undefined,
    description: 'Denotes the target URL of the link for standard a links',
  },
  icon: {
    type: "boolean | 'hover'",
    default: false,
    description:
      "When set to `true`, styles an icon at the beginning or end of the link text (`.icon-link`). `'hover'` also moves the icon on hover and focus (`.icon-link-hover`)",
  },
  opacity: {
    type: 'HoverState<LinkOpacity>',
    default: undefined,
    description:
      'Change the alpha opacity of the link color. `xs` renders `link-*`, `hover` renders `hover:link-*`, e.g. `{ xs: 50, hover: 100 }`. Values are `10` to `100` in steps of 10',
  },
  prefetch: {
    type: 'boolean',
    default: undefined,
    description:
      'To improve the responsiveness of your Nuxt.js applications, when the link will be displayed within the viewport, Nuxt.js will automatically prefetch the code splitted page. Setting `prefetch` to `true` or `false` will overwrite the default value of `router.prefetchLinks`',
  },
  prefetchedClass: {
    type: 'string',
    default: undefined,
    description: 'Not Yet Implmented: A class to apply to links that have been prefetched.',
  },
  prefetchOn: {
    type: 'Partial<{visibility: boolean, interaction: boolean}>',
    default: undefined,
    description:
      "Allows custom control of when to prefetch links. Possible options are 'interaction' and 'visibility' (default).",
  },
  noRel: {},
  rel: {
    type: 'string',
    default: undefined,
    description: "Sets the 'rel' attribute on the rendered link",
  },
  replace: {
    type: 'boolean',
    default: false,
    description:
      'Setting replace prop will call router.replace() instead of router.push() when clicked',
  },
  routerComponentName: {
    type: 'string',
    default: 'router-link',
    description:
      "The globally registered component that renders links with a `to` prop. vue-router's `RouterLink` is found by default and the Nuxt module sets `NuxtLink`. Any other component receives `to` and renders itself. See [Router Links](/docs/reference/router-links#how-blink-picks-a-router)",
  },
  stretched: {
    type: 'boolean',
    default: false,
    description:
      "When set to `true`, makes the link's `containing block` clickable via an `::after` pseudo element",
  },
  target: {
    type: 'LinkTarget',
    default: undefined,
    description: "Sets the 'target' attribute on the rendered link",
  },
  to: {
    type: 'RouteLocationRaw',
    default: undefined,
    description:
      'Denotes the target route of the link. When clicked, the value of the to prop will be passed to `router.push()` internally',
  },
  underline: {
    type: 'LinkUnderline',
    default: undefined,
    description:
      "The link's underline in one object: `color` (a theme, `underline-*`), `offset` (`HoverState<UnderlineOffset>`, `underline-offset-*`, values `1` to `3`) `opacity` (`HoverState<UnderlineOpacity>`, `underline-opacity-*`, values `10` to `100`) and `thickness` (`HoverState<UnderlineThickness>`, `underline-thickness-*`, values `1` to `5`). In the `HoverState` keys, `xs` applies at all times and `hover` adds the `hover:` prefix",
  },
  // TODO: remove the hard-coded NYI props below when they are implemented
} as const satisfies PropRecord<Exclude<keyof BLinkProps, 'hoverLift'>>

export const linkedBLinkSection = {
  _opts: {
    linkTo,
  },
  _data: linkProps,
} as const satisfies PropRecordWithOptions
