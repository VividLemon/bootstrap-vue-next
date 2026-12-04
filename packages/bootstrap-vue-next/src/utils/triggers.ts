import type { ResolvedTriggers, TriggerDelay, Triggers } from '../types/Triggers'

/**
 * Resolves a `Triggers` value (one trigger or a list) to one flag per interaction. Order and
 * duplicates don't matter, and `null` or an empty list turns every trigger off
 *
 * @internal
 */
export const resolveTriggers = (value: Readonly<Triggers> | undefined): ResolvedTriggers => {
  const list: readonly string[] =
    value === undefined || value === null ? [] : typeof value === 'string' ? [value] : value
  return {
    click: list.includes('click'),
    hover: list.includes('hover'),
    focus: list.includes('focus'),
  }
}

/**
 * The `show` or `hide` part of a `TriggerDelay`
 *
 * @internal
 */
export const resolveTriggerDelay = (
  delay: TriggerDelay | undefined,
  direction: 'show' | 'hide',
): number => (typeof delay === 'number' ? delay : (delay?.[direction] ?? 0))
