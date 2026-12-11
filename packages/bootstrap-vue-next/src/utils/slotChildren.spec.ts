import { describe, expect, it } from 'vite-plus/test'
import { Comment, createCommentVNode, defineComponent, Fragment, h, Text } from 'vue'
import { getSlotChildren } from './slotChildren'

const Item = defineComponent({ render: () => null })
const item = (key: string) => h(Item, { key })
const keys = (children: unknown) => getSlotChildren(children).map((node) => node.key ?? node.type)

describe('getSlotChildren', () => {
  it('keeps elements and components in order', () => {
    expect(keys([item('a'), h('div', { key: 'b' }), item('c')])).toEqual(['a', 'b', 'c'])
  })

  it('flattens fragments (`v-for`)', () => {
    expect(keys([h(Fragment, [item('a'), item('b')]), item('c')])).toEqual(['a', 'b', 'c'])
  })

  it('flattens nested fragments (`<template v-for>`, a `v-for` inside a `v-for`)', () => {
    const nested = h(Fragment, [
      h(Fragment, [item('a'), h(Fragment, [item('b')])]),
      h(Fragment, [item('c')]),
    ])
    expect(keys([nested, item('d')])).toEqual(['a', 'b', 'c', 'd'])
  })

  it('drops comments (a false `v-if`), also inside fragments', () => {
    const children = [
      createCommentVNode('v-if', true),
      item('a'),
      h(Fragment, [createCommentVNode('v-if', true), item('b')]),
    ]
    const nodes = getSlotChildren(children)
    expect(nodes.map((node) => node.key)).toEqual(['a', 'b'])
    expect(nodes.some((node) => node.type === Comment)).toBe(false)
  })

  it('keeps text vnodes and turns strings and numbers into text vnodes', () => {
    const nodes = getSlotChildren(['one', 2, h(Fragment, ['three'])])
    expect(nodes.map((node) => node.type)).toEqual([Text, Text, Text])
    expect(nodes.map((node) => node.children)).toEqual(['one', '2', 'three'])
  })

  it('drops null, undefined and booleans', () => {
    expect(keys([null, undefined, true, false, item('a')])).toEqual(['a'])
  })

  it('accepts non-array children: a single vnode, a primitive, nothing', () => {
    expect(keys(item('a'))).toEqual(['a'])
    expect(getSlotChildren('text').map((node) => node.children)).toEqual(['text'])
    expect(getSlotChildren(undefined)).toEqual([])
    // a fragment whose children are not an array
    expect(getSlotChildren(h(Fragment, null, 'inner' as never)).map((n) => n.children)).toEqual([
      'inner',
    ])
  })

  it('does not look inside components', () => {
    const Wrapper = defineComponent({ render: () => h(Item) })
    expect(getSlotChildren([h(Wrapper)]).map((node) => node.type)).toEqual([Wrapper])
  })
})
