import {
  computed,
  type MaybeRef,
  type MaybeRefOrGetter,
  onMounted,
  provide,
  mergeProps,
  readonly,
  type Ref,
  toRaw,
  toRef,
  toValue,
  unref,
  watch,
} from 'vue'
import { tableKeyboardNavigationKey } from '../utils/keys'
import type {
  BTableInitialSortDirection,
  BTableProvider,
  BTableSortBy,
  TableField,
  TableFieldFormatter,
  TableFieldRaw,
} from '../types'
import {
  type BTableFilterFunction,
  type BTableSelectMode,
  type BTableSortByComparerFunction,
  type BTableSortByOrder,
  getFieldSort,
  isFieldMustSort,
  isTableField,
  isTableItem,
  type NoProviderTypes,
  type TablePrimaryKey,
  type TableSelectedReturn,
} from '../types/TableTypes'
import type { TableRowThead } from '../types/TableTypes'
import type { AttrsValue } from '../types/AnyValuedAttributes'
import { deepEqual, set } from '../utils/object'
import { startCase } from '../utils/stringUtils'
import { formatItem, getByFieldKey, getDataCellAttr, getWithGetter } from '../utils/tableUtils'
import { useDebounceFn } from '../utils/debounce'
import { toRawSet, useItemTracker } from './useTableLiteHelpers'
import type { Breakpoint } from '../types/BreakpointProps'

type ThAttrContext = { value: unknown; key: string; item: unknown; type: TableRowThead }

export const useTableMapper = <Item>({
  fields,
  items,
  stacked,
  provider,
  events,
  pagination,
}: {
  items: MaybeRefOrGetter<readonly Item[]>
  fields: MaybeRefOrGetter<readonly TableFieldRaw<Item>[]>
  stacked: MaybeRefOrGetter<boolean | Breakpoint | undefined>
  pagination: {
    perPage: MaybeRefOrGetter<number>
    currentPage: Ref<number>
    sort: {
      iconLeft: MaybeRefOrGetter<boolean>
      isSortable: MaybeRefOrGetter<boolean>
      sortCompare: MaybeRef<BTableSortByComparerFunction<Item> | undefined>
      by: MaybeRefOrGetter<readonly BTableSortBy[] | undefined>
      noLocalSorting: MaybeRefOrGetter<boolean>
      sortNullLast: MaybeRefOrGetter<boolean>
    }
    filter: {
      filterFunction: MaybeRef<BTableFilterFunction<Item> | undefined>
      filter: MaybeRefOrGetter<string | undefined>
      filterable: MaybeRefOrGetter<readonly string[] | undefined>
    }
  }
  provider: {
    noProviderSorting: MaybeRefOrGetter<boolean>
    noProviderPaging: MaybeRefOrGetter<boolean>
    noProviderFiltering: MaybeRefOrGetter<boolean>
    usesProvider: MaybeRefOrGetter<boolean>
  }
  events: {
    onChange: (items: readonly Item[]) => void
  }
}) => {
  const sortByModelResolved = readonly(toRef(pagination.sort.by))
  const isSortableResolved = readonly(toRef(pagination.sort.isSortable))
  const filterResolved = readonly(toRef(pagination.filter.filter))
  const usesProviderResolved = readonly(toRef(provider.usesProvider))

  const isFilterableTable = computed(() => filterResolved.value !== undefined)

  const computedFields = computed<TableField<Item>[]>(() =>
    toValue(fields).map((el) => {
      if (!isTableField(el)) {
        const label = startCase(el as string)
        return {
          key: el as string,
          label,
          tdAttrs: getDataCellAttr(toValue(stacked), label),
        }
      }

      const value = sortByModelResolved.value?.find((sb) => el.key === sb.key)
      const sortValue =
        !el.sort || isSortableResolved.value === false
          ? undefined
          : value === undefined
            ? 'none'
            : value.order === 'desc'
              ? 'descending'
              : value.order === 'asc'
                ? 'ascending'
                : 'none'

      // The table's own header attributes; the field's `thAttrs` are merged over them.
      // A function `thAttrs` is called per header cell, so it is merged per call
      const sortAttrs = {
        'aria-sort': sortValue,
        class: {
          'b-table-sort-icon-left': toValue(pagination.sort.iconLeft) && sortValue !== undefined,
        },
      }
      const fieldThAttrs = el.thAttrs
      return {
        ...(el as TableField<Item>),
        thAttrs:
          typeof fieldThAttrs === 'function'
            ? (obj: ThAttrContext) =>
                mergeProps(sortAttrs, (fieldThAttrs as (obj: ThAttrContext) => AttrsValue)(obj))
            : mergeProps(sortAttrs, fieldThAttrs ?? {}),
      }
    }),
  )

  const getFormatter = (value: TableField<Item>): TableFieldFormatter<Item> | undefined =>
    typeof getFieldSort(value).byFormatted === 'function'
      ? (getFieldSort(value).byFormatted as TableFieldFormatter<Item>)
      : value.formatter

  const getFilterFormatter = (value: TableField<Item>): TableFieldFormatter<Item> | undefined =>
    typeof value.filterByFormatted === 'function' ? value.filterByFormatted : value.formatter

  const fieldByKey = computed(() => {
    const map = new Map<string | number | symbol, TableField<Item>>()
    for (const f of computedFields.value) if (isTableField(f)) map.set(f.key, f)
    return map
  })

  const getStringValue = (ob: Item, key: string): string => {
    if (!isTableItem(ob)) return String(ob)

    const sortField = fieldByKey.value.get(key)
    const val = getWithGetter(ob, sortField?.accessor ?? key)
    if (sortField && !!getFieldSort(sortField).byFormatted) {
      const formatter = getFormatter(sortField)
      if (formatter) {
        return String(formatItem(ob, { ...sortField, formatter }))
      }
    }
    return typeof val === 'object' && val !== null ? JSON.stringify(val) : (val?.toString() ?? '')
  }

  const computedItems = computed<Item[]>(() => {
    const filterableValue = toValue(pagination.filter.filterable)
    const filterFunctionValue = unref(pagination.filter.filterFunction)
    const itemsValue = toValue(items)

    const sortByItems = sortByModelResolved.value?.filter((el) => !!el.order)

    const mapItem = (item: Item): Item => {
      if (
        typeof item === 'object' &&
        item !== null &&
        Object.keys(item).some((key) => key.includes('.'))
      ) {
        let newItem: Partial<Item> = {}
        for (const key in item) {
          if (key.includes('.')) {
            newItem = set(newItem, key, item[key])
          } else {
            newItem[key] = item[key]
          }
        }
        return newItem as Item // This should be an items at this point
      }
      return item
    }

    // The same for every item, so they are resolved once per run
    const filterableKeys = filterableValue?.length ? new Set(filterableValue) : undefined
    const needle = filterResolved.value?.toLowerCase() ?? ''

    const isSearchableKey = (key: string) =>
      key[0] !== '_' && (filterableKeys === undefined || filterableKeys.has(key))

    const shouldFilter =
      isFilterableTable.value &&
      (!usesProviderResolved.value || toValue(provider.noProviderFiltering))

    // Searched by what the accessor returns, and not by the item's own value under the field's key.
    // Resolved once per run, so a table without accessors does no extra work per item
    const accessorFields = shouldFilter
      ? [...fieldByKey.value.values()].filter((field) => field.accessor !== undefined)
      : []
    const accessorKeys = new Set(accessorFields.map((field) => field.key))
    const searchableAccessorFields = accessorFields.filter((field) => isSearchableKey(field.key))

    const matchesFilter = (item: Item, key: string, val: unknown): boolean => {
      if (val === null || val === undefined) return false

      const getText = (): string => {
        const filterField = fieldByKey.value.get(key)
        if (filterField?.filterByFormatted) {
          const formatter = getFilterFormatter(filterField)
          if (formatter) {
            return String(formatter({ value: val, key: String(filterField.key), item }))
          }
        }
        // A `Date` has no values of its own; this is the text the cell shows
        return typeof val === 'object' && !(val instanceof Date)
          ? JSON.stringify(Object.values(val))
          : String(val)
      }
      return getText().toLowerCase().includes(needle)
    }

    const filterItem = (item: Item): boolean => {
      if (!isTableItem(item)) return true

      // Gets the whole item, so it runs once per item rather than once per field
      if (typeof filterFunctionValue === 'function') {
        return filterFunctionValue(item, filterResolved.value)
      }

      return (
        Object.entries(item).some(
          ([key, val]) =>
            isSearchableKey(key) && !accessorKeys.has(key) && matchesFilter(item, key, val),
        ) ||
        // Last, so an accessor only runs for an item that nothing else matches
        searchableAccessorFields.some((field) =>
          matchesFilter(item, field.key, getByFieldKey(item, field)),
        )
      )
    }

    const mappedItems = itemsValue.reduce((acc, val) => {
      const item = mapItem(val)
      if (!shouldFilter || filterItem(item)) acc.push(item)

      return acc
    }, [] as Item[])

    if (
      sortByItems?.length &&
      ((isSortableResolved.value === true &&
        !usesProviderResolved.value &&
        !toValue(pagination.sort.noLocalSorting)) ||
        (isSortableResolved.value === true &&
          usesProviderResolved.value &&
          toValue(provider.noProviderSorting)))
    ) {
      const sortCompareValue = unref(pagination.sort.sortCompare)
      const sortNullLastValue = toValue(pagination.sort.sortNullLast)
      // One collator for the whole sort: `localeCompare` with options resolves one on every comparison
      const collator = new Intl.Collator(undefined, { numeric: true })
      // Resolved once per sort key. The sort string and the null check of an item are kept by its
      // index, so `accessor` and `formatter` run once per item instead of once per comparison.
      // They are filled on demand: a second key is only read for items that tie on the first
      const sortKeys = sortByItems.map(({ key, order }) => {
        const field = fieldByKey.value.get(key)
        const strings: string[] = []
        const nulls: boolean[] = []
        return {
          key,
          direction: order === 'asc' ? 1 : -1,
          comparer: getFieldSort(field).compare || sortCompareValue,
          getString: (item: Item, index: number) => (strings[index] ??= getStringValue(item, key)),
          isNull: (item: Item, index: number) =>
            (nulls[index] ??=
              !isTableItem(item) || getWithGetter(item, field?.accessor ?? key) == null),
        }
      })
      // Multi-sort
      return mappedItems
        .map((item, index) => ({ item, index }))
        .sort((a, b) => {
          for (const { key, direction, comparer, getString, isNull } of sortKeys) {
            // Handle sortNullLast: null/undefined values always sort last, regardless of sort direction
            // Only applies to internal sort (no custom comparer)
            if (sortNullLastValue && !comparer) {
              const aIsNull = isNull(a.item, a.index)
              const bIsNull = isNull(b.item, b.index)
              if (aIsNull && bIsNull) continue
              if (aIsNull) return 1
              if (bIsNull) return -1
            }

            const comparison = comparer
              ? comparer(a.item, b.item, key)
              : collator.compare(getString(a.item, a.index), getString(b.item, b.index))

            if (comparison !== 0) return comparison * direction
          }
          return 0 // items are equal
        })
        .map(({ item }) => item)
    }

    return mappedItems
  })

  /** The rows of the current page, and the index of its first row in `computedItems` */
  const computedPage = computed<{ items: Item[]; offset: number }>(() => {
    const perPageNumber = toValue(pagination.perPage)
    const currentPageNumber = toValue(pagination.currentPage)
    if (
      Number.isNaN(perPageNumber) ||
      (usesProviderResolved.value && !toValue(provider.noProviderPaging))
    ) {
      return { items: computedItems.value, offset: 0 }
    }

    const pageSize = perPageNumber || Number.POSITIVE_INFINITY
    // `0 * Infinity` is NaN, so the first page is handled apart
    const offset = currentPageNumber === 1 ? 0 : (currentPageNumber - 1) * pageSize
    return { items: computedItems.value.slice(offset, currentPageNumber * pageSize), offset }
  })
  const computedDisplayItems = computed(() => computedPage.value.items)

  watch(filterResolved, () => {
    pagination.currentPage.value = 1
  })
  watch(computedDisplayItems, (v) => {
    events.onChange([...v])
  })

  return {
    items: computedItems,
    displayItems: computedDisplayItems,
    pageOffset: computed(() => computedPage.value.offset),
    getStringValue,
    fields: computedFields,
    isFilterableTable,
  }
}

export const useTableKeyboardNavigationInjector = ({
  isSortable,
  selectable,
  noSelectOnClick,
}: {
  selectable: MaybeRefOrGetter<boolean>
  noSelectOnClick: MaybeRefOrGetter<boolean>
  isSortable: MaybeRefOrGetter<boolean>
}) => {
  // Provide keyboard navigation state to child components
  const keyboardRowNavigation = computed(() => !!(toValue(selectable) && !toValue(noSelectOnClick)))
  const keyboardHeaderNavigation = computed(() => !!toValue(isSortable))

  provide(tableKeyboardNavigationKey, {
    rowNavigation: keyboardRowNavigation,
    headerNavigation: keyboardHeaderNavigation,
  })
}

export const useTableSelectedItems = <Item>({
  selectable,
  selectMode,
  selectedItems,
  events,
  primaryKey,
  allItems,
  pageOffset,
}: {
  /** The rows of all pages, filtered and sorted */
  allItems: MaybeRefOrGetter<readonly Item[]>
  /** The index in `allItems` of the page's first row. The `index` of a clicked row counts from it */
  pageOffset: MaybeRefOrGetter<number>
  selectable: MaybeRefOrGetter<boolean>
  selectMode: MaybeRefOrGetter<BTableSelectMode>
  primaryKey: MaybeRef<TablePrimaryKey<Item> | undefined>
  selectedItems: Ref<readonly unknown[]>
  events: {
    onRowSelected: (item: unknown) => void
    onRowUnselected: (item: unknown) => void
  }
}): TableSelectedReturn<Item> => {
  const selectableResolved = readonly(toRef(selectable))
  const selectModeResolved = readonly(toRef(selectMode))
  // Not readonly(toRef(allItems)): its items are readonly proxies, which `setAll` would put in the
  // model
  const allItemsResolved = computed(() => toValue(allItems))

  const utils = useItemTracker({
    allItems: allItemsResolved,
    primaryKey,
    selectedItems,
  })

  watch(selectedItems, (newValue, oldValue) => {
    // Raw, so an item that is only swapped for a proxy of itself (or back) emits nothing
    const previousSelection = toRawSet(oldValue)
    const nextSelection = toRawSet(newValue)

    Array.from(oldValue)
      .filter((item) => !nextSelection.has(toRaw(item)))
      .forEach((item) => {
        events.onRowUnselected(item)
      })
    Array.from(newValue)
      .filter((item) => !previousSelection.has(toRaw(item)))
      .forEach((item) => {
        events.onRowSelected(item)
      })
  })

  /**
   * `range` mode: the row a Shift range starts from, by its key (`utils.get`), so it survives
   * sorting, and its index in all rows, which tells equal rows (duplicate primitives) apart. Set
   * by a click without Shift (and a Ctrl / Cmd click that selects a row); Shift clicks keep it, so
   * a range can be adjusted from the same start. Dropped when the selection empties or the primary
   * key changes
   */
  let anchor: { key: unknown; index: number } | undefined
  const getAnchorKey = (item: Item) => toRaw(utils.get(item))
  /**
   * Where the anchor is in all rows now, or -1: none yet, its row is filtered out, or a provider
   * loaded another page
   */
  const getAnchorIndex = (rows: readonly Item[]) => {
    if (anchor === undefined) return -1
    const { key, index } = anchor
    const row = rows[index]
    if (row !== undefined && getAnchorKey(row) === key) return index
    return rows.findIndex((item) => getAnchorKey(item) === key)
  }
  watch(
    () => selectedItems.value.length === 0,
    (empty) => {
      if (empty) anchor = undefined
    },
  )
  watch(
    () => toValue(primaryKey),
    () => {
      anchor = undefined
    },
  )

  const handleRowSelection = ({
    item,
    index,
    shiftClicked = false,
    ctrlClicked = false,
    metaClicked = false,
  }: {
    item: Item
    index: number
    shiftClicked?: boolean
    ctrlClicked?: boolean
    metaClicked?: boolean
  }) => {
    if (!selectableResolved.value) return

    if (selectModeResolved.value === 'single' || selectModeResolved.value === 'multi') {
      // Do nothing when these items are held
      if (shiftClicked || ctrlClicked) return
      // Delete if item is in
      if (utils.has(item)) {
        utils.remove(item)
      } else {
        if (selectModeResolved.value === 'single') {
          utils.set([item])
        } else {
          utils.add(item)
        }
      }
    } else {
      // The anchor and the clicked row are both positions in all rows, so a range can span pages
      const rows = allItemsResolved.value
      const rowIndex = toValue(pageOffset) + index
      const anchorIndex = getAnchorIndex(rows)
      if (shiftClicked && anchorIndex !== -1) {
        // Range from the anchor to the clicked row. The anchor stays where it is
        const range = rows.slice(
          Math.min(anchorIndex, rowIndex),
          Math.max(anchorIndex, rowIndex) + 1,
        )
        if (ctrlClicked || metaClicked) {
          // Ctrl / Cmd + Shift adds the range to the selection
          const selected = toRawSet(selectedItems.value)
          selectedItems.value = [
            ...selectedItems.value,
            ...range.map(utils.get).filter((value) => !selected.has(toRaw(value))),
          ]
        } else {
          utils.set(range)
        }
      } else if (ctrlClicked || metaClicked) {
        // Toggle the row; a row that gets selected becomes the anchor
        if (utils.has(item)) {
          utils.remove(item)
        } else {
          utils.add(item)
          anchor = { key: getAnchorKey(item), index: rowIndex }
        }
      } else {
        // A plain click, or Shift with no anchor in the rows: select just this row and anchor there
        utils.set([item])
        anchor = { key: getAnchorKey(item), index: rowIndex }
      }
    }
  }

  return {
    ...utils,
    handleRowSelection,
    clear: () => {
      if (!selectableResolved.value) return

      utils.clear()
    },
    setAll: () => {
      if (!selectableResolved.value || selectModeResolved.value === 'single') return

      utils.setAll()
    },
    add: (item: Item) => {
      if (!selectableResolved.value || utils.has(item)) return

      if (selectModeResolved.value === 'single') {
        utils.set([item])
      } else {
        utils.add(item)
      }
    },
    remove: (item: Item) => {
      if (!selectableResolved.value) return

      utils.remove(item)
    },
    has: (item: Item) => {
      if (!selectableResolved.value) return false

      return utils.has(item)
    },
  }
}

export const useTableProvider = <Item>({
  items,
  provider,
  busy,
  currentPage,
  debounce,
  perPage,
  noProvider,
  noProviderFiltering,
  noProviderPaging,
  noProviderSorting,
  filter,
  sortBy,
  events,
}: {
  items: Ref<readonly Item[]>
  sortBy: MaybeRefOrGetter<readonly BTableSortBy[] | undefined>
  currentPage: MaybeRefOrGetter<number>
  perPage: MaybeRefOrGetter<number>
  filter: MaybeRefOrGetter<string | undefined>
  busy: Ref<boolean>
  provider: MaybeRef<BTableProvider<Item> | undefined>
  debounce: {
    wait: MaybeRefOrGetter<number>
    maxWait: MaybeRefOrGetter<number>
  }
  noProvider: MaybeRefOrGetter<readonly NoProviderTypes[] | undefined>
  noProviderPaging: MaybeRefOrGetter<boolean>
  noProviderSorting: MaybeRefOrGetter<boolean>
  noProviderFiltering: MaybeRefOrGetter<boolean>
  events: {
    onFiltered: () => void
  }
}) => {
  const providerResolved = readonly(toRef(provider))
  const currentPageResolved = readonly(toRef(currentPage))
  const perPageResolved = readonly(toRef(perPage))
  const sortByResolved = readonly(toRef(sortBy))
  const filterResolved = readonly(toRef(filter))

  const usesProvider = computed(() => providerResolved.value !== undefined)

  // AbortController for canceling previous provider requests
  let abortController: AbortController | null = null

  const callItemsProvider = async () => {
    if (!usesProvider.value || providerResolved.value === undefined) return

    // Cancel any previous request
    if (abortController) {
      abortController.abort()
    }

    // Create a new AbortController for this request
    abortController = new AbortController()
    const { signal } = abortController

    busy.value = true
    try {
      const response = providerResolved.value({
        currentPage: currentPageResolved.value,
        filter: filterResolved.value,
        sortBy: sortByResolved.value,
        perPage: perPageResolved.value,
        signal,
      })
      const returnValue = response instanceof Promise ? await response : response

      // Check if this request was aborted
      if (signal.aborted) return

      if (returnValue === undefined) return
      items.value = returnValue
    } catch (error) {
      // Ignore AbortError, re-throw others
      if (error instanceof Error && error.name === 'AbortError') return
      throw error
    } finally {
      // Only set busy to false if this request wasn't aborted (to avoid race condition)
      if (!signal.aborted) {
        busy.value = false
      }
    }
  }

  // Debounced version of callItemsProvider for filter changes to prevent rapid successive calls
  const debouncedCallItemsProvider = useDebounceFn(callItemsProvider, debounce.wait, {
    maxWait: debounce.maxWait,
  })

  const providerPropsWatch = async (prop: string, val: unknown, oldVal: unknown) => {
    if (deepEqual(val, oldVal)) return

    //stop provide when paging
    const inNoProvider = (key: NoProviderTypes) => toValue(noProvider)?.includes(key) === true
    const noProvideWhenPaging =
      (prop === 'currentPage' || prop === 'perPage') &&
      (inNoProvider('paging') || toValue(noProviderPaging) === true)
    const noProvideWhenFiltering =
      prop === 'filter' && (inNoProvider('filtering') || toValue(noProviderFiltering) === true)
    const noProvideWhenSorting =
      (prop === 'sortBy' || prop === 'sortDesc') &&
      (inNoProvider('sorting') || toValue(noProviderSorting) === true)

    if (noProvideWhenPaging || noProvideWhenFiltering || noProvideWhenSorting) return

    if (usesProvider.value === true) {
      // Always use debounced version (when debounce is 0, it's immediate)
      await debouncedCallItemsProvider()
    }

    if (!(prop === 'currentPage' || prop === 'perPage')) {
      events.onFiltered()
    }
  }

  watch(filterResolved, async (filter, oldFilter) => {
    await providerPropsWatch('filter', filter, oldFilter)
  })
  watch(currentPageResolved, async (val, oldVal) => {
    await providerPropsWatch('currentPage', val, oldVal)
  })
  watch(perPageResolved, async (val, oldVal) => {
    await providerPropsWatch('perPage', val, oldVal)
  })
  watch(
    sortByResolved,
    async (val, oldVal) => {
      await providerPropsWatch('sortBy', val, oldVal)
    },
    { deep: true },
  )

  watch(providerResolved, async (newValue) => {
    // Reset the internal values if the provider stops getting used
    if (newValue === undefined) {
      items.value = []
      return
    }
    // Otherwise we should refresh the table on such a change
    await callItemsProvider()
  })

  onMounted(async () => {
    await callItemsProvider()
  })

  return {
    usesProvider,
    callItemsProvider,
  }
}

export const useTableSort = <Item>({
  fields,
  sortBy,
  initialSortDirection,
  multisort,
  mustSort,
  events,
}: {
  fields: MaybeRefOrGetter<readonly TableFieldRaw<Item>[]>
  sortBy: Ref<readonly BTableSortBy[] | undefined>
  initialSortDirection: MaybeRefOrGetter<BTableInitialSortDirection>
  mustSort: MaybeRefOrGetter<boolean>
  multisort: MaybeRefOrGetter<boolean>
  events: {
    onSorted: (sortBy: BTableSortBy) => void
  }
}) => {
  const isSortable = computed(
    () =>
      sortBy.value !== undefined ||
      toValue(fields).some((field) => typeof field === 'object' && field !== null && !!field.sort),
  )

  const handleFieldSorting = (field: TableField<Item>) => {
    if (!isSortable.value) return

    const fieldKey = typeof field === 'object' && field !== null ? field.key : field
    const fieldSortable = typeof field === 'object' && field !== null ? !!field.sort : false

    if (!(isSortable.value === true && fieldSortable === true)) return

    // Get the last sorted direction from the current sort model (last entry with a defined order)
    //   Exclude the current column if it's already in the sortBy array
    const getLastSortDirection = (): BTableSortByOrder =>
      sortBy.value?.findLast((sort) => sort.order !== undefined && sort.key !== fieldKey)?.order ??
      'asc'

    // Determine initial sort direction for new sorts
    const getInitialSortDirection = (): BTableSortByOrder => {
      // Handle field-level prop
      const fieldInitialDirection = getFieldSort(field).initialDirection
      if (fieldInitialDirection) {
        if (fieldInitialDirection === 'last') {
          return getLastSortDirection()
        }
        return fieldInitialDirection
      }
      const initialSortDirectionValue = toValue(initialSortDirection)
      // Handle table-level prop
      if (initialSortDirectionValue) {
        if (initialSortDirectionValue === 'last') {
          return getLastSortDirection()
        }
        return initialSortDirectionValue
      }
      return 'asc'
    }

    const resolveOrder = (val: BTableSortByOrder | undefined): BTableSortByOrder | undefined => {
      // New sort: honor the configured initial direction
      if (val === undefined) return getInitialSortDirection()
      // Determine initial direction for this field
      const initial = getInitialSortDirection()
      const must = isFieldMustSort(field, toValue(mustSort))
      if (val === 'asc') {
        if (initial === 'desc') {
          // If mustSort, cycle asc -> desc, else asc -> undefined
          return must ? 'desc' : undefined
        }
        // If initial is asc, cycle asc -> desc -> undefined (or asc if mustSort)
        return 'desc'
      }
      if (val === 'desc') {
        if (initial === 'desc') {
          return 'asc'
        }
        // If mustSort, cycle desc -> asc, else desc -> undefined
        return must ? 'asc' : undefined
      }
      return undefined
    }

    const index = sortBy.value?.findIndex((el) => el.key === fieldKey) ?? -1
    const originalValue = sortBy.value?.[index]
    const updatedValue: BTableSortBy =
      // If value is new, we use the field's initialSortDirection or default to ascending
      // Otherwise we make a temp copy of the value
      index === -1 || !originalValue
        ? { key: fieldKey as string, order: getInitialSortDirection() }
        : { ...originalValue }

    /**
     * @returns the updated value to emit for sorted
     */
    const handleMultiSort = (): BTableSortBy => {
      const tmp = [...(sortBy.value ?? [])]
      const val = updatedValue
      if (index === -1) {
        tmp.push(val)
      } else {
        const order = resolveOrder(val.order)
        if (order) {
          val.order = order
          tmp.splice(index, 1, val)
        } else {
          // Remove the value from the array and emit cleared sort for this key
          val.order = undefined
          tmp.splice(index, 1)
        }
      }
      sortBy.value = tmp
      return val
    }

    /**
     * @returns the updated value to emit for sorted
     */
    const handleSingleSort = (): BTableSortBy => {
      const order = index === -1 ? updatedValue.order : resolveOrder(updatedValue.order)
      const val = {
        ...updatedValue,
        order,
      }
      sortBy.value = order ? [val] : []
      return val
    }

    // Then emit the returned updated value
    events.onSorted(toValue(multisort) === true ? handleMultiSort() : handleSingleSort())
    // emit('sorted', toValue(multisort) === true ? handleMultiSort() : handleSingleSort())
  }

  return {
    isSortable,
    handleFieldSorting,
  }
}
