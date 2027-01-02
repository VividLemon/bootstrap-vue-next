---
title: Types
description: >
  BootstrapVueNext is a complete rewrite that strives for full TypeScript compatibility. This is a list of types we use in this library and that you can use too.
---

Use this page as a quick reference for shared TypeScript types exposed throughout BootstrapVueNext.

## Alignment

<BCard class="bg-1">

```ts
type AlignmentCommon = 'start' | 'end' | 'center'
type AlignmentContent = AlignmentCommon | 'between' | 'around' | 'stretch'
type AlignmentHorizontal = AlignmentCommon | 'between' | 'around'
type AlignmentJustifyContent = 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly'
type AlignmentTextHorizontal = 'start' | 'end' | 'center'
type AlignmentVertical = AlignmentCommon | 'baseline' | 'stretch'
type VerticalAlign = 'baseline' | 'top' | 'middle' | 'bottom' | 'text-top' | 'text-bottom'
type ContainerVerticalAlign = Exclude<VerticalAlign, 'baseline' | 'text-top' | 'text-bottom'>
type ContainerHorizontalAlign = 'start' | 'center' | 'end'
type ContainerPosition = `${ContainerVerticalAlign}-${ContainerHorizontalAlign}`
```

</BCard>

## AriaInvalid

<BCard class="bg-1">

```ts
type AriaInvalid = boolean | 'grammar' | 'spelling'
```

</BCard>

## AttrsValue

<BCard class="bg-1">

```ts
type AttrsValue = Record<string, any>
```

</BCard>

## BadgeVariant

<BCard class="bg-1">

```ts
type BadgeVariant = 'subtle' | 'outline'
```

</BCard>

## BgColor

Applied with a `bg-<value>` class (`bg` keys of `color` props).

<BCard class="bg-1">

```ts
type BgColor =
  | ThemeColor
  | `subtle-${ThemeColor}`
  | `muted-${ThemeColor}`
  | 'body'
  | '1'
  | '2'
  | '3'
  | '4'
  | 'fg'
  | 'white'
  | 'black'
  | 'transparent'
  | ColorOpacity
```

</BCard>

## BodyProp

This type is only used for the Toast component.

<BCard class="bg-1">

```ts
type BodyProp =
  | string
  | VNode<
      RendererNode,
      RendererElement,
      {
        [key: string]: any
      }
    >
  | undefined
```

</BCard>

## BorderColor

Applied with a `border-<value>` class (`border` keys of `color` props).

<BCard class="bg-1">

```ts
type BorderColor =
  | ThemeColor
  | `subtle-${ThemeColor}`
  | 'bg'
  | 'body'
  | 'muted'
  | 'subtle'
  | 'emphasized'
  | 'white'
  | 'black'
  | ColorOpacity
```

</BCard>

## BreadcrumbItem

This type is only used for the Breadcrumb component.

<BCard class="bg-1">

```ts
interface BreadcrumbItem {
  active?: boolean
  disabled?: boolean
  href?: string
  text: string
  to?: string | Record<string, any>
}
type BreadcrumbItemRaw = BreadcrumbItem | string
```

</BCard>

## Breakpoint

<BCard class="bg-1">

```ts
type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl'
```

Bootstrap v6 breakpoint widths: `sm` 576px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px.

</BCard>

## ButtonType

<BCard class="bg-1">

```ts
type ButtonType = 'button' | 'submit' | 'reset'
```

</BCard>

## ButtonVariant

The button _style_. The color is set separately with the `color` prop's `theme` key (a [`ThemeColor`](#themecolor)).

<BCard class="bg-1">

```ts
type ButtonVariant = 'solid' | 'outline' | 'subtle' | 'text' | 'link'
```

</BCard>

The `styled` button class is a separate `BButton` prop and is combined with a button variant.

## CheckboxOption

<BCard class="bg-1">

```ts
type CheckboxOption = {
  text: string
  value: CheckboxValue
  disabled?: boolean
}
```

</BCard>

## CheckboxOptionRaw

<BCard class="bg-1">

```ts
type CheckboxOptionRaw = string | number | (Partial<CheckboxOption> & Record<string, unknown>)
```

</BCard>

## CheckboxValue

<BCard class="bg-1">

```ts
type CheckboxValue =
  | readonly unknown[]
  | ReadonlySet<unknown>
  | string
  | boolean
  | Readonly<Record<string, unknown>>
  | number
  | null
```

</BCard>

## ClassValue

<BCard class="bg-1">

```ts
export type ClassValue = any
```

</BCard>

## ColorExtendables

Shared props of components that can be themed or colored with utilities.

<BCard class="bg-1">

```ts
type ColorExtendables = {
  theme?: ThemeProp | null
  bg?: MaybeArray<BgColor> | null
  fg?: MaybeArray<FgColor> | null
}
```

</BCard>

## ColsNumbers

<BCard class="bg-1">

```ts
type ColsBaseNumber = 1 | 2 | 3 | 4 | 5
export type ColsBaseNumbers = ColsBaseNumber | `${ColsBaseNumber}`

type ColsNumber = ColsBaseNumber | 6 | 7 | 8 | 9 | 10 | 11 | 12
export type ColsNumbers = ColsNumber | `${ColsNumber}`

// `true` renders an equal-width column (`col`, `md:col`)
export type ColsValue = boolean | ColsNumbers | 'auto'

// 0 to 12, passed straight through to the spacing scale (`gx-0` … `gx-12`)
type GutterNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
export type GutterNumbers = GutterNumber | `${GutterNumber}`

type RowColsNumber = 1 | 2 | 3 | 4 | 5 | 6
export type RowColsNumbers = RowColsNumber | `${RowColsNumber}` | 'auto'

export type ColsOrderNumbers = ColsBaseNumbers | 0 | '0' | 'first' | 'last'

type ColsOffsetNumber = Exclude<ColsNumber, 12> | 0
export type ColsOffsetNumbers = ColsOffsetNumber | `${ColsOffsetNumber}`

// CSS Grid (`BGridItem` `start`): `g-start-1` … `g-start-11`
type GridStartNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11
export type GridStartNumbers = GridStartNumber | `${GridStartNumber}`

// CSS Grid (`BGrid` `flow`): `grid-auto-flow-*`
export type GridFlow = 'row' | 'column' | 'dense'
```

</BCard>

## CombinedPlacement

<BCard class="bg-1">

```ts
type CombinedPlacement = Placement | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'
```

</BCard>

## ContainerPosition

<BCard class="bg-1">

```ts
type ContainerVerticalAlign = Exclude<VerticalAlign, 'baseline' | 'text-top' | 'text-bottom'>
type ContainerHorizontalAlign = 'left' | 'center' | 'right'
type ContainerPosition = `${ContainerVerticalAlign}-${ContainerHorizontalAlign}`
```

</BCard>

## FgColor

Applied with a `fg-<value>` class (`fg` keys of `color` props).

<BCard class="bg-1">

```ts
type FgColor =
  | ThemeColor
  | `emphasis-${ThemeColor}`
  | `contrast-${ThemeColor}`
  | 'body'
  | '1'
  | '2'
  | '3'
  | '4'
  | 'bg'
  | 'white'
  | 'black'
  | 'reset'
  | ColorOpacity
```

</BCard>

## ColorOpacity

The documented Bootstrap color opacity utilities, accepted as numbers or numeric strings.

<BCard class="bg-1">

```ts
type ColorOpacityNumber = 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100
type ColorOpacity = ColorOpacityNumber | `${ColorOpacityNumber}`
```

</BCard>

## FormOption

The `option` in the scope of the `option` slot of `BFormSelect`, `BFormSelectOptionGroup`,
`BFormDatalist`, `BFormCheckboxGroup` and `BFormRadioGroup`. `Item` is the type of an entry of
`options`. `ValueKey` is the key its value is read from.

<BCard class="bg-1">

```ts
type FormOption<Item = unknown, ValueKey extends PropertyKey = 'value'> = {
  value: Item[ValueKey] // the option itself, if it is a string, number or boolean
  text: string
  disabled: boolean
  // ...and every other field of `Item`, except `options`
}
```

</BCard>

## FormOptionSlotScope

<BCard class="bg-1">

```ts
interface FormOptionSlotScope<Item = unknown, ValueKey extends PropertyKey = 'value'> {
  option: FormOption<Item, ValueKey>
  index: number
}
```

</BCard>

## FormValidate

<BCard class="bg-1">

```ts
type FormValidate = boolean | 'valid'
```

</BCard>

## InputType

<BCard class="bg-1">

```ts
type InputType =
  | 'text'
  | 'number'
  | 'email'
  | 'password'
  | 'search'
  | 'url'
  | 'tel'
  | 'date'
  | 'time'
  | 'range'
  | 'color'
  | 'datetime'
  | 'datetime-local'
  | 'month'
  | 'week'
```

</BCard>

## LinkDecorators

<BCard class="bg-1">

```ts
type LinkOpacity = ColorOpacity
type UnderlineOpacity = ColorOpacity
type UnderlineOffsetNumber = 1 | 2 | 3
type UnderlineOffset = UnderlineOffsetNumber | `${UnderlineOffsetNumber}`
```

</BCard>

## LinkTarget

<BCard class="bg-1">

```ts
type LinkTarget = '_self' | '_blank' | '_parent' | '_top'
```

</BCard>

## MaybeArray

A single value or a list of values. Color props use it so utilities can be stacked, for example `:color="{ bg: 'success' }"` or `:color="{ bg: ['success', 90] }"`.

<BCard class="bg-1">

```ts
type MaybeArray<T> = T | readonly T[]
```

</BCard>

## MaybePromise

<BCard class="bg-1">

```ts
type MaybePromise<T> = Promise<T> | T
```

</BCard>

## Placement

<BCard class="bg-1">

```ts
type Placement = 'top' | 'bottom' | 'start' | 'end'
```

</BCard>

## Position

<BCard class="bg-1">

```ts
type Position =
  | 'position-static'
  | 'position-relative'
  | 'position-absolute'
  | 'position-fixed'
  | 'position-sticky'
```

</BCard>

## PopoverPlacement

<BCard class="bg-1">

```ts
type PopoverPlacement = Placement | 'auto' | 'auto-start' | 'auto-end'
```

</BCard>

Where `Placement` is defined in [@floating-ui/vue](https://floating-ui.com/) as

<BCard class="bg-1">

```ts
type Placement =
  | 'top'
  | 'bottom'
  | 'top-start'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'right'
  | 'left-start'
  | 'left-end'
  | 'right-start'
  | 'right-end'
```

</BCard>

## Responsive

Per-breakpoint values for props such as `BCol` `cols` or `BRow` `gutterX`. The keys are the Bootstrap v6
class prefixes; `xs` means "no prefix". Only the object form is accepted.

<BCard class="bg-1">

```ts
type ResponsiveKey = 'xs' | Breakpoint
type Responsive<T> = Partial<Record<ResponsiveKey, T>>

// <BCol :cols="{ xs: 12, md: 6, '2xl': 4 }" /> renders col-12 md:col-6 2xl:col-4
```

</BCard>

## RadioOption

<BCard class="bg-1">

```ts
type RadioOption = {
  text: string
  value: RadioValue
  disabled?: boolean
}
```

</BCard>

## RadioOptionRaw

<BCard class="bg-1">

```ts
type RadioOptionRaw = string | number | (Partial<RadioOption> & Record<string, unknown>)
```

</BCard>

## RadioValue

<BCard class="bg-1">

```ts
type RadioValue =
  | boolean
  | string
  | readonly unknown[]
  | Readonly<Record<string, unknown>>
  | number
  | null
```

</BCard>

## RadiusElement

<BCard class="bg-1">

```ts
// Bootstrap v6 radius steps, rendered as `rounded-<n>` (`--bs-radius-0` to `--bs-radius-9`)
type RadiusNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
type RadiusElement = 'circle' | 'pill' | 'none' | RadiusNumber | `${RadiusNumber}`
```

</BCard>

## RadiusElementExtendables

<BCard class="bg-1">

```ts
type RadiusSides = Partial<Record<'top' | 'bottom' | 'start' | 'end', boolean | RadiusElement>>

type RadiusElementExtendables = {
  rounded?: boolean | RadiusElement
  roundedSides?: RadiusSides
}
```

</BCard>

## ScrollspySection

A section spied by the [`useScrollspy`](/docs/composables/useScrollspy) composable.

<BCard class="bg-1">

```ts
interface ScrollspySection {
  id: string // The section element's id
  el: HTMLElement // The section element
  link: HTMLElement // The target link pointing at the section (the last one wins)
}
```

</BCard>

## SelectValue

<BCard class="bg-1">

```ts
type SelectValue =
  | boolean
  | string
  | readonly unknown[]
  | Readonly<Record<string, unknown>>
  | number
  | null
```

</BCard>

## Size

<BCard class="bg-1">

```ts
type Size = 'sm' | 'md' | 'lg'
```

</BCard>

## PlaceholderAnimation

<BCard class="bg-1">

```ts
type PlaceholderAnimation = 'wave' | 'pulse' | 'glow'
```

</BCard>

## SpinnerType

<BCard class="bg-1">

```ts
type SpinnerType = 'border' | 'grow'
```

</BCard>

## TableField

<BCard class="bg-1">

```ts
type TableFieldFormatter<T = any> = (obj: { value: unknown; key: string; item: T }) => string

type TableRowType = 'row' | 'row-expansion' | 'row-top' | 'row-bottom' | 'table-busy'
type TableRowThead = 'top' | 'bottom'
type BTableInitialSortDirection = 'desc' | 'asc' | 'last'

interface TableField<T = Record<string, unknown>> {
  /**
   * Unique identifier for the column.
   * Must be a simple string (no nested paths like 'name.first').
   * Used for slot names and column tracking.
   */
  key: string
  /**
   * Optional accessor for reading values from row items.
   * - String: root-level property name (e.g., 'email')
   * - Function: for nested/computed values (e.g., (item) => item.name.first)
   * - If omitted: defaults to using key
   */
  accessor?: string | ((item: T) => unknown)
  label?: string
  class?: ClassValue
  color?: ColorExtendables | null
  filterByFormatted?: boolean | TableFieldFormatter<T>
  formatter?: TableFieldFormatter<T>
  header?: { title?: string; abbr?: string }
  isRowHeader?: boolean
  sort?: boolean | TableFieldSort<T>
  stickyColumn?: boolean
  tdAttrs?: AttrsValue | ((obj: { value: unknown; key: string; item: T }) => AttrsValue)
  thAttrs?:
    | AttrsValue
    | ((obj: { value: unknown; key: string; item: T | null; type: TableRowThead }) => AttrsValue)
}
type TableFieldSort<T = any> = {
  direction?: string
  initialDirection?: BTableInitialSortDirection
  byFormatted?: boolean | TableFieldFormatter<T>
  compare?: BTableSortByComparerFunction<T>
  must?: boolean
}
type TableFieldRaw<T = Record<string, unknown>> = string | TableField<T>
```

</BCard>

## TableItem

<BCard class="bg-1">

```ts
type TableItem<T = Record<string, unknown>> = T & {
  _rowColor?: ColorExtendables | null
  _cellColors?: Partial<Record<keyof T, ColorExtendables>>
}
```

</BCard>

## TableTrackedItem

What the table's `selectedItems` and `expandedItems` hold: the items, or their keys when the table has a `primary-key`. See [Primary Key](/docs/components/table#primary-key).

<BCard class="bg-1">

```ts
type TableTrackedItem<Item, PrimaryKey> = PrimaryKey extends undefined
  ? Item
  : Item extends object
    ? PrimaryKey extends (item: never) => infer Key
      ? Key
      : PrimaryKey extends keyof Item
        ? Item[PrimaryKey]
        : unknown
    : Item
```

</BCard>

## TableProvider

```ts
type BTableProviderContext<T = unknown> = {
  sortBy: BTableSortBy<T>[] | undefined
  filter: string | undefined
  currentPage: number
  perPage: number
}

type BTableProvider<T> = (
  context: Readonly<BTableProviderContext<T>>,
) => MaybePromise<T[] | undefined>
```

## TableSortBy

<BCard class="bg-1">

```ts
type BTableSortByOrder = 'desc' | 'asc' | undefined
type BTableSortByComparerFunction<T = any> = (a: T, b: T, key: string) => number
type BTableSortBy<T = any> = {
  order: BTableSortByOrder
  key: string
}
```

</BCard>

## ThemeColor

The theme colors, derived from the keys of the augmentable [`ThemeColors`](#themecolors) interface. Applied with a `theme-<color>` class.

<BCard class="bg-1">

```ts
type ThemeColor = keyof ThemeColors
// 'primary' | 'accent' | 'success' | 'danger' | 'warning' | 'info' | 'inverse' | 'secondary'
```

</BCard>

## ThemeColors

Interface listing the available theme colors. It can be [augmented](#extending-types) to register custom themes.

<BCard class="bg-1">

```ts
interface ThemeColors {
  primary: unknown
  accent: unknown
  success: unknown
  danger: unknown
  warning: unknown
  info: unknown
  inverse: unknown
  secondary: unknown
}
```

</BCard>

## TransitionMode

<BCard class="bg-1">

```ts
type TransitionMode = 'in-out' | 'out-in'
```

</BCard>

## UseScrollspyOptions

Options of the [`useScrollspy`](/docs/composables/useScrollspy) composable.

<BCard class="bg-1">

```ts
interface UseScrollspyOptions {
  topMargin?: string // '12%': activation line from the top of the scroll root, '%' or 'px'
  rootMargin?: string | null // null: raw IntersectionObserver rootMargin, overrides topMargin
  threshold?: number | number[] // [0]
  smoothScroll?: boolean // false
  watchChanges?: boolean // true
}
```

</BCard>

## VerticalAlign

<BCard class="bg-1">

```ts
type VerticalAlign = 'baseline' | 'top' | 'middle' | 'bottom' | 'text-top' | 'text-bottom'
```

</BCard>

## Extending types

You can extend some types to use your own values (e.g. colors, sizes). This requires the use of interface augmentation. You can augment next interfaces:

- ThemeColors
- BaseButtonVariant (button styles)
- BaseSize

Suppose we want to add a purple theme, an extra button style, and extra-large (xl) sizes.
We need to create a declaration file in the root of vue project.

<BCard class="bg-1">

```ts
// shims-bootstrap-vue-next.d.ts

import 'bootstrap-vue-next'

declare module 'bootstrap-vue-next' {
  export interface ThemeColors {
    purple: unknown // we use unknown type because it does not matter here
  }
  export interface BaseButtonVariant {
    fancy: unknown // a custom button style, rendered as `btn-fancy`
  }
  export interface BaseSize {
    xl: unknown // extra large
  }
}
```

</BCard>

`ThemeColor`, `BgColor`, `FgColor` and `BorderColor` are derived from `ThemeColors`, so a new theme is accepted by every `theme`, `bg`, `fg` and `border` key. You must also provide the matching CSS (a `.theme-purple` class, plus any `bg-*`/`fg-*`/`border-*` utilities you use with it).

New values can be used now and the type check will be successful:

<BCard class="bg-1">

```vue-html
<BButton :color="{ theme: 'purple' }" size="xl">Extra large purple button</BButton>
<BButton :color="{ theme: 'purple' }" variant="outline">Outline purple button</BButton>
<BAlert :model-value="true" :color="{ theme: 'purple', bg: 'subtle-purple' }">Purple alert</BAlert>
```

</BCard>

## ThemeValue

A theme color or a theme modifier. Modifiers stack with a theme, for example `:color="{ theme: ['primary', 'contrast'] }"` renders `theme-primary theme-contrast`.

<BCard class="bg-1">

```ts
type ThemeModifier = 'contrast' | 'subtle' | 'muted' | 'border' | 'reset'
type ThemeValue = ThemeColor | ThemeModifier
```

</BCard>

## ThemeProp

The type of `theme` keys. A single theme color or modifier, or an array where an optional theme color comes **first**, followed by modifiers. Two theme colors in one array are rejected by the type checker.

<BCard class="bg-1">

```ts
type ThemeProp = ThemeValue | readonly [ThemeColor, ...ThemeModifier[]] | readonly ThemeModifier[]
```

</BCard>

Arrays written inline in a template are checked directly. An array stored in a variable first must use `as const` or a `ThemeProp` annotation, otherwise TypeScript widens it to `string[]`:

<BCard class="bg-1">

```ts
const theme = ['danger', 'subtle'] as const
const other: ThemeProp = ['danger', 'subtle']
```

</BCard>
