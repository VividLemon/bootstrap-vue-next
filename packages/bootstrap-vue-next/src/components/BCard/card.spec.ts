import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { h } from 'vue'
import BCard from './BCard.vue'
import type { CardImgSlotProps } from '../../types'
import BCardImg from './BCardImg.vue'
import BCardHeader from './BCardHeader.vue'
import BCardBody from './BCardBody.vue'
import BCardFooter from './BCardFooter.vue'

describe('card', () => {
  enableAutoUnmount(afterEach)

  it('tag is div by default', () => {
    const wrapper = mount(BCard)
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('tag is prop tag', () => {
    const wrapper = mount(BCard, {
      props: { tag: 'span' },
    })
    expect(wrapper.element.tagName).toBe('SPAN')
  })

  it('has static class card', () => {
    const wrapper = mount(BCard)
    expect(wrapper.classes()).toContain('card')
  })

  it('has class text-{type} when prop align', async () => {
    const wrapper = mount(BCard, {
      props: { align: 'start' },
    })
    expect(wrapper.classes()).toContain('text-start')
    await wrapper.setProps({ align: undefined })
    expect(wrapper.classes()).not.toContain('text-start')
  })

  it('has class fg-{type} when prop fg', async () => {
    const wrapper = mount(BCard, {
      props: { color: { fg: 'primary' } },
    })
    expect(wrapper.classes()).toContain('fg-primary')
    await wrapper.setProps({ color: { fg: undefined } })
    expect(wrapper.classes()).not.toContain('fg-primary')
  })

  it('has class bg-{type} when prop bg', async () => {
    const wrapper = mount(BCard, {
      props: { color: { bg: 'primary' } },
    })
    expect(wrapper.classes()).toContain('bg-primary')
    await wrapper.setProps({ color: { bg: undefined } })
    expect(wrapper.classes()).not.toContain('bg-primary')
  })

  it('has class border-{type} when prop border', async () => {
    const wrapper = mount(BCard, {
      props: { color: { border: 'primary' } },
    })
    expect(wrapper.classes()).toContain('border-primary')
    await wrapper.setProps({ color: { border: undefined } })
    expect(wrapper.classes()).not.toContain('border-primary')
  })

  it.each(['start', 'end'] as const)(
    'has class card-row and card-img-%s when imgPlacement',
    (placement) => {
      const wrapper = mount(BCard, {
        props: { imgPlacement: placement, imgSrc: '/a.png' },
      })
      expect(wrapper.classes()).toContain('card-row')
      expect(wrapper.find('img').classes()).toContain(`card-img-${placement}`)
      expect(wrapper.classes()).not.toContain('flex-row')
      expect(wrapper.classes()).not.toContain('flex-row-reverse')
    },
  )

  it.each(['top', 'bottom', 'overlay'] as const)(
    'does not have card-row when imgPlacement %s',
    (placement) => {
      const wrapper = mount(BCard, { props: { imgPlacement: placement, imgSrc: '/a.png' } })
      expect(wrapper.classes()).not.toContain('card-row')
    },
  )

  it('renders image, header, body and footer in order within the card', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/a.png', header: 'H', title: 'T', footer: 'F' },
      slots: { default: 'Body' },
    })
    const children = Array.from(wrapper.element.children).map((e) => e.className)
    expect(children[0]).toContain('card-img-top')
    expect(children[1]).toContain('card-header')
    expect(children[2]).toContain('card-body')
    expect(children[3]).toContain('card-footer')
  })

  it('renders overlay image with card-img and card-img-overlay body', () => {
    const wrapper = mount(BCard, { props: { imgPlacement: 'overlay', imgSrc: '/a.png' } })
    expect(wrapper.find('img').classes()).toContain('card-img')
    expect(wrapper.find('.card-img-overlay').exists()).toBe(true)
  })

  it('renders img slot', () => {
    const wrapper = mount(BCard, {
      slots: { img: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
  })

  it('renders img in correct order when not prop imgBottom', () => {
    const wrapper = mount(BCard, {
      props: { header: 'header', bodyText: 'bodyText', footer: 'footer', imgBottom: false },
      slots: { img: 'img' },
    })
    expect(wrapper.text()).toBe('imgheaderbodyTextfooter')
  })

  it('does not render b-card-img when slot img', () => {
    const wrapper = mount(BCard, {
      slots: { img: 'img' },
    })
    const $cardimg = wrapper.findComponent(BCardImg)
    expect($cardimg.exists()).toBe(false)
  })

  it('renders img in correct order when prop imgBottom', () => {
    const wrapper = mount(BCard, {
      props: { header: 'header', bodyText: 'bodyText', footer: 'footer', imgPlacement: 'bottom' },
      slots: { img: 'img' },
    })
    expect(wrapper.text()).toBe('headerbodyTextfooterimg')
  })

  it('does not have child BCardImg by default', () => {
    const wrapper = mount(BCard)
    const $img = wrapper.findComponent(BCardImg)
    expect($img.exists()).toBe(false)
  })

  it('has child BCardImg when prop imgSrc', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc' },
    })
    const $img = wrapper.findComponent(BCardImg)
    expect($img.exists()).toBe(true)
  })

  it('child BCardImg has its prop src as imgSrc', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc' },
    })
    const $img = wrapper.getComponent(BCardImg)
    expect($img.props('src')).toBe('/abc')
  })

  it('child BCardImg has its prop width as imgWidth string', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc', imgWidth: '100' },
    })
    const $img = wrapper.getComponent(BCardImg)
    expect($img.props('width')).toBe('100')
  })

  it('child BCardImg has its prop height as imgHeight', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc', imgHeight: 100 },
    })
    const $img = wrapper.getComponent(BCardImg)
    expect($img.props('height')).toBe(100)
  })

  it('child BCardImg has its prop height as imgHeight string', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc', imgHeight: '100' },
    })
    const $img = wrapper.getComponent(BCardImg)
    expect($img.props('height')).toBe('100')
  })

  it('does not have child BCardHeader by default', () => {
    const wrapper = mount(BCard)
    const $header = wrapper.findComponent(BCardHeader)
    expect($header.exists()).toBe(false)
  })

  it('has child BCardHeader when prop header', () => {
    const wrapper = mount(BCard, {
      props: { header: 'foobar' },
    })
    const $header = wrapper.findComponent(BCardHeader)
    expect($header.exists()).toBe(true)
  })

  it('has child BCardHeader when slot header', () => {
    const wrapper = mount(BCard, {
      slots: { header: 'foobar' },
    })
    const $header = wrapper.findComponent(BCardHeader)
    expect($header.exists()).toBe(true)
  })

  it('child BCardHeader merges headerAttrs', () => {
    const wrapper = mount(BCard, {
      props: { header: 'foobar', headerAttrs: { class: ['foobar'], 'data-x': '1' } },
    })
    const $header = wrapper.getComponent(BCardHeader)
    expect($header.classes()).toEqual(expect.arrayContaining(['card-header', 'foobar']))
    expect($header.attributes('data-x')).toBe('1')
  })

  it('child BCardHeader has internal prop bg as prop headerColor.bg', () => {
    const wrapper = mount(BCard, {
      props: { header: 'foobar', headerColor: { bg: 'danger' } },
    })
    const $header = wrapper.getComponent(BCardHeader)
    expect($header.props('color')?.bg).toBe('danger')
  })

  it('child BCardHeader has internal prop border as prop headerColor.border', () => {
    const wrapper = mount(BCard, {
      props: { header: 'foobar', headerColor: { border: 'danger' } },
    })
    const $header = wrapper.getComponent(BCardHeader)
    expect($header.props('color')?.border).toBe('danger')
  })

  it('child BCardHeader has internal prop tag as prop headerTag', () => {
    const wrapper = mount(BCard, {
      props: { header: 'foobar', headerTag: 'span' },
    })
    const $header = wrapper.getComponent(BCardHeader)
    expect($header.props('tag')).toBe('span')
  })

  it('child BCardHeader has internal prop fg as prop headerColor.fg', () => {
    const wrapper = mount(BCard, {
      props: { header: 'foobar', headerColor: { fg: 'danger' } },
    })
    const $header = wrapper.getComponent(BCardHeader)
    expect($header.props('color')?.fg).toBe('danger')
  })

  it('child BCardHeader text is prop header', () => {
    const wrapper = mount(BCard, {
      props: { header: 'foobar' },
    })
    const $header = wrapper.getComponent(BCardHeader)
    expect($header.text()).toBe('foobar')
  })

  it('child BCardHeader text is slot header', () => {
    const wrapper = mount(BCard, {
      slots: { header: 'foobar' },
    })
    const $header = wrapper.getComponent(BCardHeader)
    expect($header.text()).toBe('foobar')
  })

  it('child BCardHeader text prefers slot header over prop header', () => {
    const wrapper = mount(BCard, {
      slots: { header: 'slots' },
      props: { header: 'props' },
    })
    const $header = wrapper.getComponent(BCardHeader)
    expect($header.text()).toBe('slots')
  })

  it('has child BCardBody by default', () => {
    const wrapper = mount(BCard)
    const $body = wrapper.findComponent(BCardBody)
    expect($body.exists()).toBe(true)
  })

  it('does not have child BCardBody when prop noBdoy', () => {
    const wrapper = mount(BCard, {
      props: { noBody: true },
    })
    const $body = wrapper.findComponent(BCardBody)
    expect($body.exists()).toBe(false)
  })

  it('child BCardBody text is prop bodyText', () => {
    const wrapper = mount(BCard, {
      props: { bodyText: 'foobar' },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.text()).toBe('foobar')
  })

  it('child BCardBody text is slot default', () => {
    const wrapper = mount(BCard, {
      slots: { default: 'foobar' },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.text()).toBe('foobar')
  })

  it('child BCardBody text prefers slot default over prop bodyText', () => {
    const wrapper = mount(BCard, {
      slots: { default: 'slots' },
      props: { bodyText: 'props' },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.text()).toBe('slots')
  })

  it('renders default slot when prop noBody', () => {
    const wrapper = mount(BCard, {
      props: { noBody: true },
      slots: { default: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
  })

  it('renders prop bodyText when prop noBody', () => {
    const wrapper = mount(BCard, {
      props: { noBody: true, bodyText: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
  })

  it('renders default slot over prop bodyText when prop noBody', () => {
    const wrapper = mount(BCard, {
      props: { noBody: true, bodyText: 'props' },
      slots: { default: 'slots' },
    })
    expect(wrapper.text()).toBe('slots')
  })

  it('child BCardBody merges bodyAttrs', () => {
    const wrapper = mount(BCard, {
      props: { bodyAttrs: { class: ['foobar'], 'data-x': '1' } },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.classes()).toEqual(expect.arrayContaining(['card-body', 'foobar']))
    expect($body.attributes('data-x')).toBe('1')
  })

  it('child BCardBody has internal prop bg as prop bodyColor.bg', () => {
    const wrapper = mount(BCard, {
      props: { bodyColor: { bg: 'danger' } },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('color')?.bg).toBe('danger')
  })

  it('child BCardBody has internal prop border as prop bodyColor.border', () => {
    const wrapper = mount(BCard, {
      props: { bodyColor: { border: 'danger' } },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('color')?.border).toBe('danger')
  })

  it('child BCardHeader has internal prop bodyTag as prop bodyTag', () => {
    const wrapper = mount(BCard, {
      props: { bodyTag: 'span' },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('tag')).toBe('span')
  })

  it('child BCardBody has internal prop fg as prop bodyColor.fg', () => {
    const wrapper = mount(BCard, {
      props: { bodyColor: { fg: 'danger' } },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('color')?.fg).toBe('danger')
  })

  it('child BCardHeader has internal prop subtitle as prop subtitle', () => {
    const wrapper = mount(BCard, {
      props: { subtitle: 'foobar' },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('subtitle')).toBe('foobar')
  })

  it('child BCardHeader has internal prop subtitleTag as prop subtitleTag', () => {
    const wrapper = mount(BCard, {
      props: { subtitleTag: 'span' },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('subtitleTag')).toBe('span')
  })

  it('child BCardBody has internal prop subtitleColor as prop subtitleColor', () => {
    const wrapper = mount(BCard, {
      props: { subtitleColor: { fg: 'danger' } },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('subtitleColor')).toStrictEqual({ fg: 'danger' })
  })

  it('child BCardHeader has internal prop title as prop title', () => {
    const wrapper = mount(BCard, {
      props: { title: 'foobar' },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('title')).toBe('foobar')
  })

  it('child BCardHeader has internal prop titleTag as prop titleTag', () => {
    const wrapper = mount(BCard, {
      props: { titleTag: 'span' },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('titleTag')).toBe('span')
  })

  it('does not have child BCardFooter by default', () => {
    const wrapper = mount(BCard)
    const $footer = wrapper.findComponent(BCardFooter)
    expect($footer.exists()).toBe(false)
  })

  it('has child BCardFooter when prop footer', () => {
    const wrapper = mount(BCard, {
      props: { footer: 'foobar' },
    })
    const $footer = wrapper.findComponent(BCardFooter)
    expect($footer.exists()).toBe(true)
  })

  it('has child BCardFooter when slot footer', () => {
    const wrapper = mount(BCard, {
      slots: { footer: 'foobar' },
    })
    const $footer = wrapper.findComponent(BCardFooter)
    expect($footer.exists()).toBe(true)
  })

  it('child BCardFooter merges footerAttrs', () => {
    const wrapper = mount(BCard, {
      props: { footer: 'foobar', footerAttrs: { class: ['foobar'], 'data-x': '1' } },
    })
    const $footer = wrapper.getComponent(BCardFooter)
    expect($footer.classes()).toEqual(expect.arrayContaining(['card-footer', 'foobar']))
    expect($footer.attributes('data-x')).toBe('1')
  })

  it('child BCardFooter has internal prop bg as prop footerColor.bg', () => {
    const wrapper = mount(BCard, {
      props: { footer: 'foobar', footerColor: { bg: 'danger' } },
    })
    const $footer = wrapper.getComponent(BCardFooter)
    expect($footer.props('color')?.bg).toBe('danger')
  })

  it('child BCardFooter has internal prop border as prop footerColor.border', () => {
    const wrapper = mount(BCard, {
      props: { footer: 'foobar', footerColor: { border: 'danger' } },
    })
    const $footer = wrapper.getComponent(BCardFooter)
    expect($footer.props('color')?.border).toBe('danger')
  })

  it('child BCardFooter has internal prop tag as prop footerTag', () => {
    const wrapper = mount(BCard, {
      props: { footer: 'foobar', footerTag: 'span' },
    })
    const $footer = wrapper.getComponent(BCardFooter)
    expect($footer.props('tag')).toBe('span')
  })

  it('child BCardFooter has internal prop fg as prop footerColor.fg', () => {
    const wrapper = mount(BCard, {
      props: { footer: 'foobar', footerColor: { fg: 'danger' } },
    })
    const $footer = wrapper.getComponent(BCardFooter)
    expect($footer.props('color')?.fg).toBe('danger')
  })

  it('child BCardFooter has renders text as slot footer', () => {
    const wrapper = mount(BCard, {
      slots: { footer: 'foobar' },
    })
    const $footer = wrapper.getComponent(BCardFooter)
    expect($footer.text()).toBe('foobar')
  })

  it('child BCardFooter has renders text as prop footer', () => {
    const wrapper = mount(BCard, {
      props: { footer: 'foobar' },
    })
    const $footer = wrapper.getComponent(BCardFooter)
    expect($footer.text()).toBe('foobar')
  })

  it('child BCardFooter prefers to render slot footer over prop footer', () => {
    const wrapper = mount(BCard, {
      slots: { footer: 'slots' },
      props: { footer: 'props' },
    })
    const $footer = wrapper.getComponent(BCardFooter)
    expect($footer.text()).toBe('slots')
  })

  it('renders in correct order', () => {
    const wrapper = mount(BCard, {
      props: { header: 'header', bodyText: 'bodyText', footer: 'footer' },
    })
    expect(wrapper.text()).toBe('headerbodyTextfooter')
  })

  it('renders img in correct order', () => {
    const wrapper = mount(BCard, {
      props: { header: 'header', headerTag: 'img', imgSrc: '/abc' },
    })
    const [$first, $second] = wrapper.findAll('img')
    expect($first.exists()).toBe(true)
    expect($second.exists()).toBe(true)
    expect($first.attributes('src')).toBe('/abc')
  })

  it('renders img in correct order when imgPlacement', () => {
    const wrapper = mount(BCard, {
      props: { header: 'header', headerTag: 'img', imgSrc: '/abc', imgPlacement: 'bottom' },
    })
    const [$first, $second] = wrapper.findAll('img')
    expect($first.exists()).toBe(true)
    expect($second.exists()).toBe(true)
    expect($second.attributes('src')).toBe('/abc')
  })

  it('child BCardImg has its alt attribute as imgAlt', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc', imgAlt: 'foobar' },
    })
    const $img = wrapper.find('img')
    expect($img.attributes('alt')).toBe('foobar')
  })

  it('child BCardImg has its prop width as imgWidth number', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc', imgWidth: 100 },
    })
    const $img = wrapper.getComponent(BCardImg)
    expect($img.props('width')).toBe(100)
  })

  it('child BCardImg has its prop placement as imgPlacement', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc', imgPlacement: 'top' },
    })
    const $img = wrapper.getComponent(BCardImg)
    expect($img.props('placement')).toBe('top')
  })

  it('child BCardImg has its prop lazy as imgAttrs', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc', imgAttrs: { lazy: true } },
    })
    const $img = wrapper.find('img')
    expect($img.attributes('loading')).toBe('lazy')
  })

  it('child BCardImg has its attributes as imgAttrs', () => {
    const wrapper = mount(BCard, {
      props: { imgSrc: '/abc', imgAttrs: { 'data-testid': 'foobar' } },
    })
    const $img = wrapper.find('img')
    expect($img.attributes('data-testid')).toBe('foobar')
  })

  it('child BCardHeader has internal prop theme as prop headerColor.theme', () => {
    const wrapper = mount(BCard, {
      props: { header: 'foobar', headerColor: { theme: 'danger' } },
    })
    const $header = wrapper.getComponent(BCardHeader)
    expect($header.props('color')?.theme).toBe('danger')
  })

  it('child BCardFooter has internal prop theme as prop footerColor.theme', () => {
    const wrapper = mount(BCard, {
      props: { footer: 'foobar', footerColor: { theme: 'danger' } },
    })
    const $footer = wrapper.getComponent(BCardFooter)
    expect($footer.props('color')?.theme).toBe('danger')
  })

  it('child BCardBody has overlay false by default', () => {
    const wrapper = mount(BCard)
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('overlay')).toBe(false)
  })

  it('child BCardBody has overlay true when imgPlacement is overlay', () => {
    const wrapper = mount(BCard, {
      props: { imgPlacement: 'overlay' },
    })
    const $body = wrapper.getComponent(BCardBody)
    expect($body.props('overlay')).toBe(true)
  })

  it('does not have class hover-lift by default', () => {
    const wrapper = mount(BCard)
    expect(wrapper.classes()).not.toContain('hover-lift')
  })

  it('has class hover-lift when hoverLift', () => {
    const wrapper = mount(BCard, { props: { hoverLift: true } })
    expect(wrapper.classes()).toEqual(['card', 'hover-lift'])
  })

  it('keeps user classes with hoverLift', () => {
    const wrapper = mount(BCard, { props: { hoverLift: true }, attrs: { class: 'h-100' } })
    expect(wrapper.classes()).toEqual(['card', 'hover-lift', 'h-100'])
  })

  it.each([
    ['subtle', 'card-subtle'],
    ['translucent', 'card-translucent'],
  ])('has class %s when prop %s', (prop, expected) => {
    const wrapper = mount(BCard, { props: { [prop]: true } })
    expect(wrapper.classes()).toContain(expected)
  })

  it('does not have the subtle or translucent class by default', () => {
    const wrapper = mount(BCard)
    expect(wrapper.classes()).toEqual(['card'])
  })

  it.each([
    ['top', ['IMG', 'DIV']],
    ['start', ['IMG', 'DIV']],
    ['bottom', ['DIV', 'IMG']],
    // Bootstrap v6: `.card-row > .card-body + .card-img-end`
    ['end', ['DIV', 'IMG']],
  ] as const)('imgPlacement %s orders image and body as %j', (imgPlacement, order) => {
    const wrapper = mount(BCard, { props: { imgSrc: '/abc', imgPlacement } })
    expect(Array.from(wrapper.element.children).map((el) => el.tagName)).toEqual(order)
  })

  it('imgPlacement end renders card-row with the image after the body', () => {
    const wrapper = mount(BCard, { props: { imgSrc: '/abc', imgPlacement: 'end' } })
    expect(wrapper.classes()).toContain('card-row')
    const last = wrapper.element.lastElementChild
    expect(last?.classList.contains('card-img-end')).toBe(true)
    expect(last?.previousElementSibling?.classList.contains('card-body')).toBe(true)
  })

  it.each([
    ['top', 'card-img-top'],
    ['bottom', 'card-img-bottom'],
    ['start', 'card-img-start'],
    ['end', 'card-img-end'],
    ['overlay', 'card-img'],
  ] as const)('img slot gets the class for placement %s under props', (imgPlacement, expected) => {
    const wrapper = mount(BCard, {
      props: { imgPlacement },
      slots: { img: ({ props }: { props: CardImgSlotProps }) => h('img', props) },
    })
    expect(wrapper.get('img').classes()).toEqual([expected])
  })
})
