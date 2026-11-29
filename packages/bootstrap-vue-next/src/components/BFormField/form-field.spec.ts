import {afterEach, describe, expect, it} from 'vitest'
import {enableAutoUnmount, mount} from '@vue/test-utils'
import {h} from 'vue'
import BFormField from './BFormField.vue'
import BFormGroup from './BFormGroup.vue'
import BFormInput from '../BFormInput/BFormInput.vue'
import BFormRadio from '../BFormRadio/BFormRadio.vue'
import BFormCheckbox from '../BFormCheckbox/BFormCheckbox.vue'
import BFormSelect from '../BFormSelect/BFormSelect.vue'
import type {FormFieldControlProps, FormFieldLabelProps} from '../../types'

type Scope = {props: FormFieldControlProps; labelId: string}

const KNOWN = [
  'form-label',
  'form-control',
  'invalid-feedback',
  'valid-feedback',
  'form-text',
  'form-field',
]
/** Which of the known part classes each child element has, in order */
const partsOf = (el: Element) =>
  [...el.children].map((child) => KNOWN.find((cls) => child.classList.contains(cls)))

enableAutoUnmount(afterEach)

/** A field whose default slot renders a BFormInput bound with the slot's `props` */
const mountWithInput = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  mount(BFormField, {
    props,
    slots: {default: ({props: control}: Scope) => h(BFormInput, {...control}), ...slots},
  })

describe('form-field', () => {
  describe('markup', () => {
    it('renders a div.form-field and nothing else by default', () => {
      const wrapper = mount(BFormField)
      expect(wrapper.element.tagName).toBe('DIV')
      expect(wrapper.classes()).toEqual(['form-field'])
      expect(wrapper.element.children).toHaveLength(0)
    })

    it('renders the label, the control, the feedback and the description in order', () => {
      const wrapper = mountWithInput({
        label: 'Email',
        description: 'We never share it',
        invalidFeedback: 'Required',
        validFeedback: 'Looks good',
      })
      const children = partsOf(wrapper.element)
      expect(children).toEqual([
        'form-label',
        'form-control',
        'invalid-feedback',
        'valid-feedback',
        'form-text',
      ])
    })

    it('forwards attributes to the root', () => {
      const wrapper = mount(BFormField, {attrs: {'id': 'field', 'class': 'mb-3', 'data-x': '1'}})
      expect(wrapper.attributes('id')).toBe('field')
      expect(wrapper.attributes('data-x')).toBe('1')
      expect(wrapper.classes()).toEqual(['form-field', 'mb-3'])
    })
  })

  describe('label', () => {
    it('renders label.form-label from the label prop', () => {
      const wrapper = mount(BFormField, {props: {label: 'Name'}})
      const label = wrapper.get('label')
      expect(label.classes()).toEqual(['form-label'])
      expect(label.text()).toBe('Name')
    })

    it('replaces the label with the label slot, which binds props for the control', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Prop', labelVisuallyHidden: true},
        slots: {
          label: ({props}: {props: FormFieldLabelProps}) =>
            h('label', {...props, 'data-custom': ''}, 'Slot'),
          default: ({props}: Scope) => h(BFormInput, {...props}),
        },
      })
      const labels = wrapper.findAll('label')
      expect(labels).toHaveLength(1)
      const label = labels[0]!
      expect(label.text()).toBe('Slot')
      expect(label.attributes('data-custom')).toBe('')
      expect(label.classes()).toEqual(['form-label', 'visually-hidden'])
      expect(label.attributes('for')).toBe(wrapper.get('input').attributes('id'))
    })

    it('adds visually-hidden with labelVisuallyHidden', () => {
      const wrapper = mount(BFormField, {props: {label: 'Name', labelVisuallyHidden: true}})
      expect(wrapper.get('label').classes()).toContain('visually-hidden')
    })

    it('binds labelAttrs on the label', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', labelAttrs: {'class': 'fw-bold', 'data-x': '1'}},
      })
      const label = wrapper.get('label')
      expect(label.classes()).toContain('fw-bold')
      expect(label.classes()).toContain('form-label')
      expect(label.attributes('data-x')).toBe('1')
    })
  })

  describe('control linking', () => {
    it('points the label at the control bound with the slot props', () => {
      const wrapper = mountWithInput({label: 'Name'})
      const id = wrapper.get('input').attributes('id')
      expect(id).toBeTruthy()
      expect(wrapper.get('label').attributes('for')).toBe(id)
    })

    it('uses labelFor as the control id', () => {
      const wrapper = mountWithInput({label: 'Name', labelFor: 'name-input'})
      expect(wrapper.get('input').attributes('id')).toBe('name-input')
      expect(wrapper.get('label').attributes('for')).toBe('name-input')
    })

    it('passes labelId next to props, matching the label id', () => {
      let scope: Scope | undefined
      const wrapper = mount(BFormField, {
        props: {label: 'Name'},
        slots: {
          default: (s: Scope) => {
            scope = s
            return h('div')
          },
        },
      })
      expect(scope!.labelId).toBe(wrapper.get('label').attributes('id'))
    })
  })

  describe('aria-describedby', () => {
    it('is undefined without a description or feedback', () => {
      const wrapper = mountWithInput()
      expect(wrapper.get('input').attributes('aria-describedby')).toBeUndefined()
    })

    it('names the description', () => {
      const wrapper = mountWithInput({description: 'Help'})
      expect(wrapper.get('input').attributes('aria-describedby')).toBe(
        wrapper.get('.form-text').attributes('id')
      )
    })

    it('adds the invalid feedback only when state is false', async () => {
      const wrapper = mountWithInput({description: 'Help', invalidFeedback: 'Required'})
      const feedbackId = wrapper.get('.invalid-feedback').attributes('id')!
      expect(wrapper.get('input').attributes('aria-describedby')).not.toContain(feedbackId)
      await wrapper.setProps({state: false})
      expect(wrapper.get('input').attributes('aria-describedby')).toContain(feedbackId)
    })

    it('adds the valid feedback only when state is true', async () => {
      const wrapper = mountWithInput({validFeedback: 'Looks good'})
      const feedbackId = wrapper.get('.valid-feedback').attributes('id')!
      expect(wrapper.get('input').attributes('aria-describedby')).toBeUndefined()
      await wrapper.setProps({state: true})
      expect(wrapper.get('input').attributes('aria-describedby')).toBe(feedbackId)
    })

    it('follows a description slot', () => {
      const wrapper = mountWithInput({}, {description: () => 'Slot help'})
      expect(wrapper.get('input').attributes('aria-describedby')).toBe(
        wrapper.get('.form-text').attributes('id')
      )
    })
  })

  describe('feedback and description', () => {
    it('renders the feedback and description props', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Bad', validFeedback: 'Good', description: 'Help'},
      })
      expect(wrapper.get('.invalid-feedback').text()).toBe('Bad')
      expect(wrapper.get('.valid-feedback').text()).toBe('Good')
      expect(wrapper.get('.form-text').text()).toBe('Help')
    })

    it('renders the feedback and description slots over the props', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Bad', validFeedback: 'Good', description: 'Help'},
        slots: {
          'invalid-feedback': () => 'Bad slot',
          'valid-feedback': () => 'Good slot',
          'description': () => 'Help slot',
        },
      })
      expect(wrapper.get('.invalid-feedback').text()).toBe('Bad slot')
      expect(wrapper.get('.valid-feedback').text()).toBe('Good slot')
      expect(wrapper.get('.form-text').text()).toBe('Help slot')
    })

    it('shows the feedback that matches state', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Bad', validFeedback: 'Good', state: false},
      })
      expect(wrapper.get('.invalid-feedback').classes()).toContain('d-block')
      expect(wrapper.get('.valid-feedback').classes()).not.toContain('d-block')
    })

    it('renders tooltip feedback with tooltip', () => {
      const wrapper = mount(BFormField, {props: {invalidFeedback: 'Bad', tooltip: true}})
      expect(wrapper.get('.invalid-tooltip').classes()).toContain('tooltip')
    })

    it('sets aria-live on the feedback from feedbackAriaLive', async () => {
      const wrapper = mount(BFormField, {props: {invalidFeedback: 'Bad'}})
      expect(wrapper.get('.invalid-feedback').attributes('aria-live')).toBe('assertive')
      await wrapper.setProps({feedbackAriaLive: 'polite'})
      expect(wrapper.get('.invalid-feedback').attributes('aria-live')).toBe('polite')
    })
  })

  describe('controls keep their own state', () => {
    it('does not pass state or disabled to the control', () => {
      const wrapper = mountWithInput({state: false})
      const input = wrapper.get('input')
      expect(input.classes()).not.toContain('is-invalid')
      expect(input.attributes('disabled')).toBeUndefined()
    })
  })
})

describe('form-group', () => {
  it('renders fieldset.form-group, with no legend without a label', () => {
    const wrapper = mount(BFormGroup)
    expect(wrapper.element.tagName).toBe('FIELDSET')
    expect(wrapper.classes()).toEqual(['form-group'])
    expect(wrapper.find('legend').exists()).toBe(false)
    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-describedby')).toBeUndefined()
  })

  it('renders its label in a legend.form-label', () => {
    const wrapper = mount(BFormGroup, {props: {label: 'Shipping method'}})
    const legend = wrapper.get('legend')
    expect(legend.classes()).toEqual(['form-label'])
    expect(legend.text()).toBe('Shipping method')
  })

  it('is described by its description', () => {
    const wrapper = mount(BFormGroup, {props: {description: 'Choose a speed'}})
    expect(wrapper.attributes('aria-describedby')).toBe(wrapper.get('.form-text').attributes('id'))
  })

  it('renders the label and description slots', () => {
    const wrapper = mount(BFormGroup, {
      slots: {label: () => 'Slot label', description: () => 'Slot help'},
    })
    expect(wrapper.get('legend').text()).toBe('Slot label')
    expect(wrapper.get('.form-text').text()).toBe('Slot help')
  })

  it('holds form-field children between the legend and the description', () => {
    const wrapper = mount(BFormGroup, {
      props: {label: 'Address', description: 'Where we ship to'},
      slots: {
        default: () =>
          ['Street', 'City'].map((label) =>
            h(BFormField, {label}, {default: ({props}: Scope) => h(BFormInput, {...props})})
          ),
      },
    })
    expect(partsOf(wrapper.element)).toEqual([
      'form-label',
      'form-field',
      'form-field',
      'form-text',
    ])
    expect(wrapper.element.firstElementChild!.tagName).toBe('LEGEND')
  })

  describe('disabled', () => {
    const mountDisabledGroup = (disabled: boolean) =>
      mount(BFormGroup, {
        props: {disabled},
        slots: {
          default: () => [
            h(BFormField, null, {default: ({props}: Scope) => h(BFormInput, {...props})}),
            h(BFormCheckbox, {value: 'a'}, () => 'A'),
            h(BFormSelect, {options: ['x']}),
            h(BFormGroup, null, () => h(BFormRadio, {value: 'b'}, () => 'B')),
          ],
        },
      })

    it('disables the fieldset and every control inside, nested groups included', () => {
      const wrapper = mountDisabledGroup(true)
      expect(wrapper.attributes('disabled')).toBe('')
      for (const selector of [
        'input.form-control',
        'input[type="checkbox"]',
        'select',
        'input[type="radio"]',
      ]) {
        expect({selector, disabled: wrapper.get(selector).attributes('disabled')}).toEqual({
          selector,
          disabled: '',
        })
      }
    })

    it('leaves the controls enabled when not disabled', () => {
      const wrapper = mountDisabledGroup(false)
      expect(wrapper.attributes('disabled')).toBeUndefined()
      for (const selector of [
        'input.form-control',
        'input[type="checkbox"]',
        'select',
        'input[type="radio"]',
      ]) {
        expect({selector, disabled: wrapper.get(selector).attributes('disabled')}).toEqual({
          selector,
          disabled: undefined,
        })
      }
    })

    it('follows the prop', async () => {
      const wrapper = mountDisabledGroup(false)
      await wrapper.setProps({disabled: true})
      expect(wrapper.get('input.form-control').attributes('disabled')).toBe('')
    })
  })
})
