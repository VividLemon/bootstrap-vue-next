import { Comment, createTextVNode, Fragment, isVNode, type VNode } from 'vue'

const collect = (value: unknown, out: VNode[]): void => {
  if (Array.isArray(value)) {
    for (const child of value) collect(child, out)
    return
  }
  if (value === null || value === undefined || typeof value === 'boolean') return
  if (typeof value === 'string' || typeof value === 'number') {
    out.push(createTextVNode(String(value)))
    return
  }
  if (!isVNode(value) || value.type === Comment) return
  if (value.type === Fragment) {
    // `v-for`, `<template v-for>` and multi-root templates: fragments nest
    collect(value.children, out)
    return
  }
  out.push(value)
}

/**
 * The vnodes a slot rendered, in order: fragments (nested ones too) are flattened, comments (a false
 * `v-if`) and `null` / `undefined` / booleans are dropped, strings and numbers become text vnodes.
 * Accepts what a slot function returns: an array, a single vnode or a primitive.
 *
 * It does not look inside components: a component that renders the item is one component vnode.
 * Call the slot during render (a slot called in `setup` or a watcher warns in development and is
 * not tracked).
 */
export const getSlotChildren = (children: unknown): VNode[] => {
  const out: VNode[] = []
  collect(children, out)
  return out
}
