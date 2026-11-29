import {afterEach, describe, expect, it} from 'vitest'
import {enableAutoUnmount, mount} from '@vue/test-utils'
import BFormField from './BFormField.vue'
import type {FormFieldControlProps} from '../../types'
import {h, nextTick} from 'vue'
import BFormInput from '../BFormInput/BFormInput.vue'
import BFormTextarea from '../BFormTextarea/BFormTextarea.vue'
import BFormSelect from '../BFormSelect/BFormSelect.vue'
import BFormCheckbox from '../BFormCheckbox/BFormCheckbox.vue'
import BFormRadio from '../BFormRadio/BFormRadio.vue'
import BFormFloatingLabel from '../BForm/BFormFloatingLabel.vue'

describe('form-field', () => {
  enableAutoUnmount(afterEach)

  it('has static class b-form-field', () => {
    const wrapper = mount(BFormField)
    expect(wrapper.classes()).toContain('b-form-field')
  })

  it('has static class b-form-field when labelFor is set', () => {
    const wrapper = mount(BFormField, {
      props: {labelFor: 'foo'},
    })
    expect(wrapper.classes()).toContain('b-form-field')
  })

  it('tag is default fieldset', () => {
    const wrapper = mount(BFormField)
    expect(wrapper.element.tagName).toBe('FIELDSET')
  })

  it('tag is div when labelFor is set (single control)', () => {
    const wrapper = mount(BFormField, {
      props: {labelFor: 'foobar'},
    })
    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toContain('form-field')
    expect(wrapper.classes()).not.toContain('form-group')
  })

  it('tag is div in floating mode', () => {
    const wrapper = mount(BFormField, {
      props: {label: 'foo', floating: true},
    })
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('keeps the fieldset root but switches to form-field for an auto-detected single control', async () => {
    const wrapper = mount(BFormField, {
      props: {label: 'foo'},
      slots: {default: h(BFormInput, {id: 'auto-input'})},
    })
    await nextTick()
    expect(wrapper.element.tagName).toBe('FIELDSET')
    expect(wrapper.classes()).toContain('form-field')
    expect(wrapper.classes()).not.toContain('form-group')
    expect(wrapper.find('label').attributes('for')).toBe('auto-input')
  })

  it('has class is-valid when prop state is true', () => {
    const wrapper = mount(BFormField, {
      props: {state: true},
    })
    expect(wrapper.classes()).toContain('is-valid')
  })

  it('has class is-invalid when prop state is false', () => {
    const wrapper = mount(BFormField, {
      props: {state: false},
    })
    expect(wrapper.classes()).toContain('is-invalid')
  })

  it('legend has class visually-hidden when prop label-visually-hidden is true', () => {
    const wrapper = mount(BFormField, {
      props: {label: 'foo', labelVisuallyHidden: true},
    })
    expect(wrapper.get('legend').classes()).toContain('visually-hidden')
  })

  it('does not contain a valid class when prop state is null', () => {
    const wrapper = mount(BFormField, {
      props: {state: null},
    })
    expect(wrapper.classes()).not.toContain('is-valid')
    expect(wrapper.classes()).not.toContain('is-invalid')
  })

  it('does not contain a valid class when prop state is undefined', () => {
    const wrapper = mount(BFormField, {
      props: {state: undefined},
    })
    expect(wrapper.classes()).not.toContain('is-valid')
    expect(wrapper.classes()).not.toContain('is-invalid')
  })

  it('state class is reactive', async () => {
    const wrapper = mount(BFormField, {
      props: {state: null},
    })
    expect(wrapper.classes()).not.toContain('is-valid')
    expect(wrapper.classes()).not.toContain('is-invalid')
    await wrapper.setProps({state: true})
    expect(wrapper.classes()).toContain('is-valid')
    expect(wrapper.classes()).not.toContain('is-invalid')
    await wrapper.setProps({state: false})
    expect(wrapper.classes()).not.toContain('is-valid')
    expect(wrapper.classes()).toContain('is-invalid')
    await wrapper.setProps({state: null})
    expect(wrapper.classes()).not.toContain('is-valid')
    expect(wrapper.classes()).not.toContain('is-invalid')
  })

  it('never has class was-validated', () => {
    const wrapper = mount(BFormField)
    expect(wrapper.classes()).not.toContain('was-validated')
  })

  it('has class form-group (not form-field) for a group without a single label target', () => {
    const wrapper = mount(BFormField, {
      props: {label: 'foo'},
    })
    expect(wrapper.classes()).toContain('form-group')
    expect(wrapper.classes()).not.toContain('form-field')
  })

  it('has class form-field in stacked mode with a label target', () => {
    const wrapper = mount(BFormField, {
      props: {label: 'foo', labelFor: 'bar'},
    })
    expect(wrapper.classes()).toContain('form-field')
  })

  it('has class form-field in floating mode', () => {
    const wrapper = mount(BFormField, {
      props: {label: 'foo', floating: true},
    })
    expect(wrapper.classes()).toContain('form-field')
  })

  it('does not have class form-field in horizontal mode', async () => {
    const wrapper = mount(BFormField, {
      props: {label: 'foo', labelFor: 'bar', labelCols: {xs: 3}},
    })
    expect(wrapper.classes()).not.toContain('form-field')
    expect(wrapper.classes()).not.toContain('form-group')
    await wrapper.setProps({labelCols: undefined})
    expect(wrapper.classes()).toContain('form-field')
  })

  it('attr id is defined by default', () => {
    const wrapper = mount(BFormField)
    expect(wrapper.attributes('id')).toBeDefined()
  })

  it('attr id is prop id', () => {
    const wrapper = mount(BFormField, {
      props: {id: 'foobar'},
    })
    expect(wrapper.attributes('id')).toBe('foobar')
  })

  it('attr disabled is false by default', () => {
    const wrapper = mount(BFormField)
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it('attr disabled is true when prop disabled', () => {
    const wrapper = mount(BFormField, {
      props: {disabled: true},
    })
    expect(wrapper.attributes('disabled')).toBe('')
  })

  it('has no disabled attribute on the div root when labelFor is set', () => {
    // A div can't be disabled; the control still gets `disabled` through the form-group injection
    const wrapper = mount(BFormField, {
      props: {disabled: true, labelFor: 'foo'},
    })
    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it('attr disabled is undefined when disabled false and labelFor is set', () => {
    const wrapper = mount(BFormField, {
      props: {disabled: false, labelFor: 'foo'},
    })
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it('attr aria-invalid is undefined by default', () => {
    const wrapper = mount(BFormField)
    expect(wrapper.attributes('aria-invalid')).toBeUndefined()
  })

  it('attr aria-invalid is true when prop ariaInvalid is true', () => {
    const wrapper = mount(BFormField, {
      props: {ariaInvalid: true},
    })
    expect(wrapper.attributes('aria-invalid')).toBe('true')
  })

  it('attr aria-invalid is false when prop ariaInvalid is false', () => {
    const wrapper = mount(BFormField, {
      props: {ariaInvalid: false},
    })
    expect(wrapper.attributes('aria-invalid')).toBe('false')
  })

  it('attr aria-invalid is grammar when prop ariaInvalid is grammar', () => {
    const wrapper = mount(BFormField, {
      props: {ariaInvalid: 'grammar'},
    })
    expect(wrapper.attributes('aria-invalid')).toBe('grammar')
  })

  it('attr aria-invalid is spelling when prop ariaInvalid is spelling', () => {
    const wrapper = mount(BFormField, {
      props: {ariaInvalid: 'spelling'},
    })
    expect(wrapper.attributes('aria-invalid')).toBe('spelling')
  })

  it('attr aria-invalid is true when prop state is false', () => {
    const wrapper = mount(BFormField, {
      props: {state: false},
    })
    expect(wrapper.attributes('aria-invalid')).toBe('true')
  })

  it('attr aria-invalid is true when prop state is false and prop ariaInvalid is false', () => {
    const wrapper = mount(BFormField, {
      props: {state: false, ariaInvalid: false},
    })
    expect(wrapper.attributes('aria-invalid')).toBe('true')
  })

  it('attr aria-labelledby is undefined by default', () => {
    const wrapper = mount(BFormField)
    expect(wrapper.attributes('aria-labelledby')).toBeUndefined()
  })

  it('attr aria-labelledby is undefined when prop labelFor', () => {
    const wrapper = mount(BFormField, {
      props: {labelFor: 'foo'},
    })
    expect(wrapper.attributes('aria-labelledby')).toBeUndefined()
  })

  it.each(
    (['labelCols', 'contentCols'] as const).flatMap((column) =>
      (['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const).flatMap((bp) => [
        {
          column: `${column}.${bp}`,
          labelSource: 'slot',
          props: {[column]: {[bp]: 3}},
          labelSlot: {label: 'foo'},
        },
        {
          column: `${column}.${bp}`,
          labelSource: 'prop',
          props: {[column]: {[bp]: 3}, label: 'foo'},
          labelSlot: undefined,
        },
      ])
    )
  )('sets aria-labelledby for $column with $labelSource label', ({props, labelSlot}) => {
    const wrapper = mount(BFormField, {
      props,
      ...(labelSlot ? {slots: {label: labelSlot.label}} : {}),
    })
    expect(wrapper.attributes('aria-labelledby')).toBeDefined()
  })

  describe('provide functionality', () => {
    it('label should automatically inherit input id', async () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo'},
        slots: {
          default: h(BFormInput, {id: 'foobar'}),
        },
      })
      await nextTick()
      expect(wrapper.get('label').attributes('for')).toBe('foobar')
      const textArea = mount(BFormField, {
        props: {label: 'foo'},
        slots: {
          default: h(BFormTextarea, {id: 'foobar'}),
        },
      })
      await nextTick()
      expect(textArea.get('label').attributes('for')).toBe('foobar')
    })
    it('label should automatically inherit BFormSelect id', async () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo'},
        slots: {
          default: h(BFormSelect, {id: 'select-id'}),
        },
      })
      await nextTick()
      expect(wrapper.find('label').exists()).toBe(true)
      expect(wrapper.get('label').attributes('for')).toBe('select-id')
    })

    it('label inherits auto-generated BFormSelect id when no id prop', async () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo'},
        slots: {
          default: h(BFormSelect),
        },
      })
      await nextTick()
      const select = wrapper.find('select')
      expect(select.exists()).toBe(true)
      const selectId = select.attributes('id')
      expect(selectId).toBeDefined()
      // Label should use label tag (not legend) and have for attribute matching the select
      expect(wrapper.find('label').exists()).toBe(true)
      expect(wrapper.get('label').attributes('for')).toBe(selectId)
    })

    it('uses prop labelFor over input id', async () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelFor: 'spam and eggs'},
        slots: {
          default: h(BFormInput, {id: 'foobar'}),
        },
      })
      await nextTick()
      expect(wrapper.get('label').attributes('for')).toBe('spam and eggs')
    })

    describe('sub input to receive state of parent', () => {
      it('sub input should receive state of parent', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', labelFor: 'spam and eggs', state: true},
          slots: {
            default: h(BFormInput, {id: 'foobar', state: undefined}),
          },
        })
        await nextTick()
        expect(wrapper.get('#foobar').classes()).toContain('is-valid')
      })

      it('sub input explicit prop state should override parent state', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', labelFor: 'spam and eggs', state: true},
          slots: {
            default: h(BFormInput, {id: 'foobar', state: null}),
          },
        })
        await nextTick()
        expect(wrapper.get('#foobar').classes()).not.toContain('is-valid')
      })
    })

    describe('sub input to receive disabled of parent', () => {
      it('BFormInput should be disabled when parent BFormField is disabled', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', disabled: true},
          slots: {
            default: h(BFormInput, {id: 'foobar'}),
          },
        })
        await nextTick()
        expect(wrapper.get('#foobar').attributes('disabled')).toBeDefined()
      })

      it('BFormInput should not be disabled when parent BFormField is not disabled', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', disabled: false},
          slots: {
            default: h(BFormInput, {id: 'foobar'}),
          },
        })
        await nextTick()
        expect(wrapper.get('#foobar').attributes('disabled')).toBeUndefined()
      })

      it('BFormTextarea should be disabled when parent BFormField is disabled', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', disabled: true},
          slots: {
            default: h(BFormTextarea, {id: 'foobar'}),
          },
        })
        await nextTick()
        expect(wrapper.get('#foobar').attributes('disabled')).toBeDefined()
      })

      it('BFormInput own disabled prop should also disable the input', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', disabled: false},
          slots: {
            default: h(BFormInput, {id: 'foobar', disabled: true}),
          },
        })
        await nextTick()
        expect(wrapper.get('#foobar').attributes('disabled')).toBeDefined()
      })

      it('BFormSelect should be disabled when parent BFormField is disabled', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', disabled: true},
          slots: {
            default: h(BFormSelect, {id: 'foobar'}),
          },
        })
        await nextTick()
        expect(wrapper.get('#foobar').attributes('disabled')).toBeDefined()
      })

      it('BFormCheckbox should be disabled when parent BFormField is disabled', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', disabled: true},
          slots: {
            default: h(BFormCheckbox, {id: 'foobar'}),
          },
        })
        await nextTick()
        expect(wrapper.get('#foobar').attributes('disabled')).toBeDefined()
      })

      it('BFormRadio should be disabled when parent BFormField is disabled', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', disabled: true},
          slots: {
            default: h(BFormRadio, {id: 'foobar'}),
          },
        })
        await nextTick()
        expect(wrapper.get('#foobar').attributes('disabled')).toBeDefined()
      })
    })

    describe('labelFor is not hijacked by descendant form controls', () => {
      // Pre-fix bug: register-callback overwrote on every call, so multiple inputs collapsed
      // to "last id wins" and the group rendered <label for="lastId">. We now bind label[for]
      // only when exactly one input registers; anything else stays <legend>.
      it('falls back to legend when multiple inputs register (e.g. inside a BInputGroup)', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'Range'},
          slots: {
            default: () => [h(BFormInput, {id: 'range-start'}), h(BFormInput, {id: 'range-end'})],
          },
        })
        await nextTick()

        expect(wrapper.find('legend').exists()).toBe(true)
        expect(wrapper.find('label.form-label').exists()).toBe(false)
      })
    })

    // BFormCheckbox renders its own <label v-if="hasDefaultSlot || !resolvedPlain">. The
    // claim on BFormField's label[for] only happens in the negative case (plain + no slot
    // content), where no own label is rendered.
    describe('BFormCheckbox label-for claim depends on own label', () => {
      it('claims label-for when plain and no slot (no own label)', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'Agreement'},
          slots: {default: () => h(BFormCheckbox, {id: 'agree', plain: true})},
        })
        await nextTick()
        const label = wrapper.find('label.form-label')
        expect(label.exists()).toBe(true)
        expect(label.attributes('for')).toBe('agree')
        expect(wrapper.find('label.form-check-label').exists()).toBe(false)
      })

      it('does not claim when checkbox has a default slot (own label rendered)', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'Agreement'},
          slots: {default: () => h(BFormCheckbox, {id: 'agree'}, () => 'I accept the terms')},
        })
        await nextTick()
        expect(wrapper.find('legend').exists()).toBe(true)
        expect(wrapper.find('label.form-label').exists()).toBe(false)
        expect(wrapper.find('.form-field > label[for]').exists()).toBe(true)
      })
    })

    // Mirror of the BFormCheckbox tests: BFormRadio uses the same own-label template
    // condition (`hasDefaultSlot || !resolvedPlain`), so the claim logic is identical.
    describe('BFormRadio label-for claim depends on own label', () => {
      it('claims label-for when plain and no slot (no own label)', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'Pick one'},
          slots: {default: () => h(BFormRadio, {id: 'opt', plain: true})},
        })
        await nextTick()
        const label = wrapper.find('label.form-label')
        expect(label.exists()).toBe(true)
        expect(label.attributes('for')).toBe('opt')
        expect(wrapper.find('label.form-check-label').exists()).toBe(false)
      })

      it('does not claim when radio has a default slot (own label rendered)', async () => {
        const wrapper = mount(BFormField, {
          props: {label: 'Pick one'},
          slots: {default: () => h(BFormRadio, {id: 'opt'}, () => 'Option A')},
        })
        await nextTick()
        expect(wrapper.find('legend').exists()).toBe(true)
        expect(wrapper.find('label.form-label').exists()).toBe(false)
        expect(wrapper.find('.form-field > label[for]').exists()).toBe(true)
      })
    })

    it('falls back to legend when BFormFloatingLabel intervenes between group and input', async () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Email'},
        slots: {
          default: () =>
            h(BFormFloatingLabel, {label: 'Address', labelFor: 'email'}, () =>
              h(BFormInput, {id: 'email'})
            ),
        },
      })
      await nextTick()
      expect(wrapper.find('legend').exists()).toBe(true)
      expect(wrapper.find('label.form-label').exists()).toBe(false)
    })
  })

  describe('horizontal layout', () => {
    it('applies labelAlign md classes to BCol wrapper in horizontal mode', () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Login:',
          labelFor: 'loginname',
          labelAlign: {md: 'end'},
          labelCols: {md: 5, lg: 3},
        },
        slots: {
          default: h(BFormInput, {id: 'loginname'}),
        },
      })
      // Find the BCol component that wraps the label
      const [labelCol] = wrapper
        .findAll('[class*="col-"]')
        .filter((el) => el.html().includes('Login:'))
      expect(labelCol?.classes()).toContain('md:text-end')
      expect(labelCol?.classes()).toContain('md:col-5')
      expect(labelCol?.classes()).toContain('lg:col-3')
    })

    it('applies user classes to root element in both horizontal and non-horizontal mode', () => {
      // Test horizontal mode
      const wrapperHorizontal = mount(BFormField, {
        attrs: {
          class: 'align-items-center custom-class',
        },
        props: {
          label: 'Login:',
          labelFor: 'loginname',
          labelCols: {md: 5},
        },
        slots: {
          default: h(BFormInput, {id: 'loginname'}),
        },
      })
      // In horizontal mode, classes should be on root element
      expect(wrapperHorizontal.classes()).toContain('align-items-center')
      expect(wrapperHorizontal.classes()).toContain('custom-class')

      // Test non-horizontal mode
      const wrapper = mount(BFormField, {
        attrs: {
          class: 'custom-class',
        },
        props: {
          label: 'Login:',
          labelFor: 'loginname',
        },
        slots: {
          default: h(BFormInput, {id: 'loginname'}),
        },
      })
      // In non-horizontal mode, classes should also be on root
      expect(wrapper.classes()).toContain('custom-class')
    })

    it('applies labelAlign classes to label in non-horizontal mode', () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Login:',
          labelFor: 'loginname',
          labelAlign: {xs: 'center'},
        },
        slots: {
          default: h(BFormInput, {id: 'loginname'}),
        },
      })
      const label = wrapper.find('label')
      expect(label.classes()).toContain('text-center')
    })
  })

  describe('legend click focus behavior', () => {
    it('does not throw error when legend is clicked in vertical fieldset mode', async () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Username'},
        slots: {
          default: () => h('input', {type: 'text', class: 'form-control'}),
        },
        attachTo: document.body,
      })

      const legend = wrapper.find('legend')
      const input = wrapper.find('input')

      expect(legend.exists()).toBe(true)
      expect(wrapper.element.tagName).toBe('FIELDSET')
      expect(input.exists()).toBe(true)

      // Should not throw - this tests the fix for querySelectorAll on component ref
      await expect(legend.trigger('click')).resolves.not.toThrow()
      wrapper.unmount()
    })

    it('does not throw error when legend is clicked in horizontal fieldset mode', async () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Username',
          labelCols: {md: 3},
        },
        slots: {
          default: () => h('input', {type: 'text', class: 'form-control'}),
        },
        attachTo: document.body,
      })

      const legend = wrapper.find('legend')
      const input = wrapper.find('input')

      expect(legend.exists()).toBe(true)
      expect(wrapper.element.tagName).toBe('FIELDSET')
      expect(input.exists()).toBe(true)

      // This test verifies the fix for accessing $el from BCol component ref
      // Previously would throw: TypeError: content.value.querySelectorAll is not a function
      await expect(legend.trigger('click')).resolves.not.toThrow()
      wrapper.unmount()
    })

    it('does not throw error when legend is clicked with textarea in horizontal fieldset mode', async () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Comments',
          labelCols: {md: 4},
        },
        slots: {
          default: () => h('textarea', {class: 'form-control', rows: 2}),
        },
        attachTo: document.body,
      })

      const legend = wrapper.find('legend')
      const textarea = wrapper.find('textarea')

      expect(legend.exists()).toBe(true)
      expect(wrapper.element.tagName).toBe('FIELDSET')
      expect(textarea.exists()).toBe(true)

      await expect(legend.trigger('click')).resolves.not.toThrow()
      wrapper.unmount()
    })

    it('does not focus when label (not legend) is used with labelFor', async () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Username',
          labelFor: 'username-input',
          labelCols: {md: 3},
        },
        slots: {
          default: h(BFormInput, {id: 'username-input'}),
        },
        attachTo: document.body,
      })

      const label = wrapper.find('label')

      // Should be a label, not a legend
      expect(label.exists()).toBe(true)
      expect(wrapper.find('legend').exists()).toBe(false)

      expect(wrapper.element.tagName).toBe('DIV')

      wrapper.unmount()
    })

    it('does not throw error when clicking legend with no input', async () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Empty Group',
          labelCols: {md: 3},
        },
        attachTo: document.body,
      })

      const legend = wrapper.find('legend')

      // Should not throw
      await expect(legend.trigger('click')).resolves.not.toThrow()
      wrapper.unmount()
    })

    it('does not focus disabled input when legend is clicked', async () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Username',
          labelCols: {md: 3},
        },
        slots: {
          default: h(BFormInput, {disabled: true}),
        },
        attachTo: document.body,
      })

      const legend = wrapper.find('legend')

      await legend.trigger('click')
      await nextTick()

      // Disabled input should not receive focus
      expect(document.activeElement).not.toBe(wrapper.find('input').element)
      wrapper.unmount()
    })

    it('does not focus when clicking on button inside legend', async () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Username',
          labelCols: {md: 3},
        },
        slots: {
          label: h('span', ['Username ', h('button', {type: 'button'}, 'Info')]),
          default: h(BFormInput),
        },
        attachTo: document.body,
      })

      const button = wrapper.find('button')
      const input = wrapper.find('input')

      // Clear focus
      document.body.focus()

      await button.trigger('click')
      await nextTick()

      // Button click should not focus the input
      expect(document.activeElement).not.toBe(input.element)
      wrapper.unmount()
    })

    it('renders a label (not legend) linked to BFormSelect so clicking it focuses the select', async () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Select an item'},
        slots: {
          default: h(BFormSelect),
        },
      })

      await nextTick()

      const select = wrapper.find('select')
      const label = wrapper.find('label')

      // BFormField must render a <label for="..."> (not a <legend>) whose for attribute
      // points at the select — this is what causes the browser to focus the select on click.
      expect(label.exists()).toBe(true)
      expect(wrapper.find('legend').exists()).toBe(false)
      expect(label.attributes('for')).toBe(select.attributes('id'))

      wrapper.unmount()
    })

    it('renders a label (not legend) linked to BFormSelect in horizontal layout', async () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Select an item', labelCols: {md: 3}},
        slots: {
          default: h(BFormSelect),
        },
      })

      await nextTick()

      const select = wrapper.find('select')
      const label = wrapper.find('label')

      // Same assertion holds in horizontal (BCol-based) layout
      expect(label.exists()).toBe(true)
      expect(wrapper.find('legend').exists()).toBe(false)
      expect(label.attributes('for')).toBe(select.attributes('id'))

      wrapper.unmount()
    })
  })

  describe('label rendering', () => {
    it('renders legend tag when no labelFor is set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'My Label'},
      })
      expect(wrapper.find('legend').exists()).toBe(true)
      expect(wrapper.find('label').exists()).toBe(false)
    })

    it('renders label tag when labelFor is set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'My Label', labelFor: 'input-id'},
      })
      expect(wrapper.find('label').exists()).toBe(true)
      expect(wrapper.find('legend').exists()).toBe(false)
    })

    it('renders label text from prop', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'My Label Text'},
      })
      expect(wrapper.find('legend').text()).toBe('My Label Text')
    })

    it('renders label text from slot', () => {
      const wrapper = mount(BFormField, {
        slots: {label: 'Slot Label Text'},
      })
      expect(wrapper.find('legend').text()).toBe('Slot Label Text')
    })

    it('renders label HTML from slot', () => {
      const wrapper = mount(BFormField, {
        slots: {label: '<strong>Bold Label</strong>'},
      })
      expect(wrapper.find('legend').find('strong').exists()).toBe(true)
      expect(wrapper.find('legend').find('strong').text()).toBe('Bold Label')
    })

    it('slot label takes precedence over prop label', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Prop Label'},
        slots: {label: 'Slot Label'},
      })
      expect(wrapper.find('legend').text()).toBe('Slot Label')
    })

    it('does not render label element when no label prop or slot is provided and not horizontal', () => {
      const wrapper = mount(BFormField)
      expect(wrapper.find('legend').exists()).toBe(false)
      expect(wrapper.find('label').exists()).toBe(false)
    })

    it('renders label element when horizontal even without label prop or slot', () => {
      const wrapper = mount(BFormField, {
        props: {labelCols: {xs: 3}},
      })
      expect(wrapper.find('legend').exists()).toBe(true)
    })

    it('label has for attribute matching labelFor prop', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'My Label', labelFor: 'my-input'},
      })
      expect(wrapper.find('label').attributes('for')).toBe('my-input')
    })

    it('label prop is reactive', async () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Initial'},
      })
      expect(wrapper.find('legend').text()).toBe('Initial')
      await wrapper.setProps({label: 'Updated'})
      expect(wrapper.find('legend').text()).toBe('Updated')
    })
  })

  describe('label classes', () => {
    it('stacked legend has only form-label (no v5 col-form-label / pt-0 / bv-no-focus-ring)', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo'},
      })
      expect(wrapper.find('legend').classes()).toEqual(['form-label'])
    })

    it('label has form-label but no d-block when labelFor is set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelFor: 'bar'},
      })
      const label = wrapper.find('label')
      expect(label.classes()).toContain('form-label')
      expect(label.classes()).not.toContain('d-block')
    })

    it('label does not have bv-no-focus-ring class when labelFor is set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelFor: 'bar'},
      })
      expect(wrapper.find('label').classes()).not.toContain('bv-no-focus-ring')
    })

    it('legend does not have pt-0 class when not horizontal', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo'},
      })
      expect(wrapper.find('legend').classes()).not.toContain('pt-0')
    })

    it('horizontal legend has col-form-label and pt-0 (as the v6 layout docs)', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelCols: {xs: 3}},
      })
      expect(wrapper.find('legend').classes()).toEqual(
        expect.arrayContaining(['col-form-label', 'pt-0'])
      )
    })

    it('horizontal label has col-form-label but no pt-0', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelFor: 'bar', labelCols: {xs: 3}},
      })
      const label = wrapper.find('label')
      expect(label.classes()).toContain('col-form-label')
      expect(label.classes()).not.toContain('pt-0')
    })

    it('applies col-form-label-{size} class when labelSize is set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelSize: 'lg'},
      })
      expect(wrapper.find('legend').classes()).toContain('col-form-label-lg')
    })

    it('applies col-form-label-sm class when labelSize is sm', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelSize: 'sm'},
      })
      expect(wrapper.find('legend').classes()).toContain('col-form-label-sm')
    })

    it('does not apply col-form-label-{size} class when labelSize is not set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo'},
      })
      const classes = wrapper.find('legend').classes()
      expect(classes.some((c) => c.startsWith('col-form-label-'))).toBe(false)
    })

    it('applies visually-hidden class when labelVisuallyHidden is true', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelVisuallyHidden: true},
      })
      expect(wrapper.find('legend').classes()).toContain('visually-hidden')
    })

    it('does not apply visually-hidden class when labelVisuallyHidden is false', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelVisuallyHidden: false},
      })
      expect(wrapper.find('legend').classes()).not.toContain('visually-hidden')
    })

    it('merges labelAttrs class with the component classes', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelAttrs: {class: 'my-custom-class', title: 'bar'}},
      })
      const legend = wrapper.find('legend')
      expect(legend.classes()).toContain('my-custom-class')
      expect(legend.classes()).toContain('form-label')
      expect(legend.attributes('title')).toBe('bar')
    })

    it('merges array labelAttrs class and style', () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'foo',
          labelAttrs: {class: ['class-a', 'class-b'], style: {color: 'red'}},
        },
      })
      const legend = wrapper.find('legend')
      expect(legend.classes()).toContain('class-a')
      expect(legend.classes()).toContain('class-b')
      expect(legend.attributes('style')).toContain('color: red')
    })

    it('merges labelAttrs class in horizontal mode', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelCols: {xs: 3}, labelAttrs: {class: 'my-custom-class'}},
      })
      const legend = wrapper.find('legend')
      expect(legend.classes()).toContain('my-custom-class')
      expect(legend.classes()).toContain('col-3')
      expect(legend.classes()).toContain('col-form-label')
    })

    it('merges labelAttrs class in floating mode', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', floating: true, labelAttrs: {class: 'my-custom-class'}},
      })
      const label = wrapper.find('.form-floating > label')
      expect(label.classes()).toContain('my-custom-class')
      expect(label.classes()).not.toContain('d-block')
    })

    it('label has col-form-label class in horizontal mode', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelCols: {xs: 3}},
      })
      expect(wrapper.find('legend').classes()).toContain('col-form-label')
    })

    it.each([
      {value: {xs: 'end'}, className: ['text-end']},
      {value: {sm: 'center'}, className: ['sm:text-center']},
      {value: {lg: 'start'}, className: ['lg:text-start']},
      {value: {xl: 'end'}, className: ['xl:text-end']},
      {value: {'2xl': 'center'}, className: ['2xl:text-center']},
      {value: {xs: 'center', md: 'end'}, className: ['text-center', 'md:text-end']},
    ] as const)(
      'applies $className for labelAlign in non-horizontal mode',
      ({value, className}) => {
        const wrapper = mount(BFormField, {
          props: {label: 'foo', labelFor: 'bar', labelAlign: value},
        })
        for (const cls of className) expect(wrapper.find('label').classes()).toContain(cls)
      }
    )

    it('does not switch to horizontal mode when cols objects have no truthy values', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelCols: {}, contentCols: {md: false}},
      })
      expect(wrapper.find('.row').exists()).toBe(false)
      expect(wrapper.find('legend').classes()).not.toContain('col')
    })

    it('renders responsive label and content cols as v6 prefix classes', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelCols: {xs: 12, md: 4}, contentCols: {xs: 12, md: true}},
      })
      expect(wrapper.find('legend').classes()).toEqual(
        expect.arrayContaining(['col-12', 'md:col-4', 'col-form-label'])
      )
      expect(wrapper.find('legend').classes()).not.toContain('col')
      const content = wrapper.find('.row > div')
      expect(content.classes()).toEqual(['col-12', 'md:col'])
    })

    it('renders an equal-width label column for labelCols {xs: true}', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelCols: {xs: true}},
      })
      expect(wrapper.find('legend').classes()).toContain('col')
    })
  })

  describe('label id', () => {
    it('legend has an auto-generated id', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo'},
      })
      expect(wrapper.find('legend').attributes('id')).toBeDefined()
    })

    it('label has an auto-generated id when labelFor is set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelFor: 'bar'},
      })
      expect(wrapper.find('label').attributes('id')).toBeDefined()
    })

    it('legend has tabindex -1', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo'},
      })
      expect(wrapper.find('legend').attributes('tabindex')).toBe('-1')
    })

    it('label does not have tabindex when labelFor is set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'foo', labelFor: 'bar'},
      })
      expect(wrapper.find('label').attributes('tabindex')).toBeUndefined()
    })
  })

  describe('invalid feedback', () => {
    it('renders invalid feedback from prop', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Error message'},
      })
      expect(wrapper.text()).toContain('Error message')
    })

    it('renders invalid feedback from slot', () => {
      const wrapper = mount(BFormField, {
        slots: {'invalid-feedback': 'Slot error message'},
      })
      expect(wrapper.text()).toContain('Slot error message')
    })

    it('slot invalid-feedback takes precedence over prop', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Prop error'},
        slots: {'invalid-feedback': 'Slot error'},
      })
      expect(wrapper.text()).toContain('Slot error')
      expect(wrapper.text()).not.toContain('Prop error')
    })

    it('does not render invalid feedback when neither prop nor slot is provided', () => {
      const wrapper = mount(BFormField)
      expect(wrapper.find('.invalid-feedback').exists()).toBe(false)
      expect(wrapper.find('.invalid-tooltip').exists()).toBe(false)
    })

    it('invalid feedback has auto-generated id', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Error'},
      })
      const feedback = wrapper.find('.invalid-feedback')
      expect(feedback.attributes('id')).toBeDefined()
    })
  })

  describe('valid feedback', () => {
    it('renders valid feedback from prop', () => {
      const wrapper = mount(BFormField, {
        props: {validFeedback: 'Success message'},
      })
      expect(wrapper.text()).toContain('Success message')
    })

    it('renders valid feedback from slot', () => {
      const wrapper = mount(BFormField, {
        slots: {'valid-feedback': 'Slot success message'},
      })
      expect(wrapper.text()).toContain('Slot success message')
    })

    it('slot valid-feedback takes precedence over prop', () => {
      const wrapper = mount(BFormField, {
        props: {validFeedback: 'Prop success'},
        slots: {'valid-feedback': 'Slot success'},
      })
      expect(wrapper.text()).toContain('Slot success')
      expect(wrapper.text()).not.toContain('Prop success')
    })

    it('does not render valid feedback when neither prop nor slot is provided', () => {
      const wrapper = mount(BFormField)
      expect(wrapper.find('.valid-feedback').exists()).toBe(false)
      expect(wrapper.find('.valid-tooltip').exists()).toBe(false)
    })

    it('valid feedback has auto-generated id', () => {
      const wrapper = mount(BFormField, {
        props: {validFeedback: 'Good'},
      })
      const feedback = wrapper.find('.valid-feedback')
      expect(feedback.attributes('id')).toBeDefined()
    })
  })

  describe('description', () => {
    it('renders description from prop', () => {
      const wrapper = mount(BFormField, {
        props: {description: 'Help text'},
      })
      expect(wrapper.text()).toContain('Help text')
    })

    it('renders description from slot', () => {
      const wrapper = mount(BFormField, {
        slots: {description: 'Slot help text'},
      })
      expect(wrapper.text()).toContain('Slot help text')
    })

    it('slot description takes precedence over prop', () => {
      const wrapper = mount(BFormField, {
        props: {description: 'Prop help'},
        slots: {description: 'Slot help'},
      })
      expect(wrapper.text()).toContain('Slot help')
      expect(wrapper.text()).not.toContain('Prop help')
    })

    it('does not render description when neither prop nor slot is provided', () => {
      const wrapper = mount(BFormField)
      expect(wrapper.find('.form-text').exists()).toBe(false)
    })

    it('description has auto-generated id', () => {
      const wrapper = mount(BFormField, {
        props: {description: 'Help'},
      })
      const desc = wrapper.find('.form-text')
      expect(desc.attributes('id')).toBeDefined()
    })
  })

  describe('tooltip feedback', () => {
    it('renders invalid-tooltip class when tooltip is true', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Error', tooltip: true},
      })
      expect(wrapper.find('.invalid-tooltip').exists()).toBe(true)
      expect(wrapper.find('.invalid-feedback').exists()).toBe(false)
    })

    it('renders valid-tooltip class when tooltip is true', () => {
      const wrapper = mount(BFormField, {
        props: {validFeedback: 'Good', tooltip: true},
      })
      expect(wrapper.find('.valid-tooltip').exists()).toBe(true)
      expect(wrapper.find('.valid-feedback').exists()).toBe(false)
    })

    it('renders feedback classes (not tooltip) when tooltip is false', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Error', validFeedback: 'Good', tooltip: false},
      })
      expect(wrapper.find('.invalid-feedback').exists()).toBe(true)
      expect(wrapper.find('.valid-feedback').exists()).toBe(true)
      expect(wrapper.find('.invalid-tooltip').exists()).toBe(false)
      expect(wrapper.find('.valid-tooltip').exists()).toBe(false)
    })
  })

  describe('feedbackAriaLive', () => {
    it('invalid feedback has aria-live assertive by default', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Error'},
      })
      expect(wrapper.find('.invalid-feedback').attributes('aria-live')).toBe('assertive')
    })

    it('invalid feedback has custom aria-live value', () => {
      const wrapper = mount(BFormField, {
        props: {invalidFeedback: 'Error', feedbackAriaLive: 'polite'},
      })
      expect(wrapper.find('.invalid-feedback').attributes('aria-live')).toBe('polite')
    })

    it('valid feedback has aria-live assertive by default', () => {
      const wrapper = mount(BFormField, {
        props: {validFeedback: 'Good'},
      })
      expect(wrapper.find('.valid-feedback').attributes('aria-live')).toBe('assertive')
    })

    it('valid feedback has custom aria-live value', () => {
      const wrapper = mount(BFormField, {
        props: {validFeedback: 'Good', feedbackAriaLive: 'polite'},
      })
      expect(wrapper.find('.valid-feedback').attributes('aria-live')).toBe('polite')
    })
  })

  describe('floating label', () => {
    it('renders form-floating wrapper when floating is true', () => {
      const wrapper = mount(BFormField, {
        props: {floating: true, label: 'Email'},
        slots: {
          default: h(BFormInput),
        },
      })
      expect(wrapper.find('.form-floating').exists()).toBe(true)
    })

    it('does not render form-floating wrapper when floating is false', () => {
      const wrapper = mount(BFormField, {
        props: {floating: false, label: 'Email'},
        slots: {
          default: h(BFormInput),
        },
      })
      expect(wrapper.find('.form-floating').exists()).toBe(false)
    })

    it('in floating mode, label comes before default slot content', async () => {
      const wrapper = mount(BFormField, {
        props: {floating: true, label: 'Email'},
        slots: {
          default: h(BFormInput, {id: 'email-input'}),
        },
      })
      await nextTick()
      const floatingDiv = wrapper.find('.form-floating')
      const {children} = floatingDiv.element
      // Bootstrap v6 floating labels precede the control in the DOM
      // When child BFormInput provides its id, labelTag becomes 'label' instead of 'legend'
      expect(children[0].tagName).toBe('LABEL')
      expect(children[1].tagName).toBe('INPUT')
    })

    it('renders a label (not legend) from the first render in floating mode', () => {
      // The descendant input's id only registers after the parent's initial render pass.
      // The label must still be a <label> element on that first pass, otherwise SSR HTML
      // (which only contains the first pass) would render an unstyled legend below the box
      // and hydration would flip it to a label, causing a repaint/layout shift.
      const wrapper = mount(BFormField, {
        props: {floating: true, label: 'Email'},
        slots: {
          default: h(BFormInput, {id: 'email-input'}),
        },
      })
      expect(wrapper.find('.form-floating > label').exists()).toBe(true)
      expect(wrapper.find('.form-floating > legend').exists()).toBe(false)
    })

    it('wires the for attribute after child registration without changing the element', async () => {
      const wrapper = mount(BFormField, {
        props: {floating: true, label: 'Email'},
        slots: {
          default: h(BFormInput, {id: 'email-input'}),
        },
      })
      await nextTick()
      const label = wrapper.find('.form-floating > label')
      expect(label.exists()).toBe(true)
      expect(label.attributes('for')).toBe('email-input')
      expect(wrapper.find('.form-floating > legend').exists()).toBe(false)
    })

    it('does not apply form-floating when horizontal', () => {
      const wrapper = mount(BFormField, {
        props: {floating: true, label: 'Email', labelCols: {xs: 3}},
        slots: {
          default: h(BFormInput),
        },
      })
      expect(wrapper.find('.form-floating').exists()).toBe(false)
    })
  })

  describe('default slot props', () => {
    it('passes descriptionId to default slot', () => {
      let slotProps: Record<string, unknown> | undefined
      mount(BFormField, {
        props: {description: 'Help text'},
        slots: {
          default: (props: Record<string, unknown>) => {
            slotProps = props
            return h('div')
          },
        },
      })
      expect(slotProps).toBeDefined()
      expect(slotProps!.descriptionId).toBeDefined()
    })

    it('passes labelId to default slot', () => {
      let slotProps: Record<string, unknown> | undefined
      mount(BFormField, {
        props: {label: 'My Label'},
        slots: {
          default: (props: Record<string, unknown>) => {
            slotProps = props
            return h('div')
          },
        },
      })
      expect(slotProps).toBeDefined()
      expect(slotProps!.labelId).toBeDefined()
    })

    it('passes props with no aria-describedby or aria-invalid by default', () => {
      let slotProps: Record<string, unknown> | undefined
      mount(BFormField, {
        slots: {
          default: (props: Record<string, unknown>) => {
            slotProps = props
            return h('div')
          },
        },
      })
      expect(slotProps).toBeDefined()
      expect(slotProps!.props).toEqual({'aria-describedby': undefined, 'aria-invalid': undefined})
    })

    it('passes the description id as aria-describedby when description exists', () => {
      let slotProps: Record<string, unknown> | undefined
      mount(BFormField, {
        props: {description: 'Help text'},
        slots: {
          default: (props: Record<string, unknown>) => {
            slotProps = props
            return h('div')
          },
        },
      })

      expect(slotProps).toBeDefined()
      expect((slotProps!.props as FormFieldControlProps)['aria-describedby']).toBe(
        slotProps!.descriptionId
      )
    })

    it('includes the invalid feedback id and aria-invalid when state is invalid', () => {
      let slotProps: Record<string, unknown> | undefined
      const wrapper = mount(BFormField, {
        props: {description: 'Help text', invalidFeedback: 'Invalid', state: false},
        slots: {
          default: (props: Record<string, unknown>) => {
            slotProps = props
            return h('div')
          },
        },
      })

      const controlProps = slotProps!.props as FormFieldControlProps
      expect(controlProps['aria-describedby']).toContain(slotProps!.descriptionId as string)
      expect(controlProps['aria-describedby']).toContain(
        wrapper.find('.invalid-feedback').attributes('id')
      )
      expect(controlProps['aria-invalid']).toBe('true')
    })

    it('binds props on a control with v-bind', () => {
      const wrapper = mount(BFormField, {
        props: {description: 'Help text', state: false},
        slots: {
          default: ({props}: {props: FormFieldControlProps}) => h('input', {...props}),
        },
      })
      const input = wrapper.get('input')
      expect(input.attributes('aria-describedby')).toBe(wrapper.get('.form-text').attributes('id'))
      expect(input.attributes('aria-invalid')).toBe('true')
    })
  })

  describe('disabled reactivity', () => {
    it('disabled attribute is reactive', async () => {
      const wrapper = mount(BFormField, {
        props: {disabled: false},
      })
      expect(wrapper.attributes('disabled')).toBeUndefined()
      await wrapper.setProps({disabled: true})
      expect(wrapper.attributes('disabled')).toBe('')
      await wrapper.setProps({disabled: false})
      expect(wrapper.attributes('disabled')).toBeUndefined()
    })
  })

  describe('inheritAttrs', () => {
    it('forwards custom attrs to root element', () => {
      const wrapper = mount(BFormField, {
        attrs: {'data-testid': 'my-form-group', 'aria-label': 'test'},
      })
      expect(wrapper.attributes('data-testid')).toBe('my-form-group')
      expect(wrapper.attributes('aria-label')).toBe('test')
    })

    it('forwards style attribute to root element', () => {
      const wrapper = mount(BFormField, {
        attrs: {style: 'margin-top: 10px'},
      })
      expect(wrapper.attributes('style')).toContain('margin-top')
    })
  })

  describe('horizontal layout structure', () => {
    it('renders row structure when labelCols is set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', labelCols: {xs: 3}},
        slots: {
          default: h(BFormInput),
        },
      })
      // BFormRow renders a row d-flex flex-wrap div
      expect(wrapper.find('.row').exists()).toBe(true)
    })

    it('renders row structure when contentCols is set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', contentCols: {xs: 9}},
        slots: {
          default: h(BFormInput),
        },
      })
      expect(wrapper.find('.row').exists()).toBe(true)
    })

    it('does not render row structure when no col props are set', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name'},
        slots: {
          default: h(BFormInput),
        },
      })
      expect(wrapper.find('.row').exists()).toBe(false)
    })

    it.each([
      {value: {xs: 3}, className: 'col-3'},
      {value: {sm: 4}, className: 'sm:col-4'},
      {value: {md: 5}, className: 'md:col-5'},
      {value: {lg: 2}, className: 'lg:col-2'},
      {value: {xl: 6}, className: 'xl:col-6'},
      {value: {'2xl': 6}, className: '2xl:col-6'},
    ] as const)('renders $className on label for labelCols', ({value, className}) => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', labelCols: value},
        slots: {default: h(BFormInput)},
      })
      const labelCol = wrapper.findAll('[class*="col"]').find((el) => el.text().includes('Name'))
      expect(labelCol).toBeDefined()
      expect(labelCol!.classes()).toContain(className)
    })

    it('renders col class when labelCols is {xs: true}', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', labelCols: {xs: true}},
        slots: {
          default: h(BFormInput),
        },
      })
      const labelCol = wrapper.findAll('[class*="col"]').find((el) => el.text().includes('Name'))
      expect(labelCol).toBeDefined()
      expect(labelCol!.classes()).toContain('col')
    })

    it('renders col class when contentCols is {xs: true}', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', contentCols: {xs: true}},
        slots: {
          default: h(BFormInput),
        },
      })
      // Content area should have col class
      expect(wrapper.find('.row').exists()).toBe(true)
    })

    it.each([
      {bp: 'sm', value: 'center', className: 'sm:text-center'},
      {bp: 'md', value: 'end', className: 'md:text-end'},
      {bp: 'lg', value: 'start', className: 'lg:text-start'},
      {bp: 'xl', value: 'end', className: 'xl:text-end'},
      {bp: '2xl', value: 'end', className: '2xl:text-end'},
    ] as const)('applies $className in horizontal mode', ({bp, value, className}) => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', labelCols: {[bp]: 3}, labelAlign: {[bp]: value}},
        slots: {default: h(BFormInput)},
      })
      const labelCol = wrapper.findAll('[class*="col"]').find((el) => el.text().includes('Name'))
      expect(labelCol).toBeDefined()
      expect(labelCol!.classes()).toContain(className)
    })

    it.each([
      {value: {xs: 9}, className: 'col-9'},
      {value: {sm: 8}, className: 'sm:col-8'},
      {value: {md: 7}, className: 'md:col-7'},
      {value: {lg: 6}, className: 'lg:col-6'},
      {value: {xl: 5}, className: 'xl:col-5'},
      {value: {'2xl': 4}, className: '2xl:col-4'},
    ] as const)('applies $className for contentCols', ({value, className}) => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', contentCols: value},
        slots: {default: h(BFormInput)},
      })
      const contentCol = wrapper
        .findAll('[class*="col"]')
        .find((el) => el.classes().includes(className) && !el.text().includes('Name'))
      expect(contentCol).toBeDefined()
    })

    it('uses auto keyword for content cols', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', contentCols: {xs: 'auto'}},
        slots: {
          default: h(BFormInput),
        },
      })
      const cols = wrapper.findAll('[class*="col"]')
      const contentCol = cols.find((el) => el.classes().includes('col-auto'))
      expect(contentCol).toBeDefined()
    })

    it('uses auto keyword for label cols', () => {
      const wrapper = mount(BFormField, {
        props: {label: 'Name', labelCols: {xs: 'auto'}},
        slots: {
          default: h(BFormInput),
        },
      })
      const labelCol = wrapper.findAll('[class*="col"]').find((el) => el.text().includes('Name'))
      expect(labelCol).toBeDefined()
      expect(labelCol!.classes()).toContain('col-auto')
    })
  })

  describe('default slot rendering', () => {
    it('renders text in default slot', () => {
      const wrapper = mount(BFormField, {
        slots: {default: 'Default content'},
      })
      expect(wrapper.text()).toContain('Default content')
    })

    it('renders HTML in default slot', () => {
      const wrapper = mount(BFormField, {
        slots: {default: '<span class="custom">Content</span>'},
      })
      expect(wrapper.find('.custom').exists()).toBe(true)
      expect(wrapper.find('.custom').text()).toBe('Content')
    })

    it('renders component in default slot', () => {
      const wrapper = mount(BFormField, {
        slots: {
          default: h(BFormInput, {id: 'my-input'}),
        },
      })
      expect(wrapper.find('#my-input').exists()).toBe(true)
    })
  })

  describe('combined rendering', () => {
    it('renders label, default slot, description, and feedback together', () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Username',
          description: 'Enter your username',
          invalidFeedback: 'Username is required',
          validFeedback: 'Looks good!',
          state: false,
        },
        slots: {
          default: h(BFormInput, {id: 'username'}),
        },
      })
      expect(wrapper.text()).toContain('Username')
      expect(wrapper.text()).toContain('Enter your username')
      expect(wrapper.text()).toContain('Username is required')
      expect(wrapper.text()).toContain('Looks good!')
      expect(wrapper.find('#username').exists()).toBe(true)
    })

    it('fieldset contains label, default, feedback and description in vertical mode', () => {
      const wrapper = mount(BFormField, {
        props: {
          label: 'Name',
          invalidFeedback: 'Invalid',
          description: 'Help',
        },
        slots: {
          default: h(BFormInput),
        },
      })
      expect(wrapper.element.tagName).toBe('FIELDSET')
      expect(wrapper.find('legend').text()).toBe('Name')
      expect(wrapper.find('.invalid-feedback').text()).toBe('Invalid')
      expect(wrapper.find('.form-text').text()).toBe('Help')
      expect(wrapper.find('input').exists()).toBe(true)
    })
  })
})
