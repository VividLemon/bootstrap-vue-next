import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, onUnmounted, ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import BTabs from './BTabs.vue'
import BTab from './BTab.vue'
import BFormInput from '../BFormInput/BFormInput.vue'
import BFormField from '../BFormField/BFormField.vue'

describe('tabs', () => {
  enableAutoUnmount(afterEach)

  it('tag is default div', () => {
    const wrapper = mount(BTabs)
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('tag is prop tag', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    expect(wrapper.element.tagName).toBe('SPAN')
  })

  it('attr id is undefined by default', () => {
    const wrapper = mount(BTabs)
    expect(wrapper.attributes('id')).toBeUndefined()
  })

  it('attr id is prop id', () => {
    const wrapper = mount(BTabs, {
      props: { id: 'foobar' },
    })
    expect(wrapper.attributes('id')).toBe('foobar')
  })

  it('has static class tabs', () => {
    const wrapper = mount(BTabs)
    expect(wrapper.classes()).toContain('tabs')
  })

  it('has class d-flex if prop vertical', async () => {
    const wrapper = mount(BTabs, {
      props: { vertical: true },
    })
    expect(wrapper.classes()).toContain('d-flex')
    await wrapper.setProps({ vertical: false })
    expect(wrapper.classes()).not.toContain('d-flex')
  })

  it('has class align-items-start if prop vertical', async () => {
    const wrapper = mount(BTabs, {
      props: { vertical: true },
    })
    expect(wrapper.classes()).toContain('align-items-start')
    await wrapper.setProps({ vertical: false })
    expect(wrapper.classes()).not.toContain('align-items-start')
  })

  // start beginning end div

  it('has first child div when prop end', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true },
    })
    const $div = wrapper.find('div')
    expect($div.exists()).toBe(true)
  })

  it('first child div has static class tab-content', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true },
    })
    const $div = wrapper.get('div')
    expect($div.classes()).toContain('tab-content')
  })

  it('first child div has attrs from prop contentAttrs', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true, contentAttrs: { class: ['foo'], 'data-foo': 'bar' } },
    })
    const $div = wrapper.get('div')
    expect($div.classes()).toContain('tab-content')
    expect($div.classes()).toContain('foo')
    expect($div.attributes('data-foo')).toBe('bar')
  })

  it('first child div has another div child when tabs empty', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true },
    })
    const $div = wrapper.get('div')
    const $div2 = $div.find('div')
    expect($div2.exists()).toBe(true)
  })

  it('first child div nested div child has static class tab-pane', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true },
    })
    const $div = wrapper.get('div')
    const $div2 = $div.get('div')
    expect($div2.classes()).toContain('tab-pane')
  })

  it('first child div nested div child has static class active', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true },
    })
    const $div = wrapper.get('div')
    const $div2 = $div.get('div')
    expect($div2.classes()).toContain('active')
  })

  it('first child div nested div child class card-body when prop card', async () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true, card: true },
    })
    const $div = wrapper.get('div')
    const $div2 = $div.get('div')
    expect($div2.classes()).toContain('card-body')
    await wrapper.setProps({ card: false })
    expect($div2.classes()).not.toContain('card-body')
  })

  it('first child div nested div child renders slot empty', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true },
      slots: { empty: 'foobar' },
    })
    const $div = wrapper.get('div')
    const $div2 = $div.get('div')
    expect($div2.text()).toBe('foobar')
  })

  it('first child div has tab component when default slot', async () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true },
      slots: { default: () => h(BTab, { tag: 'small' }, () => 'foobar') },
    })
    await nextTick()
    const $div = wrapper.get('.tab-content')
    const $small = $div.find('small')
    expect($small.exists()).toBe(true)
  })

  it('first child div does not have empty div when default slot has tab', async () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', end: true },
      slots: { default: () => h(BTab, { tag: 'small' }, () => 'foobar') },
    })
    await nextTick()
    const $div = wrapper.get('.tab-content')
    // Verify no empty tab-pane divs are rendered when tabs have actual content
    const $emptyDiv = $div.findAll('div.tab-pane.active')
    expect($emptyDiv.length).toBe(0)
  })

  // end div

  it('first child div is next div if not prop end', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    const $div = wrapper.find('div')
    expect($div.exists()).toBe(true)
  })

  it('next div has class card-header if prop card', async () => {
    const wrapper = mount(BTabs, {
      props: { card: true, tag: 'span' },
    })
    const $div = wrapper.get('div')
    expect($div.classes()).toContain('card-header')
    await wrapper.setProps({ card: false })
    expect($div.classes()).not.toContain('card-header')
  })

  it('next div has class ms-auto when prop vertical and prop end', async () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', vertical: true },
    })
    const $div = wrapper.get('div')
    await wrapper.setProps({ end: true })
    expect($div.classes()).toContain('ms-auto')
    await wrapper.setProps({ end: false })
    expect($div.classes()).not.toContain('ms-auto')
    await wrapper.setProps({ end: true, vertical: false })
    expect($div.classes()).not.toContain('ms-auto')
  })

  it('next div merges classes from prop navWrapperAttrs', () => {
    const wrapper = mount(BTabs, {
      props: {
        tag: 'span',
        card: true,
        navWrapperAttrs: { class: ['foo'], style: { color: 'red' } },
      },
    })
    const $div = wrapper.get('div')
    expect($div.classes()).toContain('foo')
    expect($div.classes()).toContain('card-header')
    expect($div.attributes('style')).toContain('color: red')
  })

  it('next div has child ul', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    const $div = wrapper.get('div')
    const $ul = $div.find('ul')
    expect($ul.exists()).toBe(true)
  })

  it('next div child ul has static class nav', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    const $div = wrapper.get('div')
    const $ul = $div.get('ul')
    expect($ul.classes()).toContain('nav')
  })

  it('next div child ul merges classes from prop navAttrs', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', navAttrs: { class: ['foo'], 'aria-label': 'Sections' } },
    })
    const $div = wrapper.get('div')
    const $ul = $div.get('ul')
    expect($ul.classes()).toContain('foo')
    expect($ul.classes()).toContain('nav')
    expect($ul.classes()).toContain('nav-tabs')
    expect($ul.attributes('aria-label')).toBe('Sections')
  })

  it('next div child ul has static attr tablist', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    const $div = wrapper.get('div')
    const $ul = $div.get('ul')
    expect($ul.attributes('role')).toBe('tablist')
  })

  it.each([
    {
      caseName: 'pills',
      props: { pills: true },
      resetProps: { pills: false },
      className: 'nav-pills',
    },
    {
      caseName: 'vertical layout column',
      props: { vertical: true },
      resetProps: { vertical: false },
      className: 'flex-column',
    },
    {
      caseName: 'vertical pills',
      props: { vertical: true, pills: true },
      resetProps: { vertical: false },
      className: 'nav-pills-vertical',
    },
    {
      caseName: 'vertical layout margin',
      props: { vertical: true },
      resetProps: { vertical: false },
      className: 'me-3',
    },
    {
      caseName: 'alignment',
      props: { align: 'end' },
      resetProps: { align: undefined },
      className: 'justify-content-end',
    },
    {
      caseName: 'fill',
      props: { fill: true },
      resetProps: { fill: false },
      className: 'nav-fill',
    },
    {
      caseName: 'card',
      props: { card: true },
      resetProps: { card: false },
      className: 'card-header-tabs',
    },
    {
      caseName: 'justified',
      props: { justified: true },
      resetProps: { justified: false },
      className: 'nav-justified',
    },
    {
      caseName: 'small',
      props: { small: true },
      resetProps: { small: false },
      className: 'small',
    },
  ])(
    'next div child ul class responds to $caseName prop',
    async ({ props, resetProps, className }) => {
      const wrapper = mount(BTabs, {
        props: { tag: 'span', ...props },
      })
      const $div = wrapper.get('div')
      const $ul = $div.get('ul')
      expect($ul.classes()).toContain(className)
      await wrapper.setProps(resetProps)
      expect($ul.classes()).not.toContain(className)
    },
  )

  it('next div child ul has class nav-tabs when not prop noNavStyle and not prop pills', async () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', noNavStyle: false, pills: false },
    })
    const $div = wrapper.get('div')
    const $ul = $div.get('ul')
    expect($ul.classes()).toContain('nav-tabs')
    await wrapper.setProps({ noNavStyle: true })
    expect($ul.classes()).not.toContain('nav-tabs')
    await wrapper.setProps({ noNavStyle: false, pills: true })
    expect($ul.classes()).not.toContain('nav-tabs')
    await wrapper.setProps({ noNavStyle: true, pills: true })
    expect($ul.classes()).not.toContain('nav-tabs')
  })

  it('next div child ul renders slot tabs-start', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', noNavStyle: false, pills: false },
      slots: { 'tabs-start': 'foobar' },
    })
    const $div = wrapper.get('div')
    const $ul = $div.get('ul')
    expect($ul.text()).toBe('foobar')
  })

  // start beginning end div test duplication
  it('second child div is end div', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    const [, $div] = wrapper.findAll('div')
    expect($div.exists()).toBe(true)
  })

  it('end div has static class tab-content', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    const [, $div] = wrapper.findAll('div')
    expect($div.classes()).toContain('tab-content')
  })

  it('end div has classes from prop contentAttrs', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', contentAttrs: { class: ['foo'] } },
    })
    const [, $div] = wrapper.findAll('div')
    expect($div.classes()).toContain('foo')
  })

  it('end div has another div child when tabs empty', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    const [, $div] = wrapper.findAll('div')
    const $div2 = $div.find('div')
    expect($div2.exists()).toBe(true)
  })

  it('end div nested div child has static class tab-pane', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    const [, $div] = wrapper.findAll('div')
    const $div2 = $div.get('div')
    expect($div2.classes()).toContain('tab-pane')
  })

  it('end div nested div child has static class active', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
    })
    const [, $div] = wrapper.findAll('div')
    const $div2 = $div.get('div')
    expect($div2.classes()).toContain('active')
  })

  it('end div nested div child class card-body when prop card', async () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', card: true },
    })
    const [, $div] = wrapper.findAll('div')
    const $div2 = $div.get('div')
    expect($div2.classes()).toContain('card-body')
    await wrapper.setProps({ card: false })
    expect($div2.classes()).not.toContain('card-body')
  })

  it('end div nested div child renders slot empty', () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
      slots: { empty: 'foobar' },
    })
    const [, $div] = wrapper.findAll('div')
    const $div2 = $div.get('div')
    expect($div2.text()).toBe('foobar')
  })

  it('end div has tab component when default slot', async () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
      slots: { default: () => h(BTab, { tag: 'small' }, () => 'foobar') },
    })
    await nextTick()
    const $div = wrapper.get('.tab-content')
    const $small = $div.find('small')
    expect($small.exists()).toBe(true)
  })

  it('end div does not have empty div when default slot has tab', async () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span' },
      slots: { default: () => h(BTab, { tag: 'small' }, () => 'foobar') },
    })
    await nextTick()
    const $div = wrapper.get('.tab-content')
    const $emptyDiv = $div.findAll('div.tab-pane.active')
    expect($emptyDiv.length).toBe(0)
  })
  // end div

  it('renders in correct order when prop end', () => {
    const wrapper = mount(BTabs, {
      props: { end: true },
      slots: { empty: 'empty', 'tabs-start': 'start' },
    })
    expect(wrapper.text()).toBe('emptystart')
  })

  it('renders in correct order when not prop end', () => {
    const wrapper = mount(BTabs, {
      props: { end: false },
      slots: { empty: 'empty', 'tabs-start': 'start' },
    })
    expect(wrapper.text()).toBe('startempty')
  })

  it('renders content passed via', async () => {
    const msg = 'foobar'

    const HelloWorld = {
      template: ` 
      <BFormField label="msg">
        <BFormInput v-model="msg" />
        <slot :msg="msg"/>      
      </BFormField>`,
      data() {
        return {
          msg,
        }
      },
      components: {
        BFormInput,
        BFormField,
      },
    }

    const ComplexComponent = {
      template: `
      <HelloWorld v-slot="{msg}" class="mt-3">
        out of tabs: {{ msg }}
        <BTabs>
          <BTab title="First" active><p>{{msg}}</p></BTab>
        </BTabs>
      </HelloWorld>
      `,
      data() {
        return {}
      },
      components: {
        BTab,
        BTabs,
        HelloWorld,
      },
    }

    const wrapper = mount(ComplexComponent, {})
    const HelloWorldComponent = wrapper.findComponent({ name: 'HelloWorld' })

    await HelloWorldComponent.setData({ msg: 'bar' })

    expect(wrapper.findComponent({ name: 'b-tab' }).find('p').text()).toBe('bar')
  })

  it('emits activate-tab with an object payload', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'first', title: 'First' }, () => 'one'),
          h(BTab, { id: 'second', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()

    const buttons = wrapper.findAll('button')
    await buttons[1].trigger('click')

    const payload = wrapper.emitted('activate-tab')?.[0]?.[0]
    expect(payload).toEqual({
      newValue: 'second',
      prevValue: 'first',
      event: expect.any(Object),
    })
  })

  const ChildComp = {
    template: ` 
    <BTab :title="title" :id="id">
      {{ content }}
    </BTab>`,
    props: {
      title: {
        type: String,
        default: '',
      },
      content: {
        type: String,
        default: '',
      },
      id: {
        type: String,
        default: '',
      },
    },
    components: {
      BTab,
    },
  }
  const ParentComp = {
    template: ` 
    <BTabs>
      <slot />
    </BTabs>`,
    components: {
      BTabs,
    },
  }

  const ComplexComponent = {
    template: `
    <ParentComp v-model="id">
      <ChildComp v-for="tab in tabs" :id="tab.id" :key="tab.title" :title="tab.title" :content="tab.content" />
      <BTab id="i3" :title="'t3'" >c3</BTab>
    </ParentComp>
    <a href="#" id="add" @click="tabs.unshift({title: 't0', content: 'c0', id: 'i0'})">add</a>
    <a href="#" id="change" @click="id = 'i3'">change</a>
    <a href="#" id="change2" @click="id = 'i2'">change2</a>
    `,
    data() {
      return {
        tabs: [
          { id: 'i1', title: 't1', content: 'c1' },
          { id: 'i2', title: 't2', content: 'c2' },
        ],
        id: 'i1',
      }
    },
    components: {
      ParentComp,
      ChildComp,
      BTab,
    },
  }

  it('renders in complex structure', async () => {
    const wrapper = await mount(ComplexComponent, {})
    expect(wrapper.findComponent({ name: 'b-tab' }).text()).toBe('c1')
    const $panes = wrapper.findAll('div.tab-pane')
    expect($panes[0].text()).toBe('c1')
    expect($panes[1].text()).toBe('c2')
    expect($panes[2].text()).toBe('c3')
    const $buttons = wrapper.findAll('button')
    expect($buttons[0].text()).toBe('t1')
    expect($buttons[0].classes()).toContain('active')
    expect($buttons[1].text()).toBe('t2')
    expect($buttons[1].classes()).not.toContain('active')
    expect($buttons[2].text()).toBe('t3')
    expect($buttons[2].classes()).not.toContain('active')
  })

  it('reactive in v-for and active to stay the same tab', async () => {
    const wrapper = await mount(ComplexComponent, {})
    expect(wrapper.findComponent({ name: 'b-tab' }).text()).toBe('c1')
    await wrapper.find('#add').trigger('click')
    await nextTick()
    // The nav lists tabs in the order they are written: the new tab comes first
    const $buttons = wrapper.findAll('button')
    expect($buttons.map((b) => b.text())).toEqual(['t0', 't1', 't2', 't3'])
    expect($buttons[0].classes()).not.toContain('active')
    expect($buttons[1].classes()).toContain('active')
    expect(wrapper.vm.id).toBe('i1')
  })

  it('active tab follow v-models', async () => {
    const wrapper = await mount(ComplexComponent, {})
    expect(wrapper.findComponent({ name: 'b-tab' }).text()).toBe('c1')
    await wrapper.find('#change').trigger('click')

    let $buttons = wrapper.findAll('button')
    expect($buttons[0].classes()).not.toContain('active')
    expect($buttons[1].classes()).not.toContain('active')
    expect($buttons[2].classes()).toContain('active')
    expect(wrapper.vm.id).toBe('i3')
    await wrapper.find('#change2').trigger('click')
    $buttons = wrapper.findAll('button')
    expect($buttons[0].classes()).not.toContain('active')
    expect($buttons[1].classes()).toContain('active')
    expect($buttons[2].classes()).not.toContain('active')
    expect(wrapper.vm.id).toBe('i2')
  })

  it('emits the generated id of an id-less first tab alongside id-bearing siblings', async () => {
    const TestComponent = {
      template: `
        <BTabs v-model="activeId">
          <BTab title="Tab 1">Content 1</BTab>
          <BTab id="explicit-tab" title="Tab 2">Content 2</BTab>
          <BTab title="Tab 3">Content 3</BTab>
        </BTabs>
      `,
      data() {
        return { activeId: undefined as string | undefined }
      },
      components: { BTabs, BTab },
    }

    const wrapper = mount(TestComponent)
    await nextTick()
    await nextTick()

    const buttons = wrapper.findAll('button')
    expect(buttons[0].classes()).toContain('active')
    expect(wrapper.vm.activeId).toBe(wrapper.findAll('.tab-pane')[0].attributes('id'))
  })

  it('selects an explicitly-ID-ed tab by v-model alongside ID-less siblings', async () => {
    const TestComponent = {
      template: `
        <BTabs v-model="activeId">
          <BTab title="Tab 1">Content 1</BTab>
          <BTab id="explicit-tab" title="Tab 2">Content 2</BTab>
          <BTab title="Tab 3">Content 3</BTab>
        </BTabs>
      `,
      data() {
        return { activeId: 'explicit-tab' }
      },
      components: { BTabs, BTab },
    }

    const wrapper = mount(TestComponent)
    await nextTick()
    await nextTick()

    const buttons = wrapper.findAll('button')
    expect(buttons[1].classes()).toContain('active')
    expect(wrapper.vm.activeId).toBe('explicit-tab')
  })

  // --- Nav underline class ---

  it('next div child ul has class nav-underline when prop underline', async () => {
    const wrapper = mount(BTabs, {
      props: { tag: 'span', underline: true },
    })
    const $ul = wrapper.get('ul')
    expect($ul.classes()).toContain('nav-underline')
    await wrapper.setProps({ underline: false })
    expect($ul.classes()).not.toContain('nav-underline')
  })

  it('does not have nav-tabs class when underline is true', () => {
    const wrapper = mount(BTabs, {
      props: { underline: true },
    })
    const $ul = wrapper.get('ul')
    expect($ul.classes()).not.toContain('nav-tabs')
  })

  // --- Card-header-pills class ---

  it('never has class card-header-pills (removed in Bootstrap v6)', () => {
    const wrapper = mount(BTabs, {
      props: { card: true, pills: true },
    })
    const $ul = wrapper.get('ul')
    expect($ul.classes()).not.toContain('card-header-pills')
  })

  it('vertical pills use nav-pills-vertical instead of flex-column', () => {
    const wrapper = mount(BTabs, {
      props: { vertical: true, pills: true },
    })
    const $ul = wrapper.get('ul')
    expect($ul.classes()).toContain('nav-pills')
    expect($ul.classes()).toContain('nav-pills-vertical')
    expect($ul.classes()).not.toContain('flex-column')
  })

  it('does not have card-header-tabs when card and pills', () => {
    const wrapper = mount(BTabs, {
      props: { card: true, pills: true },
    })
    const $ul = wrapper.get('ul')
    expect($ul.classes()).not.toContain('card-header-tabs')
  })

  // --- Aria orientation ---

  it('has aria-orientation horizontal by default', () => {
    const wrapper = mount(BTabs)
    const $ul = wrapper.get('ul')
    expect($ul.attributes('aria-orientation')).toBe('horizontal')
  })

  it('has aria-orientation vertical when prop vertical', async () => {
    const wrapper = mount(BTabs, {
      props: { vertical: true },
    })
    const $ul = wrapper.get('ul')
    expect($ul.attributes('aria-orientation')).toBe('vertical')
    await wrapper.setProps({ vertical: false })
    expect($ul.attributes('aria-orientation')).toBe('horizontal')
  })

  // --- Tab button rendering ---

  it('renders nav buttons for each tab', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
          h(BTab, { id: 'tab-3', title: 'Third' }, () => 'three'),
        ],
      },
    })
    await nextTick()
    const buttons = wrapper.findAll('button')
    expect(buttons.length).toBe(3)
  })

  it('tab buttons have class nav-link', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First' }, () => 'one')],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.classes()).toContain('nav-link')
  })

  it('tab buttons have role tab', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First' }, () => 'one')],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.attributes('role')).toBe('tab')
  })

  it('tab buttons have type button', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First' }, () => 'one')],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.attributes('type')).toBe('button')
  })

  it('tab buttons have aria-controls matching tab id', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First' }, () => 'one')],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.attributes('aria-controls')).toBe('tab-1')
  })

  it('active tab button has aria-selected true', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()
    const buttons = wrapper.findAll('button')
    expect(buttons[0].attributes('aria-selected')).toBe('true')
    expect(buttons[1].attributes('aria-selected')).toBe('false')
  })

  it('disabled tab button has disabled attribute', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second', disabled: true }, () => 'two'),
        ],
      },
    })
    await nextTick()
    const buttons = wrapper.findAll('button')
    expect(buttons[0].attributes('disabled')).toBeUndefined()
    expect(buttons[1].attributes('disabled')).toBeDefined()
  })

  it('tab button has tabindex -1 when not active and noKeyNav is false', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()
    const buttons = wrapper.findAll('button')
    // Active tab has no tabindex (natural)
    expect(buttons[0].attributes('tabindex')).toBeUndefined()
    // Inactive tab has tabindex -1
    expect(buttons[1].attributes('tabindex')).toBe('-1')
  })

  it('tab button has no tabindex attribute when noKeyNav is true', async () => {
    const wrapper = mount(BTabs, {
      props: { noKeyNav: true },
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()
    const buttons = wrapper.findAll('button')
    expect(buttons[0].attributes('tabindex')).toBeUndefined()
    expect(buttons[1].attributes('tabindex')).toBeUndefined()
  })

  // --- Tab title rendering ---

  it('tab button renders title from prop', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'My Title' }, () => 'content')],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.text()).toBe('My Title')
  })

  it('tab button renders title from title slot', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1' }, { default: () => 'content', title: () => 'Slot Title' }),
        ],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.text()).toBe('Slot Title')
  })

  // --- Tab nav item classes ---

  it('nav item li has class nav-item', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First' }, () => 'one')],
      },
    })
    await nextTick()
    const li = wrapper.get('li')
    expect(li.classes()).toContain('nav-item')
  })

  it('nav item li has role presentation', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First' }, () => 'one')],
      },
    })
    await nextTick()
    const li = wrapper.get('li')
    expect(li.attributes('role')).toBe('presentation')
  })

  it('nav item li merges titleItemAttrs', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(
            BTab,
            {
              id: 'tab-1',
              title: 'First',
              titleItemAttrs: { class: 'custom-item', 'data-x': 'y' },
            },
            () => 'one',
          ),
        ],
      },
    })
    await nextTick()
    const li = wrapper.get('li')
    expect(li.classes()).toContain('nav-item')
    expect(li.classes()).toContain('custom-item')
    expect(li.attributes('data-x')).toBe('y')
  })

  it('tab button merges class from titleLinkAttrs', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(
            BTab,
            { id: 'tab-1', title: 'First', titleLinkAttrs: { class: 'custom-link' } },
            () => 'one',
          ),
        ],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.classes()).toContain('custom-link')
    expect(button.classes()).toContain('nav-link')
    expect(button.classes()).toContain('active')
  })

  it('tab button has titleLinkAttrs', async () => {
    const linkAttrs = { 'data-custom': 'value' }
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First', titleLinkAttrs: linkAttrs }, () => 'one'),
        ],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.attributes('data-custom')).toBe('value')
  })

  // --- navLinkAttrs ---

  it('all tab buttons have navLinkAttrs', async () => {
    const wrapper = mount(BTabs, {
      props: { navLinkAttrs: { class: 'all-nav' } },
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()
    const buttons = wrapper.findAll('button')
    expect(buttons[0].classes()).toContain('all-nav')
    expect(buttons[1].classes()).toContain('all-nav')
  })

  // --- activeNavLinkAttrs / inactiveNavLinkAttrs ---

  it('active tab button has activeNavLinkAttrs', async () => {
    const wrapper = mount(BTabs, {
      props: { activeNavLinkAttrs: { class: 'link-active' } },
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()
    const buttons = wrapper.findAll('button')
    expect(buttons[0].classes()).toContain('link-active')
    expect(buttons[1].classes()).not.toContain('link-active')
  })

  it('inactive tab button has inactiveNavLinkAttrs', async () => {
    const wrapper = mount(BTabs, {
      props: { inactiveNavLinkAttrs: { class: 'link-inactive' } },
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()
    const buttons = wrapper.findAll('button')
    expect(buttons[0].classes()).not.toContain('link-inactive')
    expect(buttons[1].classes()).toContain('link-inactive')
  })

  // --- Tab click to activate ---

  it('clicking tab button activates the tab', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()

    const buttons = wrapper.findAll('button')
    expect(buttons[0].classes()).toContain('active')
    expect(buttons[1].classes()).not.toContain('active')

    await buttons[1].trigger('click')
    await nextTick()

    expect(buttons[0].classes()).not.toContain('active')
    expect(buttons[1].classes()).toContain('active')
  })

  // --- Disabled tab is skipped ---

  it('first enabled tab is selected when first tab is disabled', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First', disabled: true }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
          h(BTab, { id: 'tab-3', title: 'Third' }, () => 'three'),
        ],
      },
    })

    await nextTick()

    const buttons = wrapper.findAll('button')
    expect(buttons[0].classes()).not.toContain('active')
    expect(buttons[1].classes()).toContain('active')
  })

  // --- tabs-end slot ---

  it('renders tabs-end slot in the ul', () => {
    const wrapper = mount(BTabs, {
      slots: { 'tabs-end': 'endslot' },
    })
    const $ul = wrapper.get('ul')
    expect($ul.text()).toContain('endslot')
  })

  it('renders both tabs-start and tabs-end slots', () => {
    const wrapper = mount(BTabs, {
      slots: { 'tabs-start': 'start', 'tabs-end': 'end' },
    })
    const $ul = wrapper.get('ul')
    expect($ul.text()).toContain('start')
    expect($ul.text()).toContain('end')
  })

  // --- noTransition provided to children ---

  it('tab panes do not have tab-pane-instant when noTransition is false', async () => {
    const wrapper = mount(BTabs, {
      props: { noTransition: false },
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First' }, () => 'one')],
      },
    })
    await nextTick()
    const pane = wrapper.get('.tab-pane')
    expect(pane.classes()).not.toContain('tab-pane-instant')
    expect(pane.classes()).not.toContain('fade')
  })

  it('tab panes have tab-pane-instant when noTransition is true', async () => {
    const wrapper = mount(BTabs, {
      props: { noTransition: true },
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First' }, () => 'one')],
      },
    })
    await nextTick()
    const pane = wrapper.get('.tab-pane')
    expect(pane.classes()).toContain('tab-pane-instant')
  })

  it('merges navLinkAttrs, state attrs and titleLinkAttrs on the tab button', async () => {
    const wrapper = mount(BTabs, {
      props: {
        navLinkAttrs: { class: 'a', style: { color: 'red' } },
        activeNavLinkAttrs: { class: 'c' },
      },
      slots: {
        default: () => [
          h(
            BTab,
            {
              id: 'tab-1',
              title: 'First',
              titleLinkAttrs: { class: 'd', style: { margin: '1px' } },
            },
            () => 'one',
          ),
        ],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.classes()).toEqual(expect.arrayContaining(['nav-link', 'active', 'a', 'c', 'd']))
    expect(button.attributes('style')).toContain('color: red')
    expect(button.attributes('style')).toContain('margin: 1px')
  })

  it('merges tabAttrs and state tab attrs on panes', async () => {
    const wrapper = mount(BTabs, {
      props: {
        tabAttrs: { class: 'all-tabs' },
        activeTabAttrs: { class: 'on' },
        inactiveTabAttrs: { class: 'off' },
      },
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()
    const panes = wrapper.findAll('.tab-pane')
    expect(panes[0].classes()).toEqual(
      expect.arrayContaining(['tab-pane', 'active', 'all-tabs', 'on']),
    )
    expect(panes[0].classes()).not.toContain('off')
    expect(panes[1].classes()).toEqual(expect.arrayContaining(['tab-pane', 'all-tabs', 'off']))
    expect(panes[1].classes()).not.toContain('on')
  })

  // --- activate-tab event cancellation ---

  it('activate-tab event can be cancelled', async () => {
    const CancelTestComponent = {
      template: `
        <BTabs @activate-tab="onActivateTab">
          <BTab id="tab-1" title="First">one</BTab>
          <BTab id="tab-2" title="Second">two</BTab>
        </BTabs>
      `,
      data() {
        return {
          shouldPrevent: false,
        }
      },
      methods: {
        onActivateTab(payload: { event: { preventDefault: () => void } }) {
          if (this.shouldPrevent) {
            payload.event.preventDefault()
          }
        },
      },
      components: { BTabs, BTab },
    }

    const wrapper = mount(CancelTestComponent)
    await nextTick()
    await nextTick()

    const buttons = wrapper.findAll('button')
    // First tab is active
    expect(buttons[0].classes()).toContain('active')

    // Now enable prevention before clicking
    await wrapper.setData({ shouldPrevent: true })

    // Try clicking second tab
    await buttons[1].trigger('click')
    await nextTick()

    // Should remain on first tab since event was prevented
    expect(buttons[0].classes()).toContain('active')
    expect(buttons[1].classes()).not.toContain('active')
  })

  // --- Tab id attribute on button ---

  it('tab button has id from buttonId prop', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First', buttonId: 'my-btn' }, () => 'one')],
      },
    })
    await nextTick()
    const button = wrapper.get('button')
    expect(button.attributes('id')).toBe('my-btn')
  })

  // --- Default active tab ---

  it('first non-disabled tab is active by default', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { id: 'tab-1', title: 'First' }, () => 'one'),
          h(BTab, { id: 'tab-2', title: 'Second' }, () => 'two'),
        ],
      },
    })
    await nextTick()
    const buttons = wrapper.findAll('button')
    expect(buttons[0].classes()).toContain('active')
  })

  // --- v-model (activeId) ---

  it('selects tab by v-model (id)', async () => {
    const TestComponent = {
      template: `
        <BTabs v-model="activeId">
          <BTab id="tab-a" title="Tab A">Content A</BTab>
          <BTab id="tab-b" title="Tab B">Content B</BTab>
        </BTabs>
      `,
      data() {
        return { activeId: 'tab-b' }
      },
      components: { BTabs, BTab },
    }

    const wrapper = mount(TestComponent)
    await nextTick()
    await nextTick()

    const buttons = wrapper.findAll('button')
    expect(buttons[0].classes()).not.toContain('active')
    expect(buttons[1].classes()).toContain('active')
  })

  // --- Empty slot when no tabs ---

  it('shows empty slot when no tabs are provided', () => {
    const wrapper = mount(BTabs, {
      slots: { empty: 'No tabs available' },
    })
    expect(wrapper.text()).toContain('No tabs available')
  })

  it('does not show empty slot when tabs are provided', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [h(BTab, { id: 'tab-1', title: 'First' }, () => 'one')],
        empty: 'No tabs available',
      },
    })
    await nextTick()
    expect(wrapper.text()).not.toContain('No tabs available')
  })

  // A render-function slot passes new objects and functions to BTab on every render. BTabs used to
  // read them in its own render, so rendering the slot re-triggered BTabs ("Maximum recursive updates")
  it('does not loop when render-function tabs pass new attrs, handlers and title slots each render', async () => {
    const errorHandler = vi.fn<(err: unknown) => void>()
    const onClick = vi.fn<(id: string) => void>()
    const wrapper = mount(BTabs, {
      global: { config: { errorHandler } },
      slots: {
        default: () => [
          h(
            BTab,
            {
              id: 'tab-1',
              titleItemAttrs: { class: 'item', 'data-x': 'y' },
              titleLinkAttrs: { class: 'link', style: { margin: '1px' } },
              onClick: () => onClick('tab-1'),
            },
            { default: () => 'one', title: () => 'First' },
          ),
          h(
            BTab,
            {
              id: 'tab-2',
              titleItemAttrs: { class: 'item' },
              titleLinkAttrs: { class: 'link' },
              onClick: () => onClick('tab-2'),
            },
            { default: () => 'two', title: () => 'Second' },
          ),
        ],
      },
    })
    await nextTick()

    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(2)
    expect(wrapper.get('li').classes()).toContain('item')
    expect(buttons[0]?.classes()).toContain('link')
    expect(buttons[0]?.text()).toBe('First')

    await buttons[1]?.trigger('click')
    await nextTick()

    expect(onClick).toHaveBeenCalledWith('tab-2')
    expect(wrapper.findAll('button')[1]?.classes()).toContain('active')
    expect(errorHandler).not.toHaveBeenCalled()
  })

  // A `<slot />` inside a tab's #title compiles the BTabs slots as forwarded (`_: 3`), so every BTabs
  // render runs them again and creates a new inline click handler
  it('does not loop with an inline @click and forwarded slots', async () => {
    const errorHandler = vi.fn<(err: unknown) => void>()
    const clicks: number[] = []
    const wrapper = mount(
      () =>
        h(BTabs, null, {
          default: () =>
            [0, 1].map((index) =>
              h(
                BTab,
                { key: index, onClick: () => clicks.push(index) },
                { title: () => `Tab ${index}`, default: () => `content ${index}` },
              ),
            ),
          _: 3,
        }),
      { global: { config: { errorHandler } } },
    )
    await nextTick()
    await nextTick()

    await wrapper.findAll('button')[1].trigger('click')
    expect(clicks).toEqual([1])
    expect(wrapper.findAll('button')[1].classes()).toContain('active')
    expect(errorHandler).not.toHaveBeenCalled()
  })

  it('does not activate a tab whose @click handler calls preventDefault', async () => {
    const wrapper = mount(BTabs, {
      slots: {
        default: () => [
          h(BTab, { title: 'First' }, () => 'one'),
          h(
            BTab,
            { title: 'Second', onClick: (event: Event) => event.preventDefault() },
            () => 'two',
          ),
        ],
      },
    })
    await nextTick()

    await wrapper.findAll('button')[1].trigger('click')
    expect(wrapper.findAll('button')[0].classes()).toContain('active')
    expect(wrapper.findAll('button')[1].classes()).not.toContain('active')
  })

  describe('BTab `click` event', () => {
    /** Two tabs, the second with a listener of its own merged with one from a wrapper (`mergeProps`) */
    const mountMerged = (second: (event: MouseEvent) => void = () => {}) => {
      const calls: string[] = []
      const Wrapper = defineComponent({
        components: { BTab },
        inheritAttrs: false,
        setup: () => ({ first: () => calls.push('own') }),
        template: `<BTab value="b" title="b" v-bind="$attrs" @click="first" />`,
      })
      const wrapper = mount(
        () =>
          h(BTabs, null, () => [
            h(BTab, { value: 'a', title: 'a' }),
            h(Wrapper, {
              onClick: (event: MouseEvent) => {
                calls.push('outer')
                second(event)
              },
            }),
          ]),
        { attachTo: document.body },
      )
      return { calls, wrapper }
    }

    it('runs merged listeners in order and activates the tab', async () => {
      const { calls, wrapper } = mountMerged()
      await nextTick()
      await wrapper.findAll('.nav-link')[1]!.trigger('click')
      expect(calls).toEqual(['outer', 'own'])
      expect(wrapper.findAll('.nav-link')[1]!.classes()).toContain('active')
    })

    it('stays closed when one of the merged listeners calls preventDefault', async () => {
      const { calls, wrapper } = mountMerged((event) => event.preventDefault())
      await nextTick()
      await wrapper.findAll('.nav-link')[1]!.trigger('click')
      expect(calls).toEqual(['outer', 'own'])
      expect(wrapper.findAll('.nav-link')[0]!.classes()).toContain('active')
    })

    it('emits the native event, also for the active tab, and not for a disabled one', async () => {
      const wrapper = mount(BTabs, {
        slots: {
          default: () => [
            h(BTab, { value: 'a', title: 'a' }),
            h(BTab, { value: 'b', title: 'b', disabled: true }),
          ],
        },
      })
      await nextTick()
      const [first, disabled] = wrapper.findAll('.nav-link')
      await first!.trigger('click')
      disabled!.element.dispatchEvent(new MouseEvent('click'))
      const tabs = wrapper.findAllComponents(BTab)
      expect(tabs[0]!.emitted('click')).toHaveLength(1)
      expect(tabs[0]!.emitted('click')![0]![0]).toBeInstanceOf(MouseEvent)
      expect(tabs[1]!.emitted('click')).toBeUndefined()
    })

    it('runs a `.once` listener once', async () => {
      const onClick = vi.fn<() => void>()
      const wrapper = mount(BTabs, {
        slots: { default: () => h(BTab, { value: 'a', title: 'a', onClickOnce: onClick }) },
      })
      await nextTick()
      await wrapper.get('.nav-link').trigger('click')
      await wrapper.get('.nav-link').trigger('click')
      expect(onClick).toHaveBeenCalledOnce()
    })
  })

  // --- Id-only selection (ID_BASED_V_MODELS) ---

  describe('selection by key (`value`, else `id`)', () => {
    const settle = async () => {
      for (let i = 0; i < 4; i++) await nextTick()
    }
    const activePanes = (wrapper: ReturnType<typeof mount>) =>
      wrapper.findAll('.tab-pane.active').map((pane) => pane.text())
    const activeButtons = (wrapper: ReturnType<typeof mount>) =>
      wrapper.findAll('.nav-link.active').map((button) => button.text())

    /** A parent that renders `labels` as tabs, with an optional `v-model` */
    const dynamicTabs = (
      labels: ReturnType<typeof ref<string[]>>,
      model?: ReturnType<typeof ref<string | undefined>>,
      tabProps: (label: string) => Record<string, unknown> = (label) => ({ id: label }),
    ) =>
      defineComponent({
        setup: () => () =>
          h(
            BTabs,
            model
              ? {
                  modelValue: model.value,
                  'onUpdate:modelValue': (value: string) => (model.value = value),
                }
              : null,
            () =>
              (labels.value ?? []).map((label) =>
                h(BTab, { key: label, title: label, ...tabProps(label) }, () => label),
              ),
          ),
      })

    it('has no index model: `index` is not a prop and `update:index` is never emitted', async () => {
      const wrapper = mount(BTabs, {
        props: { index: 1 } as Record<string, unknown>,
        slots: {
          default: () => [
            h(BTab, { id: 'a', title: 'A' }, () => 'A'),
            h(BTab, { id: 'b', title: 'B' }, () => 'B'),
          ],
        },
      })
      await settle()
      await wrapper.findAll('button')[1]!.trigger('click')
      await settle()
      expect(wrapper.emitted('update:index')).toBeUndefined()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
      // `index` falls through as a plain attribute
      expect(wrapper.attributes('index')).toBe('1')
    })

    // #2776: the model names a tab that only exists later
    it('selects the `v-model` tab when the tabs are added after mount (#2776)', async () => {
      const labels = ref<string[]>([])
      const model = ref<string | undefined>('b')
      const wrapper = mount(dynamicTabs(labels, model), { attachTo: document.body })
      await settle()
      labels.value = ['a', 'b', 'c']
      await settle()
      expect(model.value).toBe('b')
      expect(activePanes(wrapper)).toEqual(['b'])
      expect(activeButtons(wrapper)).toEqual(['b'])
    })

    it('activates the first enabled tab when the tabs are added after mount, without a model', async () => {
      const labels = ref<string[]>([])
      const wrapper = mount(
        dynamicTabs(labels, undefined, () => ({})),
        { attachTo: document.body },
      )
      await settle()
      labels.value = ['a', 'b', 'c']
      await settle()
      expect(activePanes(wrapper)).toEqual(['a'])
      expect(activeButtons(wrapper)).toEqual(['a'])
    })

    it('activates a tab again after every tab was removed and new ones added', async () => {
      const labels = ref<string[]>(['a', 'b'])
      const model = ref<string | undefined>()
      const wrapper = mount(dynamicTabs(labels, model), { attachTo: document.body })
      await settle()
      labels.value = []
      await settle()
      labels.value = ['x', 'y']
      await settle()
      expect(model.value).toBe('x')
      expect(activePanes(wrapper)).toEqual(['x'])
    })

    it('emits the generated id of a tab without an `id`', async () => {
      const labels = ref<string[]>(['a', 'b'])
      const model = ref<string | undefined>()
      const wrapper = mount(
        dynamicTabs(labels, model, () => ({})),
        { attachTo: document.body },
      )
      await settle()
      const panes = wrapper.findAll('.tab-pane')
      expect(model.value).toBe(panes[0]!.attributes('id'))
      await wrapper.findAll('button')[1]!.trigger('click')
      await settle()
      expect(model.value).toBe(panes[1]!.attributes('id'))
    })

    it('falls back to the first enabled tab when the initial `v-model` names a disabled tab', async () => {
      const model = ref<string | undefined>('b')
      const wrapper = mount(
        dynamicTabs(ref(['a', 'b', 'c']), model, (label) => ({
          id: label,
          disabled: label === 'b',
        })),
        { attachTo: document.body },
      )
      await settle()
      expect(model.value).toBe('a')
      expect(activePanes(wrapper)).toEqual(['a'])
    })

    it('moves to the first enabled tab when the active tab is removed', async () => {
      const labels = ref<string[]>(['a', 'b', 'c'])
      const model = ref<string | undefined>('b')
      const wrapper = mount(dynamicTabs(labels, model), { attachTo: document.body })
      await settle()
      labels.value = ['a', 'c']
      await settle()
      expect(model.value).toBe('a')
      expect(activePanes(wrapper)).toEqual(['a'])
    })

    it('moves to the first enabled tab when the active tab becomes disabled', async () => {
      const disabled = ref(false)
      const model = ref<string | undefined>('b')
      const wrapper = mount(
        defineComponent({
          setup: () => () =>
            h(
              BTabs,
              {
                modelValue: model.value,
                'onUpdate:modelValue': (value: string) => (model.value = value),
              },
              () => [
                h(BTab, { id: 'a', title: 'a' }, () => 'a'),
                h(BTab, { id: 'b', title: 'b', disabled: disabled.value }, () => 'b'),
              ],
            ),
        }),
        { attachTo: document.body },
      )
      await settle()
      expect(model.value).toBe('b')
      disabled.value = true
      await settle()
      expect(model.value).toBe('a')
      expect(activePanes(wrapper)).toEqual(['a'])
    })

    it('does not emit `activate-tab` when a tab is inserted before the active one', async () => {
      const labels = ref<string[]>(['a', 'b'])
      const model = ref<string | undefined>('b')
      const onActivate = vi.fn<(payload: unknown) => void>()
      const wrapper = mount(
        defineComponent({
          setup: () => () =>
            h(
              BTabs,
              {
                modelValue: model.value,
                'onUpdate:modelValue': (value: string) => (model.value = value),
                'onActivate-tab': onActivate,
              },
              () => labels.value.map((l) => h(BTab, { key: l, id: l, title: l }, () => l)),
            ),
        }),
        { attachTo: document.body },
      )
      await settle()
      labels.value = ['z', 'a', 'b']
      await settle()
      expect(onActivate).not.toHaveBeenCalled()
      expect(model.value).toBe('b')
      expect(activeButtons(wrapper)).toEqual(['b'])
      expect(wrapper.findAll('.nav-link').map((b) => b.text())).toEqual(['z', 'a', 'b'])
    })

    describe('written order', () => {
      type Item = { key: string; disabled?: boolean }
      const items = (...keys: string[]): Item[] => keys.map((key) => ({ key }))
      const buttons = (wrapper: ReturnType<typeof mount>) =>
        wrapper.findAll('.nav-link').map((button) => button.text())

      /** Lazy tabs from `list`, written in BTabs' slot or by a component inside it */
      const mountList = async (initial: Item[], wrapped = false, active?: string) => {
        const list = ref<Item[]>(initial)
        const model = ref<string | undefined>(active)
        const updates: unknown[] = []
        const rendered: string[] = []
        const Content = defineComponent({
          props: { label: { type: String, required: true } },
          setup: (props) => {
            rendered.push(props.label)
            return () => props.label
          },
        })
        const tabs = () =>
          list.value.map(({ key, disabled }) =>
            h(BTab, { key, value: key, title: key, disabled }, () => h(Content, { label: key })),
          )
        const Wrapped = defineComponent({ setup: () => tabs })
        const wrapper = mount(
          defineComponent({
            setup: () => () =>
              h(
                BTabs,
                {
                  lazy: true,
                  modelValue: model.value,
                  'onUpdate:modelValue': (value: unknown) => {
                    updates.push(value)
                    model.value = value as string
                  },
                },
                () => (wrapped ? h(Wrapped) : tabs()),
              ),
          }),
          { attachTo: document.body },
        )
        await settle()
        updates.length = 0
        rendered.length = 0
        return { list, model, updates, rendered, wrapper }
      }

      describe.each([
        ['in the slot', false],
        ['in a wrapper component', true],
      ])('tabs %s', (_, wrapped) => {
        it.each([
          ['a tab added in front', ['z', 'a', 'b', 'c']],
          ['a tab added in the middle', ['a', 'z', 'b', 'c']],
          ['a reordered list', ['c', 'b', 'a']],
          ['added, removed and reordered together', ['c', 'y', 'b', 'z']],
        ])('follows %s, and only the order changes', async (_name, keys) => {
          const { list, model, updates, rendered, wrapper } = await mountList(
            items('a', 'b', 'c'),
            wrapped,
            'b',
          )
          list.value = items(...keys)
          await settle()
          expect(buttons(wrapper)).toEqual(keys)
          expect(activeButtons(wrapper)).toEqual(['b'])
          expect(activePanes(wrapper)).toEqual(['b'])
          expect(model.value).toBe('b')
          expect(updates).toEqual([])
          expect(rendered).toEqual([])
        })

        it.each([
          ['a replaced list', items('a', 'b', 'c'), items('x', 'y', 'z'), 'x'],
          [
            'a replaced list whose tabs were all disabled',
            [{ key: 'a', disabled: true }],
            items('x', 'y', 'z'),
            'x',
          ],
          ['a list that was empty', [], items('x', 'y', 'z'), 'x'],
          [
            'the active tab removed and the rest reordered',
            items('a', 'b', 'c'),
            items('c', 'b'),
            'c',
          ],
        ])('falls back once to the first tab of %s', async (_name, before, after, first) => {
          const { list, model, updates, rendered, wrapper } = await mountList(before, wrapped)
          list.value = after
          await settle()
          expect(buttons(wrapper)).toEqual(after.map((item) => item.key))
          expect(activeButtons(wrapper)).toEqual([first])
          expect(activePanes(wrapper)).toEqual([first])
          expect(model.value).toBe(first)
          expect(updates).toEqual([first])
          // No other tab was active on the way: its lazy content would have mounted
          expect(rendered).toEqual([first])
        })

        it('falls back once to the first enabled tab when the active one is disabled and the list reordered', async () => {
          const { list, updates, wrapper } = await mountList(items('a', 'b', 'c'), wrapped)
          list.value = [{ key: 'c' }, { key: 'b' }, { key: 'a', disabled: true }]
          await settle()
          expect(buttons(wrapper)).toEqual(['c', 'b', 'a'])
          expect(activeButtons(wrapper)).toEqual(['c'])
          expect(updates).toEqual(['c'])
        })

        it('moves with the keyboard in the new order', async () => {
          const { list, model, wrapper } = await mountList(items('a', 'b', 'c'), wrapped, 'b')
          list.value = items('c', 'b', 'a')
          await settle()
          await wrapper.find('.nav-link.active').trigger('keydown', { key: 'ArrowRight' })
          await settle()
          expect(model.value).toBe('a')
          expect(document.activeElement?.textContent?.trim()).toBe('a')
          await wrapper.find('.nav-link.active').trigger('keydown', { key: 'Home' })
          await settle()
          expect(model.value).toBe('c')
        })
      })

      it('puts a `v-if` tab back in its place', async () => {
        const show = ref(true)
        const wrapper = mount(
          defineComponent({
            components: { BTabs, BTab },
            setup: () => ({ show }),
            template: `<BTabs>
              <BTab value="a" title="a" v-if="show" /><BTab value="b" title="b" />
              <BTab value="c" title="c" v-if="show" /><BTab value="d" title="d" />
            </BTabs>`,
          }),
          { attachTo: document.body },
        )
        await settle()
        show.value = false
        await settle()
        expect(buttons(wrapper)).toEqual(['b', 'd'])
        expect(activeButtons(wrapper)).toEqual(['b'])
        show.value = true
        await settle()
        expect(buttons(wrapper)).toEqual(['a', 'b', 'c', 'd'])
        expect(activeButtons(wrapper)).toEqual(['b'])
      })

      it('keeps the order of nested BTabs apart', async () => {
        const outer = ref(['a', 'b'])
        const inner = ref(['x', 'y'])
        const tabs = (keys: string[], content: (key: string) => unknown) =>
          keys.map((key) => h(BTab, { key, value: key, title: key }, () => content(key)))
        const wrapper = mount(
          defineComponent({
            setup: () => () =>
              h(BTabs, { navAttrs: { id: 'outer' } }, () =>
                tabs(outer.value, (key) =>
                  key === 'a'
                    ? h(BTabs, { navAttrs: { id: 'inner' } }, () => tabs(inner.value, (k) => k))
                    : key,
                ),
              ),
          }),
          { attachTo: document.body },
        )
        await settle()
        inner.value = ['z', 'y', 'x']
        outer.value = ['c', 'b', 'a']
        await settle()
        const titles = (id: string) => wrapper.findAll(`#${id} .nav-link`).map((b) => b.text())
        expect(titles('outer')).toEqual(['c', 'b', 'a'])
        expect(titles('inner')).toEqual(['z', 'y', 'x'])
      })
    })

    it('applies a `v-model` change from outside without `activate-tab`', async () => {
      const model = ref<string | undefined>('a')
      const onActivate = vi.fn<(payload: unknown) => void>()
      const wrapper = mount(
        defineComponent({
          setup: () => () =>
            h(
              BTabs,
              {
                modelValue: model.value,
                'onUpdate:modelValue': (value: string) => (model.value = value),
                'onActivate-tab': onActivate,
              },
              () => [
                h(BTab, { id: 'a', title: 'a' }, () => 'a'),
                h(BTab, { id: 'b', title: 'b' }, () => 'b'),
              ],
            ),
        }),
        { attachTo: document.body },
      )
      await settle()
      model.value = 'b'
      await settle()
      expect(activePanes(wrapper)).toEqual(['b'])
      expect(onActivate).not.toHaveBeenCalled()
      // an id no tab has falls back to the first enabled tab
      model.value = 'nope'
      await settle()
      expect(model.value).toBe('a')
      expect(activePanes(wrapper)).toEqual(['a'])
    })

    it('moves through the buttons as shown with the keyboard, skipping disabled tabs', async () => {
      const wrapper = mount(BTabs, {
        attachTo: document.body,
        slots: {
          default: () => [
            h(BTab, { id: 'a', title: 'a' }, () => 'a'),
            h(BTab, { id: 'b', title: 'b', disabled: true }, () => 'b'),
            h(BTab, { id: 'c', title: 'c' }, () => 'c'),
            h(BTab, { id: 'd', title: 'd' }, () => 'd'),
          ],
        },
      })
      await settle()
      const press = async (key: string) => {
        await wrapper.get('.nav-link.active').trigger('keydown', { key })
        await settle()
      }
      await press('ArrowRight')
      expect(activePanes(wrapper)).toEqual(['c'])
      await press('End')
      expect(activePanes(wrapper)).toEqual(['d'])
      await press('ArrowRight')
      expect(activePanes(wrapper)).toEqual(['d'])
      await press('ArrowLeft')
      await press('ArrowLeft')
      expect(activePanes(wrapper)).toEqual(['a'])
      await press('End')
      await press('Home')
      expect(activePanes(wrapper)).toEqual(['a'])
      expect(document.activeElement?.textContent?.trim()).toBe('a')
      // c, d, c, a, d, a: staying on the last tab emits nothing
      expect(wrapper.emitted('activate-tab')).toHaveLength(6)
    })

    it('selects by `value` and emits it, keeping DOM ids separate', async () => {
      const model = ref<string | number | undefined>(2)
      const wrapper = mount(
        defineComponent({
          setup: () => () =>
            h(
              BTabs,
              {
                modelValue: model.value,
                'onUpdate:modelValue': (v: string | number | undefined) => (model.value = v),
              },
              () => [
                h(BTab, { id: 'pane-one', value: 1, title: 'one' }, () => 'one'),
                h(BTab, { id: 'pane-two', value: 2, title: 'two' }, () => 'two'),
                h(BTab, { value: 'three', title: 'three' }, () => 'three'),
              ],
            ),
        }),
      )
      await settle()
      expect(activePanes(wrapper)).toEqual(['two'])
      expect(wrapper.find('.tab-pane.active').attributes('id')).toBe('pane-two')
      // a tab id is not a key when the tab has a `value`
      model.value = 'pane-one'
      await settle()
      expect(activePanes(wrapper)).toEqual(['one'])
      expect(model.value).toBe(1)
      const tabs = wrapper.findComponent(BTabs)
      await wrapper.findAll('.nav-link')[2]!.trigger('click')
      await settle()
      expect(model.value).toBe('three')
      expect(tabs.emitted('activate-tab')?.at(-1)?.[0]).toMatchObject({
        newValue: 'three',
        prevValue: 1,
      })
      // ARIA pairs stay on the DOM ids
      const button = wrapper.findAll('.nav-link')[0]!
      expect(button.attributes('aria-controls')).toBe('pane-one')
    })

    it('falls back to the `id` for a tab without `value`', async () => {
      const wrapper = mount(BTabs, {
        props: { modelValue: 'b' },
        slots: {
          default: () => [
            h(BTab, { id: 'a', title: 'a' }, () => 'a'),
            h(BTab, { id: 'b', title: 'b' }, () => 'b'),
          ],
        },
      })
      await settle()
      expect(activePanes(wrapper)).toEqual(['b'])
      await wrapper.findAll('.nav-link')[0]!.trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['a'])
    })

    it('treats a changed key on the active tab like an unknown key: the first enabled tab', async () => {
      const key = ref('first')
      const model = ref<string | number | undefined>('first')
      const wrapper = mount(
        defineComponent({
          setup: () => () =>
            h(
              BTabs,
              {
                modelValue: model.value,
                'onUpdate:modelValue': (v: string | number | undefined) => (model.value = v),
              },
              () => [
                h(BTab, { value: 'zero', title: 'zero' }, () => 'zero'),
                h(BTab, { value: key.value, title: 'keyed' }, () => 'keyed'),
              ],
            ),
        }),
      )
      await settle()
      expect(activePanes(wrapper)).toEqual(['keyed'])
      key.value = 'renamed'
      await settle()
      expect(activePanes(wrapper)).toEqual(['zero'])
      expect(model.value).toBe('zero')
      expect(wrapper.findComponent(BTabs).emitted('activate-tab')).toBeUndefined()
    })

    it('selects the first registered tab when two tabs share a key', async () => {
      const wrapper = mount(BTabs, {
        props: { modelValue: 'b' },
        slots: {
          default: () => [
            h(BTab, { id: 'a', title: 'a' }, () => 'a'),
            h(BTab, { value: 'b', title: 'b1' }, () => 'b1'),
            h(BTab, { id: 'b', title: 'b2' }, () => 'b2'),
          ],
        },
      })
      await settle()
      expect(activePanes(wrapper)).toEqual(['b1'])
    })

    it('exposes no methods: positional control is the keyboard, selection is the `v-model`', () => {
      const wrapper = mount(BTabs)
      for (const name of ['next', 'prev', 'first', 'last']) {
        expect((wrapper.vm as unknown as Record<string, unknown>)[name]).toBeUndefined()
      }
      const tab = mount(BTab)
      for (const name of ['activate', 'deactivate']) {
        expect((tab.vm as unknown as Record<string, unknown>)[name]).toBeUndefined()
      }
    })

    it('renders the active pane on the first client render, without ids', async () => {
      const wrapper = mount(BTabs, {
        slots: {
          default: () => [h(BTab, { title: 'A' }, () => 'A'), h(BTab, { title: 'B' }, () => 'B')],
        },
      })
      // the very first render has the active pane; the buttons come once the tabs registered
      expect(activePanes(wrapper)).toEqual(['A'])
      await nextTick()
      expect(activeButtons(wrapper)).toEqual(['A'])
      const pane = wrapper.findAll('.tab-pane')[0]!
      const button = wrapper.findAll('.nav-link')[0]!
      expect(button.attributes('aria-controls')).toBe(pane.attributes('id'))
      expect(pane.attributes('aria-labelledby')).toBe(button.attributes('id'))
    })

    it('activates a tab that a wrapper component renders', async () => {
      const WrappedTab = defineComponent({
        props: { title: { type: String, default: '' } },
        setup:
          (props, { slots }) =>
          () =>
            h(BTab, { title: props.title }, slots),
      })
      const wrapper = mount(BTabs, {
        attachTo: document.body,
        slots: {
          default: () => [
            h(WrappedTab, { title: 'A' }, () => 'A'),
            h(WrappedTab, { title: 'B' }, () => 'B'),
          ],
        },
      })
      await settle()
      expect(activePanes(wrapper)).toEqual(['A'])
      expect(activeButtons(wrapper)).toEqual(['A'])
      expect(wrapper.text()).not.toContain('empty')
    })

    it('does not warn when tabs start empty and are added later', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const labels = ref<string[]>([])
      mount(
        dynamicTabs(labels, undefined, () => ({})),
        { attachTo: document.body },
      )
      await settle()
      labels.value = ['a', 'b']
      await settle()
      expect(warn).not.toHaveBeenCalled()
      warn.mockRestore()
    })

    it('keeps the content of the initially active lazy tab after it is left', async () => {
      const wrapper = mount(BTabs, {
        attachTo: document.body,
        props: { lazy: true },
        slots: {
          default: () => [
            h(BTab, { id: 'a', title: 'a' }, () => h('span', { class: 'lazy' }, 'A')),
            h(BTab, { id: 'b', title: 'b' }, () => h('span', { class: 'lazy' }, 'B')),
          ],
        },
      })
      await settle()
      expect(wrapper.findAll('.lazy').map((n) => n.text())).toEqual(['A'])
      await wrapper.findAll('button')[1]!.trigger('click')
      await settle()
      expect(wrapper.findAll('.lazy').map((n) => n.text())).toEqual(['A', 'B'])
    })

    describe('tabs and `v-model` changed in the same tick', () => {
      const keyings: [string, (label: string) => Record<string, unknown>][] = [
        ['value', (label) => ({ value: label })],
        ['id', (label) => ({ id: label })],
      ]
      /** Mounts tabs `a`, `b` (active), records every emit and which lazy contents ever mounted */
      const mountTabs = async (
        tabProps: (label: string) => Record<string, unknown>,
        initial = ['a', 'b'],
        active = 'b',
      ) => {
        const labels = ref<string[]>(initial)
        const model = ref<string | undefined>(active)
        const updates: unknown[] = []
        const activate = vi.fn<() => void>()
        const rendered: string[] = []
        const Content = defineComponent({
          props: { label: { type: String, required: true } },
          setup: (props) => {
            rendered.push(props.label)
            return () => props.label
          },
        })
        const wrapper = mount(
          defineComponent({
            setup: () => () =>
              h(
                BTabs,
                {
                  lazy: true,
                  modelValue: model.value,
                  'onUpdate:modelValue': (value: unknown) => {
                    updates.push(value)
                    model.value = value as string
                  },
                  onActivateTab: activate,
                },
                () =>
                  labels.value.map((label) =>
                    h(BTab, { key: label, title: label, ...tabProps(label) }, () =>
                      h(Content, { label }),
                    ),
                  ),
              ),
          }),
          { attachTo: document.body },
        )
        await settle()
        expect(updates).toEqual([])
        expect(rendered).toEqual([active])
        const expectActive = (label: string) => {
          expect(activePanes(wrapper)).toEqual([label])
          expect(activeButtons(wrapper)).toEqual([label])
          expect(activate).not.toHaveBeenCalled()
        }
        return { labels, model, updates, rendered, expectActive }
      }

      it.each(keyings)('selects a tab added in the same tick (by `%s`)', async (_, tabProps) => {
        const { labels, model, updates, rendered, expectActive } = await mountTabs(tabProps)
        labels.value = [...labels.value, 'c']
        model.value = 'c'
        await nextTick()
        expect(model.value).toBe('c')
        expect(updates).toEqual([])
        expectActive('c')
        // No other tab was active on the way: its lazy content would have mounted
        expect(rendered).toEqual(['b', 'c'])
      })

      it.each(keyings)(
        'selects another tab when the active one is removed in the same tick (by `%s`)',
        async (_, tabProps) => {
          const { labels, model, updates, rendered, expectActive } = await mountTabs(tabProps, [
            'a',
            'b',
            'c',
          ])
          labels.value = ['a', 'c']
          model.value = 'c'
          await nextTick()
          expect(model.value).toBe('c')
          expect(updates).toEqual([])
          expectActive('c')
          expect(rendered).toEqual(['b', 'c'])
        },
      )

      it.each(keyings)(
        'selects a tab of a new list set in the same tick (by `%s`)',
        async (_, tabProps) => {
          const { labels, model, updates, rendered, expectActive } = await mountTabs(tabProps)
          labels.value = ['x', 'y', 'z']
          model.value = 'y'
          await nextTick()
          expect(model.value).toBe('y')
          expect(updates).toEqual([])
          expectActive('y')
          expect(rendered).toEqual(['b', 'y'])
        },
      )

      it('selects a tab enabled in the same tick', async () => {
        const disabled = ref(true)
        const { model, updates, rendered, expectActive } = await mountTabs(
          (label) => ({ value: label, disabled: label === 'c' && disabled.value }),
          ['a', 'b', 'c'],
        )
        disabled.value = false
        model.value = 'c'
        await nextTick()
        expect(model.value).toBe('c')
        expect(updates).toEqual([])
        expectActive('c')
        expect(rendered).toEqual(['b', 'c'])
      })

      it('falls back once for the key of a disabled tab', async () => {
        const { model, updates, expectActive } = await mountTabs(
          (label) => ({ value: label, disabled: label === 'c' }),
          ['a', 'b', 'c'],
        )
        model.value = 'c'
        await nextTick()
        expect(model.value).toBe('a')
        expect(updates).toEqual(['a'])
        expectActive('a')
      })

      it('falls back to the first enabled tab, with one update, for a key that no tab has', async () => {
        const { model, updates, expectActive } = await mountTabs(
          (label) => ({
            value: label,
            disabled: label === 'a',
          }),
          ['a', 'b', 'c'],
          'c',
        )
        model.value = 'missing'
        await nextTick()
        expect(model.value).toBe('b')
        expect(updates).toEqual(['b'])
        expectActive('b')
      })

      it('leaves an unknown key in the model while the fallback tab is already active', async () => {
        const { model, updates, expectActive } = await mountTabs(
          (label) => ({ value: label }),
          ['a', 'b'],
          'a',
        )
        model.value = 'missing'
        await nextTick()
        expect(model.value).toBe('missing')
        expect(updates).toEqual([])
        expectActive('a')
      })

      it('falls back once, to a tab of the new list, for a new list and an unknown key', async () => {
        const { labels, model, updates, rendered, expectActive } = await mountTabs((label) => ({
          value: label,
        }))
        labels.value = ['x']
        model.value = 'missing'
        await nextTick()
        expect(model.value).toBe('x')
        expect(updates).toEqual(['x'])
        expectActive('x')
        expect(rendered).toEqual(['b', 'x'])
      })
    })
  })

  describe('title slot updates', () => {
    const title = (wrapper: ReturnType<typeof mount>) => wrapper.get('[role="tab"]').text()

    it('updates the label when a v-for item is replaced', async () => {
      const wrapper = mount({
        components: { BTabs, BTab },
        data: () => ({ items: [{ id: 'a', t: 'Old' }] }),
        template: `
          <BTabs>
            <BTab v-for="i in items" :key="i.id"><template #title>{{ i.t }}</template></BTab>
          </BTabs>`,
      })
      await nextTick()
      expect(title(wrapper)).toBe('Old')
      await wrapper.setData({ items: [{ id: 'a', t: 'New' }] })
      expect(title(wrapper)).toBe('New')
    })

    it('follows a title slot added and removed with v-if', async () => {
      const wrapper = mount({
        components: { BTabs, BTab },
        data: () => ({ custom: false }),
        template: `
          <BTabs>
            <BTab title="Prop"><template v-if="custom" #title>Slot</template></BTab>
          </BTabs>`,
      })
      await nextTick()
      expect(title(wrapper)).toBe('Prop')
      await wrapper.setData({ custom: true })
      expect(title(wrapper)).toBe('Slot')
      await wrapper.setData({ custom: false })
      expect(title(wrapper)).toBe('Prop')
    })

    it('keeps the state of the title content when the slot function changes', async () => {
      const unmounted = vi.fn<() => void>()
      const Counter = defineComponent({
        props: { label: { type: String, required: true } },
        setup(props) {
          const count = ref(0)
          onUnmounted(unmounted)
          return () => h('span', { onClick: () => count.value++ }, `${props.label} ${count.value}`)
        },
      })
      const label = ref('Old')
      const renders = vi.fn<() => void>()
      const wrapper = mount(() => {
        renders()
        const text = label.value
        return h(BTabs, null, () => [
          h(BTab, { id: 'a' }, { default: () => 'one', title: () => h(Counter, { label: text }) }),
        ])
      })
      await nextTick()
      await wrapper.get('[role="tab"] span').trigger('click')
      expect(title(wrapper)).toBe('Old 1')
      label.value = 'New'
      await nextTick()
      expect(title(wrapper)).toBe('New 1')
      expect(unmounted).not.toHaveBeenCalled()
      // The refreshed title does not render the parent again
      expect(renders).toHaveBeenCalledTimes(2)
    })
  })
})
