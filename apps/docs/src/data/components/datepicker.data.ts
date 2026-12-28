import type { BDatepickerProps, BDatepickerSlots } from 'bootstrap-vue-next'
import {
  type ComponentReference,
  type EmitRecord,
  type ExposedRecord,
  type PropRecord,
  type SlotRecord,
  StyleKind,
} from '../../types'
import { buildCommonProps } from '../../utils/commonProps'
import { pick } from '../../utils/objectUtils'
import {
  clickToggleEmit,
  showHideEmits,
  showHideProps,
  showHideSlotsData,
} from '../../utils/showHideData'

export default {
  load: (): ComponentReference => ({
    BDatepicker: {
      styleSpec: { kind: StyleKind.BootstrapClass, value: '[data-vc=calendar]' },
      props: {
        ...pick(buildCommonProps(), [
          'ariaInvalid',
          'disabled',
          'form',
          'id',
          'placeholder',
          'required',
          'size',
          'state',
        ]),
        ...pick(showHideProps, ['noTransition']),
        button: {
          type: 'boolean',
          default: false,
          description:
            'Renders a button trigger (`.btn-outline theme-secondary`) that shows the formatted dates in a `[data-bs-datepicker-display]` span, instead of an input',
        },
        dateFormat: {
          type: 'Intl.DateTimeFormatOptions | ((date: Date, locale: string | undefined) => string)',
          default: undefined,
          description:
            'How the trigger shows a date: `Intl.DateTimeFormat` options, or a function. Default: `toLocaleDateString(locale)`',
        },
        dateMax: {
          type: 'string | number | Date',
          default: undefined,
          description:
            'The latest date that can be picked (an ISO `YYYY-MM-DD` string or a `Date`)',
        },
        dateMin: {
          type: 'string | number | Date',
          default: undefined,
          description:
            'The earliest date that can be picked (an ISO `YYYY-MM-DD` string or a `Date`)',
        },
        disabledDates: {
          type: 'readonly (string | number | Date)[]',
          default: undefined,
          description:
            "Dates that can't be picked: ISO dates, `Date`s, timestamps or `'YYYY-MM-DD:YYYY-MM-DD'` ranges (vanilla-calendar-pro `disableDates`)",
        },
        disabledWeekdays: {
          type: 'readonly (0 | 1 | 2 | 3 | 4 | 5 | 6)[]',
          default: undefined,
          description: "Weekdays that can't be picked, from `0` (Sunday) to `6`",
        },
        displayMonthsCount: {
          type: 'number',
          default: 1,
          description:
            'Months shown side by side, from 1 to 12. A popup shows one month on screens narrower than 576px',
        },
        firstWeekday: {
          type: '0 | 1 | 2 | 3 | 4 | 5 | 6',
          default: 1,
          description: 'The first day of the week, from `0` (Sunday) to `6`',
        },
        inline: {
          type: 'boolean',
          default: false,
          description:
            'Renders the calendar in place, with no trigger or popup. Attributes go to the wrapper',
        },
        locale: {
          type: 'string',
          default: undefined,
          description:
            "A BCP 47 locale for the calendar and the trigger text. Without it the browser's locale is used, and the server renders ISO dates until the component mounts. Set it globally through `BApp` defaults",
        },
        modelValue: {
          type: 'string | null | string[] | [] | [string, string]',
          default: null,
          description:
            'ISO `YYYY-MM-DD` dates: one date or `null` (`single`), a list (`multiple`), or `[start, end]` or `[]` (`multiple-ranged`). The type follows `selection-mode`',
        },
        name: {
          type: 'string',
          default: undefined,
          description:
            'Submits the dates with a form, as a hidden input whose value is the ISO dates joined with `,`',
        },
        open: {
          type: 'boolean',
          default: false,
          description: 'Whether the popup is open (`v-model:open`)',
        },
        placement: {
          type: 'Placement',
          default: 'bottom-start',
          description:
            'Where the popup opens (a Floating UI placement). Inside `BFormAdorn` it lines up with the wrapper',
        },
        rangeEndMessage: {
          type: 'string',
          default: 'Choose an end date.',
          description:
            'Announced (`role="status"`) after the first date of a range is picked, until the second',
        },
        readonly: {
          type: 'boolean',
          default: false,
          description: "Shows the value but doesn't open the popup",
        },
        selectionMode: {
          type: "'single' | 'multiple' | 'multiple-ranged'",
          default: 'single',
          description:
            'How many dates are picked. The popup closes after one date (`single`) or both ends of a range (`multiple-ranged`), and stays open for `multiple`',
        },
        teleportTo: {
          type: 'string | HTMLElement',
          default: undefined,
          description:
            'Moves the popup to this element. By default it renders in place after the trigger, so it works inside `BDialog` and `BDrawer`',
        },
        vcpOptions: {
          type: 'DatepickerVcpOptions',
          default: undefined,
          description:
            "Other [vanilla-calendar-pro options](https://vanilla-calendar.pro/docs/reference/settings), passed as they are (v6 `vcpOptions`), for example `labels` or `enableDateToggle`. The options the component sets from its props can't be set here",
        },
      } satisfies PropRecord<keyof BDatepickerProps>,
      emits: {
        ...showHideEmits,
        toggle: clickToggleEmit,
        change: {
          description:
            'Emitted when the user picks dates: a date, or both ends of a range. Not emitted for `v-model` changes',
          args: {
            value: {
              type: 'string | null | string[] | [] | [string, string]',
              description: 'The new model value',
            },
          },
        },
        'update:model-value': {
          description: 'Emitted when the selected dates change',
          args: {
            value: {
              type: 'string | null | string[] | [] | [string, string]',
              description: 'The new model value',
            },
          },
        },
        'update:open': {
          description: 'Emitted when the popup opens or closes',
          args: {
            value: {
              type: 'boolean',
              description: 'Whether the popup is open',
            },
          },
        },
      } satisfies EmitRecord,
      slots: {
        activator: {
          description:
            'Replaces the trigger. Bind `props` to the element that opens the calendar with `v-bind="props"`',
          scope: {
            ...showHideSlotsData,
            props: {
              type: 'DatepickerActivatorProps',
              description:
                'Bind with `v-bind="props"` on the opener: `ref`, `id`, `class` (`show`), `aria-expanded`, `aria-controls`, `aria-haspopup` (`dialog`), `onClick` and `onKeydown`',
            },
            text: {
              type: 'string',
              description: 'The selected dates, formatted',
            },
          },
        },
      } satisfies SlotRecord<keyof BDatepickerSlots>,
      exposed: {
        show: {
          type: '() => Promise<boolean | string>',
          description: 'Opens the popup',
        },
        hide: {
          type: '(trigger?: string) => Promise<boolean | string>',
          description: 'Closes the popup',
        },
        toggle: {
          type: '() => Promise<boolean | string>',
          description: 'Opens or closes the popup',
        },
      } satisfies ExposedRecord,
    },
  }),
}
