import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { h } from 'vue'
import BInputGroup from './BInputGroup.vue'
import BFormInput from '../BFormInput/BFormInput.vue'
import BFormInvalidFeedback from '../BForm/BFormInvalidFeedback.vue'
import BFormValidFeedback from '../BForm/BFormValidFeedback.vue'
import BFormText from '../BForm/BFormText.vue'
import BFormDatalist from '../BForm/BFormDatalist.vue'

describe('v6 .input-group-ignore', () => {
  enableAutoUnmount(afterEach)

  it('marks feedback, help text and datalists inside an input group', () => {
    const wrapper = mount(BInputGroup, {
      slots: {
        default: () => [
          h(BFormInput, { list: 'dl' }),
          h(BFormDatalist, { id: 'dl', options: ['a'] }),
          h(BFormInvalidFeedback, null, () => 'Invalid'),
          h(BFormValidFeedback, null, () => 'Valid'),
          h(BFormText, null, () => 'Help'),
        ],
      },
    })
    expect(wrapper.findAll('.input-group-ignore').map((w) => w.element.tagName)).toEqual([
      'DATALIST',
      'DIV',
      'DIV',
      'SMALL',
    ])
    expect(wrapper.get('input').classes()).not.toContain('input-group-ignore')
  })

  it('leaves them alone outside an input group', () => {
    expect(mount(BFormInvalidFeedback).classes()).not.toContain('input-group-ignore')
    expect(mount(BFormText).classes()).not.toContain('input-group-ignore')
  })
})

describe('BFormInput caret', () => {
  it('renders .form-control-caret with caret', async () => {
    const wrapper = mount(BFormInput, { props: { list: 'dl' } })
    expect(wrapper.classes()).not.toContain('form-control-caret')
    await wrapper.setProps({ caret: true })
    expect(wrapper.classes()).toContain('form-control-caret')
    await wrapper.setProps({ plaintext: true })
    expect(wrapper.classes()).not.toContain('form-control-caret')
  })
})
