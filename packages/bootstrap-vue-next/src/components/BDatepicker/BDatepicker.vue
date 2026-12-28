<template>
  <!-- Three independent pieces. The hidden input carries the value in form submissions, only when
  `name` is set (the visible trigger is read-only and shows formatted text, not ISO dates). Then
  either `inline`, the calendar rendered in place with no popup (v6 `data-bs-inline`), or, by
  default, a BMenu popup opened by a trigger. The trigger is the `activator` slot if given, else a
  button (`button` prop), else a read-only input -->
  <input
    v-if="uiProps.name"
    type="hidden"
    :name="uiProps.name"
    :form="uiProps.form"
    :value="selectedDates.join(',')"
    :disabled="uiProps.disabled || undefined"
  />
  <div
    v-if="uiProps.inline"
    :id="computedId"
    v-bind="$attrs"
    class="b-datepicker-inline"
    :data-bs-selection-mode="mode"
  >
    <div ref="host" @keydown.capture="onCalendarKeydown" />
    <span class="visually-hidden" role="status">{{ rangeStatus }}</span>
  </div>
  <BMenu
    v-else
    :id="computedId"
    ref="menu"
    v-model="open"
    auto-close="outside"
    :disabled="uiProps.disabled || uiProps.readonly"
    :placement="uiProps.placement"
    :reference="anchor"
    :teleport-to="teleportTarget"
    :no-transition="uiProps.noTransition"
    :menu-attrs="menuAttrs"
    @show="emit('show', $event)"
    @shown="emit('shown', $event)"
    @hide="emit('hide', $event)"
    @hidden="onHidden"
    @show-prevented="emit('show-prevented', $event)"
    @hide-prevented="emit('hide-prevented', $event)"
    @toggle="emit('toggle', $event)"
    @toggle-prevented="emit('toggle-prevented', $event)"
  >
    <template #activator="scope">
      <slot
        name="activator"
        v-bind="{
          ...scope,
          props: {
            ...scope.props,
            ref: (el) => setTrigger(el, scope.props.ref),
            'aria-haspopup': 'dialog',
          },
          text: displayText,
        }"
      >
        <BButton
          v-if="uiProps.button"
          v-bind="$attrs"
          :ref="(el) => setTrigger(el, scope.props.ref)"
          :class="scope.props.class"
          variant="outline"
          :color="{ theme: 'secondary' }"
          :size="uiProps.size"
          :disabled="uiProps.disabled"
          aria-haspopup="dialog"
          :aria-expanded="scope.props['aria-expanded']"
          :aria-controls="scope.props['aria-controls']"
          :data-bs-selection-mode="mode"
          @click="scope.props.onClick"
          @keydown="scope.props.onKeydown"
        >
          <span data-bs-datepicker-display>{{ displayText || uiProps.placeholder }}</span>
        </BButton>
        <BFormInput
          v-else
          v-bind="$attrs"
          :id="scope.props.id"
          :ref="(el) => setTrigger(el, scope.props.ref)"
          :class="scope.props.class"
          :model-value="displayText"
          :form="uiProps.form"
          :placeholder="uiProps.placeholder"
          :disabled="uiProps.disabled"
          :required="uiProps.required"
          :size="uiProps.size"
          :state="uiProps.state"
          :aria-invalid="uiProps.ariaInvalid"
          autocomplete="off"
          readonly
          aria-haspopup="dialog"
          :aria-expanded="scope.props['aria-expanded']"
          :aria-controls="scope.props['aria-controls']"
          @click="scope.props.onClick"
          @keydown="(event: KeyboardEvent) => onInputKeydown(event, scope.props.onKeydown)"
        />
      </slot>
    </template>
    <div ref="host" @keydown.capture="onCalendarKeydown" />
    <span class="visually-hidden" role="status">{{ rangeStatus }}</span>
  </BMenu>
</template>

<script setup lang="ts" generic="Mode extends DatepickerSelectionMode = 'single'">
import { useMediaQuery } from '@vueuse/core'
import {
  type ComponentPublicInstance,
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import { Calendar, type DateAny, months, type Options, type Range } from 'vanilla-calendar-pro'
import BButton from '../BButton/BButton.vue'
import BFormInput from '../BFormInput/BFormInput.vue'
import BMenu from '../BMenu/BMenu.vue'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { formatIsoDates, parseIsoDate, toIsoDate } from '../../utils/date'
import { getSafeDocument } from '../../utils/dom'
import { formAdornKey } from '../../utils/keys'
import { breakpointWidths } from '../../utils/responsive'
import type { BvTriggerableEvent } from '../../utils'
import type {
  BDatepickerEmits,
  BDatepickerProps,
  BDatepickerSlots,
  DatepickerSelectionMode,
  DatepickerValue,
} from '../../types'

// Fallthrough attrs go to the trigger (the input or the button), or to the inline wrapper
defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(defineProps<Omit<BDatepickerProps<Mode>, 'modelValue' | 'open'>>(), {
  ariaInvalid: undefined,
  button: false,
  dateFormat: undefined,
  dateMax: undefined,
  dateMin: undefined,
  disabled: false,
  disabledDates: undefined,
  disabledWeekdays: undefined,
  displayMonthsCount: 1,
  firstWeekday: 1,
  form: undefined,
  id: undefined,
  inline: false,
  locale: undefined,
  name: undefined,
  noTransition: false,
  placeholder: undefined,
  placement: 'bottom-start',
  rangeEndMessage: 'Choose an end date.',
  readonly: false,
  required: false,
  // The runtime default of a generic prop
  selectionMode: 'single' as never,
  size: undefined,
  state: undefined,
  teleportTo: undefined,
  vcpOptions: undefined,
})
const props = useDefaults(_props, 'BDatepicker')
// The template reads the props through `uiProps`, the same object typed without the `Mode`
// generic. In a generic component vue-tsc types the template's `props` as `unknown`, so every
// `props.x` there is an error. The script sees the right types and keeps using `props`
const uiProps = props as Readonly<Omit<BDatepickerProps, 'modelValue' | 'open'>>
const emit = defineEmits<BDatepickerEmits<Mode>>()
defineSlots<BDatepickerSlots>()

// `null` is the empty value of every mode (a `multiple` or range model may also be `[]`)
const modelValue = defineModel<DatepickerValue<NoInfer<Mode>>>({
  default: null as never,
})
const open = defineModel<boolean>('open', { default: false })

const computedId = useId(() => props.id, 'datepicker')
// `selectionMode` reads as `Mode | undefined`: the `'single' as never` default above gives the
// prop its runtime default but not a type that rules out `undefined`. This narrows it once, for
// everything below
const mode = computed(() => (props.selectionMode ?? 'single') as DatepickerSelectionMode)
const menu = useTemplateRef('menu')
const host = useTemplateRef<HTMLElement>('host')

/** The model as a list of ISO dates, whatever the mode */
const selectedDates = computed<string[]>(() => {
  const value = modelValue.value as string | readonly string[] | null | undefined
  if (value === null || value === undefined || value === '') return []
  return (typeof value === 'string' ? [value] : [...value]).filter((date) => !!parseIsoDate(date))
})

// Without `locale`, the server and the browser can format with different default locales, so the
// server (and hydration) renders ISO dates and the browser formats them once mounted
const isMounted = ref(false)
const displayText = computed(() =>
  props.locale || isMounted.value
    ? formatIsoDates(selectedDates.value, mode.value, props.locale, props.dateFormat)
    : selectedDates.value.join(mode.value === 'multiple-ranged' ? ' – ' : ', '),
)

// The first date of a range, while the user picks the second (v6 `_pendingRange`)
const pendingRange = ref(false)
const rangeStatus = computed(() => (pendingRange.value ? props.rangeEndMessage : ''))

// v6 shows one month below the `sm` breakpoint (576px) when a popup would show several
const isNarrow = useMediaQuery(`(width < ${breakpointWidths.sm}px)`)
const displayMonthsCount = computed(() => {
  // A whole number from 1 to 12 (VCP's range); `NaN` (an unparsable value) falls back to 1
  const count = Math.min(
    12,
    Math.max(1, Number.parseInt(String(props.displayMonthsCount), 10) || 1),
  )
  return count > 1 && !props.inline && isNarrow.value ? 1 : count
})

// The trigger: the input or the button, or what the activator slot binds
const trigger = shallowRef<HTMLElement | null>(null)
const setTrigger = (
  el: Element | ComponentPublicInstance | null,
  menuRef: (el: Element | ComponentPublicInstance | null) => void,
) => {
  menuRef(el)
  const node = el instanceof Element ? el : ((el?.$el as Element | null | undefined) ?? null)
  trigger.value = node instanceof HTMLElement ? node : null
}
// Inside `BFormAdorn` the popup lines up with the wrapper (v6 `positionElement` auto-detection)
const anchor = computed(() => trigger.value?.closest<HTMLElement>('.form-adorn') ?? null)
// The adorn wrapper is a `<label>`, which can't hold the popup's buttons (and a click on the popup
// would activate the input), so there the popup moves next to the wrapper once mounted
const inFormAdorn = inject(formAdornKey, false)
const teleportTarget = computed(
  () => props.teleportTo ?? (inFormAdorn ? (anchor.value?.parentElement ?? undefined) : undefined),
)

// The popup is a dialog named after the trigger's label (v6 `_getCalendarLabel`)
const dialogLabel = ref<string>()
const readDialogLabel = () => {
  const el = trigger.value
  if (!el) return undefined
  const label = el.getAttribute('aria-label')
  if (label) return label
  const labels = (el as HTMLInputElement).labels
  return labels?.length
    ? Array.from(labels, (l) => l.textContent?.trim())
        .filter(Boolean)
        .join(' ') || undefined
    : undefined
}
const menuAttrs = computed(() => ({
  class: 'b-datepicker-menu',
  role: 'dialog',
  'aria-label': dialogLabel.value,
  'data-bs-selection-mode': mode.value,
}))

const calendarOptions = computed<Options>(() => {
  const count = displayMonthsCount.value
  return {
    // Defaults that `vcpOptions` may override
    selectedTheme: 'system',
    themeAttrDetect: '[data-bs-theme]',
    ...props.vcpOptions,
    // The keys the component owns come last, so `vcpOptions` can't override them (its type leaves
    // them out, this also holds for untyped callers)
    // vanilla-calendar-pro v3.4+ ships optional features as extensions. Like v6, only `months`,
    // which `displayMonthsCount` needs
    extensions: [months],
    inputMode: false,
    type: count > 1 ? 'multiple' : 'default',
    displayMonthsCount: count as Options['displayMonthsCount'],
    firstWeekday: props.firstWeekday,
    locale: props.locale || 'default',
    selectionDatesMode: mode.value,
    // VCP's own defaults, so that unsetting a prop resets it
    dateMin: (props.dateMin ?? '1970-01-01') as DateAny,
    dateMax: (props.dateMax ?? '2470-12-31') as DateAny,
    disableDates: props.disabledDates ? [...props.disabledDates] : [],
    disableWeekdays: props.disabledWeekdays ? [...props.disabledWeekdays] : [],
  }
})

/** The month to show for a list of dates: the one of the first date */
const monthOf = (dates: readonly string[]): Pick<Options, 'selectedMonth' | 'selectedYear'> => {
  const first = dates[0] ? parseIsoDate(dates[0]) : null
  return first
    ? { selectedMonth: first.getMonth() as Range<12>, selectedYear: first.getFullYear() }
    : {}
}

let calendar: Calendar | null = null

/** The dates VCP holds, with an empty range left as `[undefined, undefined]` removed */
const calendarDates = (self: Calendar): string[] => self.context.selectedDates.filter(Boolean)

/** The model for VCP's dates: a range keeps its ends, single mode its only date */
const toModel = (dates: readonly string[]) => {
  if (mode.value === 'single') return dates[0] ?? null
  if (mode.value === 'multiple') return [...dates]
  const sorted = dates.toSorted()
  return sorted.length >= 2 ? [sorted[0], sorted.at(-1)] : []
}

const sameDates = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((date, index) => date === b[index])

const onClickDate = (self: Calendar) => {
  const dates = calendarDates(self)
  if (mode.value === 'multiple-ranged') {
    if (dates.length === 1) {
      pendingRange.value = true
      return
    }
    if (pendingRange.value && dates.length === 0) {
      cancelPendingRange()
      return
    }
    pendingRange.value = false
  }
  const value = toModel(dates) as DatepickerValue<Mode>
  modelValue.value = value as DatepickerValue<NoInfer<Mode>>
  emit('change', value)

  // v6 `_maybeHideAfterSelection`: close after one date, or after both ends of a range
  const complete =
    (mode.value === 'single' && dates.length > 0) ||
    (mode.value === 'multiple-ranged' && dates.length >= 2)
  if (!props.inline && complete) {
    const doc = getSafeDocument()
    const hadFocus = !!host.value && !!doc && host.value.contains(doc.activeElement)
    void menu.value?.hide().then(() => {
      // VCP re-renders the clicked day, so focus has nowhere to go but the trigger
      if (hadFocus && !open.value) trigger.value?.focus()
    })
  }
}

/** Leaves a half-picked range: the calendar shows the model again (v6 `_cancelPendingRange`) */
const cancelPendingRange = () => {
  if (!pendingRange.value) return
  pendingRange.value = false
  calendar?.set({ selectedDates: [...selectedDates.value] }, { month: false, year: false })
}

const createCalendar = () => {
  destroyCalendar()
  const doc = getSafeDocument()
  if (!host.value || !doc) return
  // VCP's `destroy()` replaces its element with a clone of the original, so it gets an element of
  // its own inside `host`, never one Vue renders (as v6 renders VCP into a popup it creates).
  // `destroyCalendar` removes it, on unmount and before each re-create
  const element = doc.createElement('div')
  host.value.append(element)
  calendar = new Calendar(element, {
    ...calendarOptions.value,
    ...monthOf(selectedDates.value),
    selectedDates: [...selectedDates.value],
    onClickDate,
  })
  calendar.init()
}

const destroyCalendar = () => {
  pendingRange.value = false
  if (!calendar) return
  const current = calendar
  calendar = null
  if (current.context.isInit && !current.context.isDestroyed) current.destroy()
  current.context.mainElement?.remove()
}

onMounted(() => {
  isMounted.value = true
  createCalendar()
})
onBeforeUnmount(destroyCalendar)

// The host changes when `inline` switches between the menu and the inline wrapper. Changing
// `selectionMode` rebuilds the calendar too, as `set()` keeps VCP's selection state
watch([host, mode], () => {
  if (isMounted.value) createCalendar()
})

// VCP reads its options once, at `init()`: later changes go through `set()`
watch(calendarOptions, (options) => {
  if (!calendar) return
  pendingRange.value = false
  calendar.set(
    { ...options, selectedDates: [...selectedDates.value] },
    { month: false, year: false },
  )
})

// `v-model` → calendar, showing the month of the first date
watch(selectedDates, (dates) => {
  if (!calendar || (!pendingRange.value && sameDates(dates, calendarDates(calendar)))) return
  pendingRange.value = false
  calendar.set({ selectedDates: [...dates], ...monthOf(dates) })
})

const isVisible = (el: HTMLElement) => el.getClientRects().length > 0

/** Focus the selected day, else today, else the day in the tab order (v6 `_focusCalendarDate`) */
const focusCalendarDate = () => {
  for (const selector of [
    '[data-vc-date-selected] [data-vc-date-btn]',
    '[data-vc-date-today] [data-vc-date-btn]',
    '[data-vc-date-btn][tabindex="0"]',
    'button',
  ]) {
    const control = Array.from(host.value?.querySelectorAll<HTMLElement>(selector) ?? []).find(
      (el) => !(el as HTMLButtonElement).disabled && isVisible(el),
    )
    if (control) {
      control.focus()
      return
    }
  }
}

watch(open, (value) => {
  if (!value) return
  dialogLabel.value = readDialogLabel()
  // After `BMenu`, which focuses the trigger as it shows
  void nextTick(() => {
    if (open.value) focusCalendarDate()
  })
})

const onHidden = (event: BvTriggerableEvent) => {
  cancelPendingRange()
  emit('hidden', event)
}

// Enter, Space and ↓ open the popup from the read-only input (`BMenu` leaves keys in inputs alone)
const onInputKeydown = (event: KeyboardEvent, menuKeydown: (event: KeyboardEvent) => void) => {
  if (!open.value && (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown')) {
    event.preventDefault()
    void menu.value?.show()
    return
  }
  menuKeydown(event)
}

// Keyboard navigation across months, a port of v6 `_handleCalendarNavigation`: ←/→/↑/↓ past the
// first or last day of the month, PageUp / PageDown (with Shift: a year), Home / End (the week).
// VCP moves focus inside the month itself
const findCalendarDay = (iso: string) =>
  host.value?.querySelector<HTMLElement>(
    `[data-vc-date="${iso}"][data-vc-date-month="current"] [data-vc-date-btn]:not(:disabled)`,
  ) ?? null

const focusDay = (day: HTMLElement) => {
  day
    .closest('[role="grid"]')
    ?.querySelectorAll<HTMLElement>('[data-vc-date-btn][tabindex="0"]')
    .forEach((control) => {
      control.tabIndex = -1
    })
  day.tabIndex = 0
  day.focus()
}

const focusNavigationDate = (date: Date, direction: number, target: HTMLElement) => {
  const current = calendar
  if (!current) return
  const { displayDateMin, displayDateMax } = current.context
  let iso = toIsoDate(date)
  if (iso < displayDateMin) iso = displayDateMin
  else if (iso > displayDateMax) iso = displayDateMax
  date = parseIsoDate(iso) ?? date
  const month = date.getMonth()
  if (
    !findCalendarDay(iso) &&
    (month !== current.context.selectedMonth || date.getFullYear() !== current.context.selectedYear)
  ) {
    current.set({
      selectedMonth: month as Range<12>,
      selectedYear: date.getFullYear(),
      selectedDates: [...current.context.selectedDates],
    })
  }
  let control = findCalendarDay(iso)
  // Skip disabled days within the destination month
  while (!control && date.getMonth() === month) {
    date.setDate(date.getDate() + direction)
    if (date.getMonth() === month) control = findCalendarDay(toIsoDate(date))
  }
  if (control) focusDay(control)
  else if (!target.isConnected) focusCalendarDate()
}

const onCalendarKeydown = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement
  if (props.inline && event.key === 'Escape' && pendingRange.value) {
    // v6 `_handleInlineEscape`: Escape leaves a half-picked range
    event.preventDefault()
    event.stopPropagation()
    const iso = target.closest<HTMLElement>('[data-vc-date]')?.dataset.vcDate
    cancelPendingRange()
    const control = iso && findCalendarDay(iso)
    if (control) focusDay(control)
    else focusCalendarDate()
    return
  }
  if (
    !calendar ||
    !target.matches('[data-vc-date-btn]') ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  ) {
    return
  }
  const day = target.closest<HTMLElement>('[data-vc-date]')
  const date = parseIsoDate(day?.dataset.vcDate ?? '')
  if (!date) return
  const { key } = event
  const page = key === 'PageUp' || key === 'PageDown'
  const week = key === 'Home' || key === 'End'
  if (!page && !week && !key.startsWith('Arrow')) return

  const currentMonth = date.getMonth()
  let direction: number
  if (page) {
    direction = key === 'PageUp' ? -1 : 1
    const dayOfMonth = date.getDate()
    date.setDate(1)
    date.setMonth(currentMonth + (event.shiftKey ? 12 : 1) * direction)
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
    date.setDate(Math.min(dayOfMonth, monthEnd))
  } else if (week) {
    const weekday = (date.getDay() - Number(props.firstWeekday) + 7) % 7
    date.setDate(date.getDate() + (key === 'Home' ? -weekday : 6 - weekday))
    direction = key === 'Home' ? 1 : -1
  } else {
    const rtl = getComputedStyle(target).direction === 'rtl'
    const step = (
      {
        ArrowLeft: rtl ? 1 : -1,
        ArrowRight: rtl ? -1 : 1,
        ArrowUp: -7,
        ArrowDown: 7,
      } as Record<string, number>
    )[key]
    if (!step) return
    date.setDate(date.getDate() + step)
    if (date.getMonth() === currentMonth && day?.dataset.vcDateMonth === 'current') return
    direction = Math.sign(step)
  }
  event.preventDefault()
  event.stopPropagation()
  focusNavigationDate(date, direction, target)
}

const show = () => menu.value?.show() ?? Promise.resolve(false)
const hide = (trigger?: string) => menu.value?.hide(trigger) ?? Promise.resolve(false)
const toggle = () => menu.value?.toggle() ?? Promise.resolve(false)

defineExpose({
  hide,
  show,
  toggle,
})
</script>
