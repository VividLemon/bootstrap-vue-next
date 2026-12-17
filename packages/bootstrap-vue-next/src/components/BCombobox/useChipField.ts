import {
  computed,
  type MaybeRef,
  type MaybeRefOrGetter,
  nextTick,
  readonly,
  type Ref,
  shallowRef,
  toValue,
} from 'vue'
import { getSafeWindow } from '../../utils/dom'
import type { ChipProps } from '../../types'

export interface UseChipFieldOptions {
  /** The `.combobox-control` element that holds the chips and the input */
  root: Readonly<Ref<HTMLElement | null>>
  /** The text input (`.form-ghost`) */
  input: Readonly<Ref<HTMLInputElement | null>>
  /** The chip labels, in model order (pass a `ComputedRef`) */
  labels: MaybeRef<readonly string[]>
  /** Whether the field is disabled: no chip selection, keyboard or removal */
  disabled: MaybeRefOrGetter<boolean>
  /**
   * Removes the chips at these indices (cancelable per chip) and commits the model once. Returns
   * the indices that were removed
   */
  removeIndices: (indices: readonly number[]) => ReadonlySet<number>
  /** Called with the selected labels, in model order, whenever the chip selection changes */
  onSelect?: (labels: string[]) => void
  /** `tabindex` of each chip: `0` puts chips in the tab order, `-1` (v6 Combobox) does not */
  chipTabindex?: 0 | -1
  /** Called before a chip gets focus from the keyboard or a click (the Combobox closes its menu) */
  beforeChipFocus?: () => void
}

/**
 * Chip selection and the chip keyboard of `BCombobox` with `multiple`. A port of Bootstrap v6
 * alpha.2 `combobox.ts` (its chip half, formerly `chips.ts`). Kept apart from the SFC for size.
 *
 * Chips are selected by index, so duplicate values stay distinguishable. They are found by
 * `data-bs-chip-value`, which `chipProps` puts on every chip, in document order (= model order).
 *
 * - Input: Backspace / Delete with an empty input, or ← (→ in RTL) at its start, selects and
 *   focuses the last chip (Shift adds it to the selection). Ctrl / Cmd+A with an empty input
 *   selects every chip
 * - Chip: Backspace / Delete remove the selected chips; ← / → move (Shift extends from the
 *   anchor), past the last chip back to the input; Home selects the first chip, Shift+End extends
 *   to the last; End / Escape clear the selection and return to the input; Ctrl / Cmd+A selects
 *   all
 * - Click selects a chip, Ctrl / Cmd+click toggles it, Shift+click selects a range
 *
 * @internal
 */
export const useChipField = ({
  root,
  input,
  labels,
  disabled,
  removeIndices,
  onSelect,
  chipTabindex = 0,
  beforeChipFocus,
}: UseChipFieldOptions) => {
  const selected = shallowRef<ReadonlySet<number>>(new Set())
  let anchor: number | null = null

  const sortedSelection = computed(() => [...selected.value].sort((a, b) => a - b))

  const setSelection = (next: ReadonlySet<number>) => {
    selected.value = next
    onSelect?.(sortedSelection.value.map((i) => toValue(labels)[i] ?? ''))
  }

  const clearSelection = () => {
    anchor = null
    if (selected.value.size === 0) return
    setSelection(new Set())
  }

  const selectChip = (
    index: number,
    {
      addToSelection = false,
      rangeSelect = false,
    }: { addToSelection?: boolean; rangeSelect?: boolean } = {},
  ) => {
    if (index < 0 || index >= toValue(labels).length) return
    if (rangeSelect && anchor !== null) {
      const next = new Set(addToSelection ? selected.value : [])
      for (let i = Math.min(anchor, index); i <= Math.max(anchor, index); i++) next.add(i)
      setSelection(next)
    } else if (addToSelection) {
      const next = new Set(selected.value)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
        anchor = index
      }
      setSelection(next)
    } else {
      anchor = index
      setSelection(new Set([index]))
    }
  }

  const selectAll = () => {
    if (toValue(labels).length === 0) return
    anchor ??= 0
    setSelection(new Set(toValue(labels).map((_, i) => i)))
  }

  const chipElements = (): HTMLElement[] =>
    root.value ? [...root.value.querySelectorAll<HTMLElement>('[data-bs-chip-value]')] : []

  const chipProps = (index: number): ChipProps => ({
    'data-bs-chip-value': toValue(labels)[index] ?? '',
    tabindex: chipTabindex,
    'aria-pressed': selected.value.has(index) ? 'true' : undefined,
  })

  const focusChip = (index: number) => {
    beforeChipFocus?.()
    chipElements()[index]?.focus()
  }

  const focusInput = () => {
    input.value?.focus()
  }

  /** Shifts the selection and the anchor past chips that were removed */
  const afterRemove = (removed: ReadonlySet<number>) => {
    if (removed.size === 0) return
    const shift = (i: number) => i - [...removed].filter((r) => r < i).length
    const next = new Set<number>()
    for (const i of selected.value) if (!removed.has(i)) next.add(shift(i))
    anchor = anchor === null || removed.has(anchor) ? null : shift(anchor)
    if (next.size !== selected.value.size || [...next].some((i) => !selected.value.has(i))) {
      setSelection(next)
    }
  }

  const remove = (indices: readonly number[]): boolean => {
    const removed = removeIndices(indices)
    afterRemove(removed)
    return removed.size > 0
  }

  const removeSelected = () => {
    remove([...selected.value])
    clearSelection()
    focusInput()
  }

  /** Clears the selection without emitting (the model was reset) */
  const reset = () => {
    selected.value = new Set()
    anchor = null
  }

  const isRtl = (el: Element | null) =>
    !!el && getSafeWindow()?.getComputedStyle(el).direction === 'rtl'

  const isComposing = (event: KeyboardEvent) => event.isComposing || event.keyCode === 229

  /**
   * The chip keys of the input. Returns `true` when the event was handled
   */
  const onInputKeydown = (event: KeyboardEvent): boolean => {
    const el = input.value
    if (!el || isComposing(event) || toValue(disabled)) return false
    const last = toValue(labels).length - 1
    if (last < 0) return false
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
      if (el.value) return false
      event.preventDefault()
      selectAll()
      focusChip(last)
      return true
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return false
    const previousKey = isRtl(el) ? 'ArrowRight' : 'ArrowLeft'
    const backwardDelete = (event.key === 'Backspace' || event.key === 'Delete') && el.value === ''
    const atStart = event.key === previousKey && el.selectionStart === 0 && el.selectionEnd === 0
    if (!backwardDelete && !atStart) return false
    event.preventDefault()
    selectChip(last, event.shiftKey ? { addToSelection: true } : {})
    focusChip(last)
    return true
  }

  const chipIndexOf = (target: EventTarget | null): number =>
    target instanceof Node ? chipElements().findIndex((el) => el.contains(target)) : -1

  const onChipKeydown = (event: KeyboardEvent) => {
    if (event.target === input.value || isComposing(event)) return
    const index = chipIndexOf(event.target)
    if (index === -1) return
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault()
      selectAll()
      return
    }
    switch (event.key) {
      case 'Backspace':
      case 'Delete': {
        event.preventDefault()
        if (toValue(disabled)) return
        if (!selected.value.has(index)) selectChip(index)
        const nextIndex = Math.min(index, toValue(labels).length - selected.value.size - 1)
        removeSelected()
        void nextTick(() => {
          const remaining = toValue(labels).length
          if (remaining > 0 && nextIndex >= 0) {
            const focusIndex = Math.min(nextIndex, remaining - 1)
            focusChip(focusIndex)
            selectChip(focusIndex)
          }
        })
        break
      }
      case 'ArrowLeft':
      case 'ArrowRight': {
        event.preventDefault()
        const forward = (event.key === 'ArrowRight') !== isRtl(input.value)
        const target = index + (forward ? 1 : -1)
        if (target >= toValue(labels).length) {
          clearSelection()
          focusInput()
        } else {
          const to = Math.max(0, target)
          selectChip(to, event.shiftKey ? { rangeSelect: true } : {})
          focusChip(to)
        }
        break
      }
      case 'Home':
        event.preventDefault()
        selectChip(0, event.shiftKey ? { rangeSelect: true } : {})
        focusChip(0)
        break
      case 'End':
        event.preventDefault()
        if (event.shiftKey) {
          selectChip(toValue(labels).length - 1, { rangeSelect: true })
          focusChip(toValue(labels).length - 1)
        } else {
          clearSelection()
          focusInput()
        }
        break
      case 'Escape':
        event.preventDefault()
        clearSelection()
        focusInput()
        break
    }
  }

  /**
   * Clicks on chips. Returns `true` when the click was on a chip (or its dismiss button)
   */
  const onChipClick = (event: MouseEvent): boolean => {
    const target = event.target as Element
    const index = chipIndexOf(target)
    if (index === -1) return false
    if (toValue(disabled) || target.closest('.chip-dismiss')) return true
    event.preventDefault()
    selectChip(index, {
      addToSelection: event.metaKey || event.ctrlKey,
      rangeSelect: event.shiftKey,
    })
    focusChip(index)
    return true
  }

  const selection = {
    add: (index: number) => {
      if (index < 0 || index >= toValue(labels).length || selected.value.has(index)) return
      setSelection(new Set([...selected.value, index]))
    },
    remove: (index: number) => {
      if (!selected.value.has(index)) return
      const next = new Set(selected.value)
      next.delete(index)
      if (anchor === index) anchor = null
      setSelection(next)
    },
    set: (indices: readonly number[]) => {
      anchor = null
      setSelection(new Set(indices.filter((i) => i >= 0 && i < toValue(labels).length)))
    },
    setAll: selectAll,
    clear: clearSelection,
    has: (index: number) => selected.value.has(index),
    selectedItems: readonly(
      computed(() => sortedSelection.value.map((i) => toValue(labels)[i] ?? '')),
    ),
  }

  return {
    selected: readonly(selected),
    chipProps,
    chipElements,
    clearSelection,
    focusChip,
    focusInput,
    onChipClick,
    onChipKeydown,
    onInputKeydown,
    remove,
    removeSelected,
    reset,
    selectChip,
    selection,
  }
}
