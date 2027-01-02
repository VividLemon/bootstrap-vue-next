<template>
  <nav :aria-label="props.ariaLabel || undefined">
    <ul v-bind="props.listAttrs" class="pagination" :class="computedWrapperClasses">
      <li
        v-for="(page, index) in pages"
        :key="`page-${page.id}`"
        v-bind="page.li"
        ref="pageElements"
        :class="{ disabled: 'ellipsisProps' in page && !slots['ellipsis-wrapper'] }"
        :[dataDisplayNameCustomAttribute]="index"
      >
        <slot v-if="'ellipsisProps' in page" name="ellipsis-wrapper" :props="page.ellipsisProps">
          <span v-bind="page.ellipsisProps">
            <slot name="ellipsis">
              {{ (props.ellipsis?.text ?? '\u2026') || '...' }}
            </slot>
          </span>
        </slot>
        <!-- The scope is listed key by key: inside `v-for`, `v-bind` adds `ref_for` to it -->
        <slot
          v-else
          :name="page.wrapperSlot"
          :disabled="page.scope.disabled"
          :page="page.scope.page"
          :index="page.scope.index"
          :active="page.scope.active"
          :content="page.scope.content"
          :props="page.wrapperProps"
        >
          <component :is="page.tag" v-bind="page.builtIn">
            <slot
              :name="page.slot"
              :disabled="page.scope.disabled"
              :page="page.scope.page"
              :index="page.scope.index"
              :active="page.scope.active"
              :content="page.scope.content"
            >
              {{ page.scope.content }}
            </slot>
          </component>
        </slot>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { BvEvent } from '../../utils'
import { computed, mergeProps, nextTick, useTemplateRef, watch } from 'vue'
import { useAlignment } from '../../composables/useAlignment'
import { useToNumber } from '@vueuse/core'
import { useDefaults } from '../../composables/useDefaults'
import { toColorClasses, resolvePartColor } from '../../composables/useThemeClasses'
import type { AttrsValue } from '../../types/AnyValuedAttributes'
import type {
  BPaginationEmits,
  BPaginationProps,
  BPaginationSlots,
  PaginationEllipsisWrapperProps,
  PaginationWrapperProps,
} from '../../types'

// Threshold of limit size when we start/stop showing ellipsis
const ELLIPSIS_THRESHOLD = 3

const FIRST_BUTTON = -1
const PREV_BUTTON = -2
const NEXT_BUTTON = -3
const LAST_BUTTON = -4
const FIRST_ELLIPSIS = -5
const LAST_ELLIPSIS = -6

const dataDisplayNameCustomAttribute = 'data-display-name'

const _props = withDefaults(defineProps<Omit<BPaginationProps, 'modelValue'>>(), {
  ellipsis: undefined,
  first: undefined,
  labels: undefined,
  last: undefined,
  next: undefined,
  prev: undefined,
  align: 'start',
  ariaControls: undefined,
  ariaLabel: 'Pagination',
  disabled: false,
  noEllipsis: false,
  noGotoEndButtons: false,
  limit: 5,
  listAttrs: undefined,
  pageAttrs: undefined,
  perPage: DEFAULT_PER_PAGE,
  pills: false,
  size: undefined,
  totalRows: DEFAULT_TOTAL_ROWS,
  color: undefined,
})
const props = useDefaults(_props, 'BPagination')
const computedLabels = computed(() => ({
  firstPage: props.labels?.firstPage ?? 'Go to first page',
  prevPage: props.labels?.prevPage ?? 'Go to previous page',
  nextPage: props.labels?.nextPage ?? 'Go to next page',
  lastPage: props.labels?.lastPage ?? 'Go to last page',
  page: props.labels?.page ?? 'Go to page',
}))
const computedColor = computed(() => resolvePartColor(props.color, {}))
const emit = defineEmits<BPaginationEmits>()
const slots = defineSlots<BPaginationSlots>()

const modelValue = defineModel<Exclude<BPaginationProps['modelValue'], undefined>>({
  default: 1,
})

const pageElements = useTemplateRef('pageElements')

const limitNumber = useToNumber(() => props.limit, { nanToZero: true, method: 'parseInt' })
const perPageNumber = useToNumber(() => props.perPage, { nanToZero: true, method: 'parseInt' })
const totalRowsNumber = useToNumber(() => props.totalRows, { nanToZero: true, method: 'parseInt' })
const modelValueNumber = useToNumber(modelValue, { nanToZero: true, method: 'parseInt' })

const perPageSanitized = computed(() => Math.max(perPageNumber.value || DEFAULT_PER_PAGE, 1))
const totalRowsSanitized = computed(() => Math.max(totalRowsNumber.value || DEFAULT_TOTAL_ROWS, 0))
// Use Active to on page-item to denote active tab
const numberOfPages = computed(() => Math.ceil(totalRowsSanitized.value / perPageSanitized.value))
const computedFill = computed(() => props.align === 'fill')
// This doesn't use the computedFill util because TS cannot infer that it would never be 'fill'
const justifyAlign = computed(() => (props.align === 'fill' ? 'start' : props.align))

const { alignment } = useAlignment(justifyAlign)

const isActivePage = (pageNumber: number) => pageNumber === computedModelValue.value

const checkDisabled = (num: number) =>
  props.disabled ||
  isActivePage(num) ||
  computedModelValue.value < 1 ||
  // Check if the number is out of bounds
  num < 1 ||
  num > numberOfPages.value

const firstDisabled = computed(() => checkDisabled(1))
const prevDisabled = computed(() => checkDisabled(computedModelValue.value - 1))
const lastDisabled = computed(() => checkDisabled(numberOfPages.value))
const nextDisabled = computed(() => checkDisabled(computedModelValue.value + 1))

const getBaseButtonProps = ({
  page,
  itemAttrs,
  disabled,
  slotName,
  textValue,
  label,
  isActive,
  hidden,
  isSmHidden,
}: {
  page: number
  disabled: boolean
  itemAttrs: Readonly<AttrsValue> | undefined
  slotName: 'first' | 'prev' | 'next' | 'last' | 'page'
  textValue?: string
  label?: string
  isActive?: boolean
  hidden?: boolean
  isSmHidden?: boolean
}) => ({
  li: mergeProps(
    {
      class: [
        'page-item',
        {
          active: isActive,
          disabled,
          'bv-d-sm-down-none': isSmHidden,
          'flex-fill': computedFill.value,
          'd-flex': computedFill.value && !disabled,
        },
      ],
      'aria-hidden': hidden,
    },
    itemAttrs ?? {},
  ),
  slot: slotName,
  wrapperSlot: `${slotName}-wrapper` as const,
  scope: {
    disabled,
    page,
    index: page - 1,
    active: isActive ?? false,
    content: textValue ?? page,
  },
  ...getControlProps({ page, disabled, label, isActive }),
})

const getControlProps = ({
  page,
  disabled,
  label,
  isActive,
}: {
  page: number
  disabled: boolean
  label?: string
  isActive?: boolean
}) => {
  const shared = {
    class:
      !disabled && computedFill.value
        ? 'page-link text-center flex-grow-1'
        : 'page-link text-center',
    ...(label && { 'aria-label': label }),
    ...(props.ariaControls && { 'aria-controls': props.ariaControls }),
    // v6 Pagination: the current page is marked with `aria-current`, every link is a tab stop
    ...(isActive && { 'aria-current': 'page' as const }),
    onClick: (event: MouseEvent) => {
      // An element from a wrapper slot may not be a native button, which ignores clicks by itself
      if (disabled) {
        event.preventDefault()
        return
      }
      pageClick(event, page)
    },
  }
  const wrapperProps: PaginationWrapperProps = {
    type: 'button',
    ...shared,
    ...(disabled && { disabled: true, 'aria-disabled': true, tabindex: '-1' }),
  }
  return {
    wrapperProps,
    tag: disabled ? 'span' : 'button',
    builtIn: {
      ...shared,
      ...(disabled ? { 'aria-disabled': true } : { type: 'button' as const }),
    },
  }
}

const getButtonProps = ({
  page,
  itemAttrs,
  disabled,
  slotName,
  textValue,
  label,
}: {
  page: number
  disabled: boolean
  itemAttrs: Readonly<AttrsValue> | undefined
  slotName: 'first' | 'prev' | 'next' | 'last' | 'page'
  textValue?: string
  label: string
}) => getBaseButtonProps({ page, itemAttrs, disabled, slotName, textValue, label })

const getPageButtonProps = (page: number, isSmHidden?: boolean) =>
  getBaseButtonProps({
    page,
    disabled: props.disabled,
    itemAttrs: props.pageAttrs,
    slotName: 'page',
    label: computedLabels.value.page ? `${computedLabels.value.page} ${page}` : undefined,
    isActive: isActivePage(page),
    isSmHidden,
  })

const firstButtonProps = computed(() =>
  getButtonProps({
    page: 1,
    disabled: firstDisabled.value,
    itemAttrs: props.first?.attrs,
    slotName: 'first',
    textValue: props.first?.text ?? '\u00AB',
    label: computedLabels.value.firstPage,
  }),
)
const prevButtonProps = computed(() =>
  getButtonProps({
    page: Math.max(computedModelValue.value - 1, 1),
    disabled: prevDisabled.value,
    itemAttrs: props.prev?.attrs,
    slotName: 'prev',
    textValue: props.prev?.text ?? '\u2039',
    label: computedLabels.value.prevPage,
  }),
)
const nextButtonProps = computed(() =>
  getButtonProps({
    page: Math.min(computedModelValue.value + 1, numberOfPages.value),
    disabled: nextDisabled.value,
    itemAttrs: props.next?.attrs,
    slotName: 'next',
    textValue: props.next?.text ?? '\u203A',
    label: computedLabels.value.nextPage,
  }),
)
const lastButtonProps = computed(() =>
  getButtonProps({
    page: numberOfPages.value,
    disabled: lastDisabled.value,
    itemAttrs: props.last?.attrs,
    slotName: 'last',
    textValue: props.last?.text ?? '\u00BB',
    label: computedLabels.value.lastPage,
  }),
)

const ellipsisProps = computed(() => ({
  li: mergeProps(
    {
      class: [
        'page-item',
        'text-center',
        'bv-d-sm-down-none',
        'b-pagination-ellipsis',
        computedFill.value ? 'flex-fill' : '',
      ],
    },
    props.ellipsis?.attrs ?? {},
  ),
  ellipsisProps: { class: 'page-link' } satisfies PaginationEllipsisWrapperProps,
}))

const computedWrapperClasses = computed(() => [
  alignment.value,
  toColorClasses('theme', computedColor.value.theme),
  {
    [`pagination-${props.size}`]: props.size !== undefined,
    'b-pagination-pills': props.pills,
  },
])

const pagination = computed(() => ({
  pageSize: perPageSanitized.value,
  totalRows: totalRowsNumber.value,
  numberOfPages: numberOfPages.value,
}))

const pageClick = (event: Readonly<MouseEvent>, pageNumber: number) => {
  if (pageNumber === computedModelValue.value) return
  const clickEvent = new BvEvent('page-click', {
    cancelable: true,
    target: event.target,
  })
  emit('page-click', clickEvent, pageNumber)

  if (clickEvent.defaultPrevented) return

  modelValue.value = pageNumber

  nextTick(() => {
    if (pageNumber === 1) {
      focusFirst()
    } else if (pageNumber === pagination.value.numberOfPages) {
      focusLast()
    }
  })
  //    nextTick(() => {
  //  if (isVisible(target) && un_element.contains(target)) {
  //  attemptFocus(target)
  //} else {
  //this.focusCurrent()
  //}
  // })
}

/**
 * The enabled controls in their visual order, including elements from the wrapper slots: those have
 * `.page-link` from `props` and can be any element, at any depth
 */
const getEnabledControls = (): HTMLElement[] =>
  (pageElements.value ?? [])
    .toSorted(
      (a, b) =>
        Number.parseInt(a.getAttribute(dataDisplayNameCustomAttribute) || '0') -
        Number.parseInt(b.getAttribute(dataDisplayNameCustomAttribute) || '0'),
    )
    .filter((item) => !item.classList.contains('b-pagination-ellipsis'))
    .map((item) =>
      item.querySelector<HTMLElement>('.page-link:not(:disabled, [aria-disabled="true"])'),
    )
    .filter((el) => el !== null)
    .filter((el) => {
      const { height, width } = el.getBoundingClientRect()
      return height > 0 && width > 0
    })

const focusFirst = () => {
  nextTick(() => {
    getEnabledControls().at(0)?.focus()
  })
}

const focusLast = () => {
  nextTick(() => {
    getEnabledControls().at(-1)?.focus()
  })
}

const computedModelValue = computed(() => {
  const page = modelValueNumber.value || 1
  return page > numberOfPages.value ? numberOfPages.value : page < 1 ? 1 : page
})

watch(pagination, (oldValue, newValue) => {
  if (newValue.pageSize !== oldValue.pageSize && newValue.totalRows === oldValue.totalRows) {
    // If the page size changes, reset to page 1
    modelValue.value = 1
  }
})

const noFirstButton = computed(() => (props.noGotoEndButtons && !props.first?.number ? 1 : 0))
const noLastButton = computed(() => (props.noGotoEndButtons && !props.last?.number ? 1 : 0))
const showFirstButton = computed(() => (noFirstButton.value ? 0 : 1))
const showLastButton = computed(() => (noLastButton.value ? 0 : 1))
const firstPage = computed(() => (props.first?.number ? 1 : 0))
const lastPage = computed(() => (props.last?.number ? 1 : 0))
const halfLimit = computed(() => Math.floor(limitNumber.value / 2))

const pages = computed(() => {
  const { value } = computedModelValue

  const els = elements.value.map((p) => {
    switch (p) {
      case FIRST_BUTTON:
        return { id: p, ...firstButtonProps.value }
      case PREV_BUTTON:
        return { id: p, ...prevButtonProps.value }
      case NEXT_BUTTON:
        return { id: p, ...nextButtonProps.value }
      case LAST_BUTTON:
        return { id: p, ...lastButtonProps.value }
      case FIRST_ELLIPSIS:
      case LAST_ELLIPSIS:
        return { id: p, ...ellipsisProps.value }
      default:
        return { id: p, ...getPageButtonProps(p) }
    }
  })

  if (numberOfPages.value > 3) {
    if (value > numberOfPages.value - halfLimit.value - lastPage.value) {
      const idx = 2 + showFirstButton.value
      const el = els[idx]
      if (el !== undefined) {
        els[idx] = { id: el.id, ...getPageButtonProps(el.id, true) }
      }
    }

    if (value <= halfLimit.value + firstPage.value) {
      const idx = els.length - (3 + showLastButton.value)
      const el = els[idx]
      if (el !== undefined) {
        els[idx] = { id: el.id, ...getPageButtonProps(el.id, true) }
      }
    }
  }

  return els
})

const elements = computed(() => {
  // The idea here is to create an array of all the buttons on the page control.
  // This way we can keep the invariants in one place and the template code just
  // iterates over the array.

  const pages = numberOfPages.value
  const { value } = computedModelValue
  const limit = limitNumber.value
  const noEllipsis = props.noEllipsis || limit <= ELLIPSIS_THRESHOLD

  // The first case is when all the page buttons fit on the control, this is
  //  the simplest case and the only one that will create an array smaller than
  //  Limit + 4 - noEndButtons * 2 (the [first, last,] prev, next buttons)

  if (pages < limit + firstPage.value + lastPage.value) {
    return [
      !firstPage.value && !noFirstButton.value ? FIRST_BUTTON : null,
      PREV_BUTTON,
      ...Array.from({ length: pages }, (_, index) => index + 1),
      NEXT_BUTTON,
      !lastPage.value && !noLastButton.value ? LAST_BUTTON : null,
    ].filter((x) => x !== null) as number[]
  }

  // All the remaining cases result in an array that is exactly limit + 4 - noEndButtons * 2 in length, so create
  //  the array upfront and set up the beginning and end buttons, then fill the rest for each case

  const buttons = Array.from({ length: limit + 4 - (noFirstButton.value + noLastButton.value) })
  if (!noFirstButton.value) {
    if (!firstPage.value) {
      buttons[0] = FIRST_BUTTON
      buttons[1] = PREV_BUTTON
    } else {
      buttons[0] = PREV_BUTTON
      buttons[1] = 1
    }
  } else {
    buttons[0] = PREV_BUTTON
  }

  if (!noLastButton.value) {
    if (!lastPage.value) {
      buttons[buttons.length - 1] = LAST_BUTTON
      buttons[buttons.length - 2] = NEXT_BUTTON
    } else {
      buttons[buttons.length - 1] = NEXT_BUTTON
      buttons[buttons.length - 2] = pages
    }
  } else {
    buttons[buttons.length - 1] = NEXT_BUTTON
  }

  // The next case is where the page buttons start at the beginning, with
  //  no ellipsis at the beginning, but one at the end

  if (value <= halfLimit.value + firstPage.value) {
    for (let index = 1; index <= limit; index++) {
      buttons[index + 1 - noFirstButton.value] = index + firstPage.value
    }

    if (!noEllipsis) {
      buttons[buttons.length - (2 + showLastButton.value)] = LAST_ELLIPSIS
    }
  }

  // And then we have the case where the page buttons go up to the end, with no
  //  ellipsis at the end, but one at the beginning

  if (value > pages - halfLimit.value - lastPage.value) {
    const start = pages - (limit - 1) - lastPage.value
    for (let index = 0; index < limit; index++) {
      buttons[index + 2 - noFirstButton.value] = start + index
    }

    if (!noEllipsis) {
      buttons[1 + showFirstButton.value] = FIRST_ELLIPSIS
    }
  }

  // Finally we have the case where we have ellipsis at both ends
  if (!buttons[2]) {
    // Is there a more elegant way to check that we're in the final case?
    const start = value - Math.floor(limit / 2)
    for (let index = 0; index < limit; index++) {
      buttons[index + 2 - noFirstButton.value] = start + index
    }

    if (!noEllipsis) {
      buttons[1 + showFirstButton.value] = FIRST_ELLIPSIS
      buttons[buttons.length - (2 + showLastButton.value)] = LAST_ELLIPSIS
    }
  }

  //Enable sanity check for debugging purposes
  // for (let i = 0; i < buttons.length; i++) {
  //   if (!buttons[i]) {
  //     // eslint-disable-next-line no-console
  //     console.log(
  //       `Failed: button == ${i}, limit=${limit}, pages=${pages}, firstPage=${firstPage}, lastPage=${lastPage}, value=${value}`
  //     )
  //   }
  // }

  return buttons.filter((x) => x !== null) as number[]
})
</script>

<script lang="ts">
const DEFAULT_PER_PAGE = 20
const DEFAULT_TOTAL_ROWS = 0
</script>
