import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { h } from 'vue'
import BFormDatalist from './BFormDatalist.vue'
import BFormField from '../BFormField/BFormField.vue'
import BFormInput from '../BFormInput/BFormInput.vue'
import type { DatalistInputProps } from '../../types'

describe('form-datalist', () => {
  enableAutoUnmount(afterEach)

  it('renders a datalist element', () => {
    const wrapper = mount(BFormDatalist)
    expect(wrapper.element.tagName).toBe('DATALIST')
  })

  it('has auto-generated id attribute when no id prop', () => {
    const wrapper = mount(BFormDatalist)
    const id = wrapper.attributes('id')
    expect(id).toBeDefined()
    expect(id).toContain('datalist')
  })

  it('has custom id when id prop is provided', () => {
    const wrapper = mount(BFormDatalist, {
      props: { id: 'my-datalist' },
    })
    expect(wrapper.attributes('id')).toBe('my-datalist')
  })

  it('id prop is reactive', async () => {
    const wrapper = mount(BFormDatalist, {
      props: { id: 'first-id' },
    })
    expect(wrapper.attributes('id')).toBe('first-id')
    await wrapper.setProps({ id: 'second-id' })
    expect(wrapper.attributes('id')).toBe('second-id')
  })

  it('renders string options as option elements', () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: ['Apple', 'Banana', 'Cherry'] },
    })
    const options = wrapper.findAll('option')
    expect(options).toHaveLength(3)
    expect(options[0].text()).toBe('Apple')
    expect(options[1].text()).toBe('Banana')
    expect(options[2].text()).toBe('Cherry')
  })

  it('string options have correct value attributes', () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: ['Apple', 'Banana'] },
    })
    const options = wrapper.findAll('option')
    expect(options[0].attributes('value')).toBe('Apple')
    expect(options[1].attributes('value')).toBe('Banana')
  })

  it('renders number options converted to strings', () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: [1, 2, 3] },
    })
    const options = wrapper.findAll('option')
    expect(options).toHaveLength(3)
    expect(options[0].text()).toBe('1')
    expect(options[1].text()).toBe('2')
    expect(options[2].text()).toBe('3')
  })

  it('renders boolean options converted to strings', () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: [true, false] },
    })
    const options = wrapper.findAll('option')
    expect(options).toHaveLength(2)
    expect(options[0].text()).toBe('true')
    expect(options[1].text()).toBe('false')
  })

  it('renders object options with default value/text fields', () => {
    const wrapper = mount(BFormDatalist, {
      props: {
        options: [
          { value: 'a', text: 'Option A' },
          { value: 'b', text: 'Option B' },
        ],
      },
    })
    const options = wrapper.findAll('option')
    expect(options).toHaveLength(2)
    expect(options[0].text()).toBe('Option A')
    expect(options[0].attributes('value')).toBe('a')
    expect(options[1].text()).toBe('Option B')
    expect(options[1].attributes('value')).toBe('b')
  })

  it('renders object options with disabled field', () => {
    const wrapper = mount(BFormDatalist, {
      props: {
        options: [
          { value: 'a', text: 'Option A', disabled: true },
          { value: 'b', text: 'Option B', disabled: false },
        ],
      },
    })
    const options = wrapper.findAll('option')
    expect(options[0].attributes('disabled')).toBeDefined()
    expect(options[1].attributes('disabled')).toBeUndefined()
  })

  it('renders object options with custom valueField', () => {
    const wrapper = mount(BFormDatalist, {
      props: {
        options: [
          { id: '1', text: 'First' },
          { id: '2', text: 'Second' },
        ],
        fields: { value: 'id' },
      },
    })
    const options = wrapper.findAll('option')
    expect(options[0].attributes('value')).toBe('1')
    expect(options[1].attributes('value')).toBe('2')
  })

  it('renders object options with custom textField', () => {
    const wrapper = mount(BFormDatalist, {
      props: {
        options: [
          { value: 'a', label: 'Label A' },
          { value: 'b', label: 'Label B' },
        ],
        fields: { text: 'label' },
      },
    })
    const options = wrapper.findAll('option')
    expect(options[0].text()).toBe('Label A')
    expect(options[1].text()).toBe('Label B')
  })

  it('renders object options with custom disabledField', () => {
    const wrapper = mount(BFormDatalist, {
      props: {
        options: [
          { value: 'a', text: 'A', inactive: true },
          { value: 'b', text: 'B', inactive: false },
        ],
        fields: { disabled: 'inactive' },
      },
    })
    const options = wrapper.findAll('option')
    expect(options[0].attributes('disabled')).toBeDefined()
    expect(options[1].attributes('disabled')).toBeUndefined()
  })

  it('renders empty when no options are provided', () => {
    const wrapper = mount(BFormDatalist)
    const options = wrapper.findAll('option')
    expect(options).toHaveLength(0)
  })

  it('renders the option slot content', () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: [{ value: 'a', text: 'A' }, 'b'] },
      slots: {
        option: (scope: { option: Record<string, unknown> }) => `custom ${scope.option.text}`,
      },
    })
    expect(wrapper.findAll('option').map((o) => o.text())).toEqual(['custom A', 'custom b'])
    expect(wrapper.get('option').attributes('text')).toBeUndefined()
  })

  it('option slot scope has the extra fields of the option, and its index', () => {
    const scopes: unknown[] = []
    mount(BFormDatalist, {
      props: {
        options: [{ id: 'a', name: 'A', note: 'first' }, 'b'],
        fields: { value: 'id', text: 'name' },
      },
      slots: {
        option: (scope: unknown) => {
          scopes.push(scope)
          return 'x'
        },
      },
    })
    expect(scopes).toEqual([
      {
        option: { id: 'a', name: 'A', note: 'first', value: 'a', text: 'A', disabled: false },
        index: 0,
      },
      { option: { value: 'b', text: 'b', disabled: false }, index: 1 },
    ])
  })

  it('renders the extra fields of an option as attributes, like BFormSelect', () => {
    const wrapper = mount(BFormDatalist, {
      props: {
        options: [
          { value: 'a', text: 'A', label: 'Label A', title: 'First', class: 'x', 'data-id': '1' },
        ],
      },
    })
    const option = wrapper.get('option')
    expect(option.attributes('title')).toBe('First')
    expect(option.attributes('data-id')).toBe('1')
    expect(option.classes()).toContain('x')
    expect(option.attributes('text')).toBeUndefined()
    expect(option.attributes('label')).toBeUndefined()
  })

  it('an option without a value uses its text as the value', () => {
    const wrapper = mount(BFormDatalist, { props: { options: [{ text: 'Apple' }] } })
    expect(wrapper.get('option').attributes('value')).toBe('Apple')
  })

  it('renders default slot content after options', () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: ['Apple'] },
      slots: { default: '<option value="manual">Manual</option>' },
    })
    const options = wrapper.findAll('option')
    expect(options).toHaveLength(2)
    expect(options[0].text()).toBe('Apple')
    expect(options[1].text()).toBe('Manual')
  })

  it('renders first slot content before options', () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: ['Apple'] },
      slots: { first: '<option value="first">First</option>' },
    })
    const options = wrapper.findAll('option')
    expect(options).toHaveLength(2)
    expect(options[0].text()).toBe('First')
    expect(options[1].text()).toBe('Apple')
  })

  it('renders both first slot and default slot with options', () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: ['Middle'] },
      slots: {
        first: '<option value="first">First</option>',
        default: '<option value="last">Last</option>',
      },
    })
    const options = wrapper.findAll('option')
    expect(options).toHaveLength(3)
    expect(options[0].text()).toBe('First')
    expect(options[1].text()).toBe('Middle')
    expect(options[2].text()).toBe('Last')
  })

  it('options prop is reactive', async () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: ['Apple'] },
    })
    expect(wrapper.findAll('option')).toHaveLength(1)
    expect(wrapper.findAll('option')[0].text()).toBe('Apple')
    await wrapper.setProps({ options: ['Apple', 'Banana', 'Cherry'] })
    expect(wrapper.findAll('option')).toHaveLength(3)
    expect(wrapper.findAll('option')[2].text()).toBe('Cherry')
  })

  it('renders mixed string and number options', () => {
    const wrapper = mount(BFormDatalist, {
      props: { options: ['Apple', 42] },
    })
    const options = wrapper.findAll('option')
    expect(options).toHaveLength(2)
    expect(options[0].text()).toBe('Apple')
    expect(options[1].text()).toBe('42')
  })

  it('renders object option text as empty string when text field is missing', () => {
    const wrapper = mount(BFormDatalist, {
      props: {
        options: [{ value: 'a' }],
      },
    })
    const options = wrapper.findAll('option')
    expect(options[0].text()).toBe('')
  })

  describe('input slot', () => {
    const slots = {
      input: ({ props }: { props: DatalistInputProps }) => h('input', { type: 'text', ...props }),
    }

    it('hands the generated id to the input, before the datalist and without a wrapper', () => {
      const wrapper = mount(BFormDatalist, { props: { options: ['Apple'] }, slots })
      const input = wrapper.get('input')
      const datalist = wrapper.get('datalist')
      expect(datalist.attributes('id')).toBeTruthy()
      expect(input.attributes('list')).toBe(datalist.attributes('id'))
      expect(input.element.nextElementSibling).toBe(datalist.element)
    })

    it('hands out an explicit id, and follows it', async () => {
      const wrapper = mount(BFormDatalist, { props: { id: 'fruits' }, slots })
      expect(wrapper.get('input').attributes('list')).toBe('fruits')
      await wrapper.setProps({ id: 'vegetables' })
      expect(wrapper.get('input').attributes('list')).toBe('vegetables')
      expect(wrapper.get('datalist').attributes('id')).toBe('vegetables')
    })

    it('keeps attributes on the datalist', () => {
      const wrapper = mount(BFormDatalist, { attrs: { class: 'foo', 'data-x': '1' }, slots })
      expect(wrapper.get('datalist').attributes()).toMatchObject({ class: 'foo', 'data-x': '1' })
      expect(wrapper.get('input').attributes('data-x')).toBeUndefined()
    })

    it('connects a BFormInput inside a BFormField', () => {
      const wrapper = mount({
        components: { BFormDatalist, BFormField, BFormInput },
        template: `<BFormField label="Fruit" description="Pick one"><template #default="{ props: field }">
          <BFormDatalist :options="['Apple']"><template #input="{ props }">
            <BFormInput v-bind="{ ...field, ...props }" />
          </template></BFormDatalist>
        </template></BFormField>`,
      })
      const input = wrapper.get('input')
      expect(input.attributes('list')).toBe(wrapper.get('datalist').attributes('id'))
      expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
      expect(input.attributes('aria-describedby')).toBeTruthy()
    })
  })
})
