/**
 * A user interaction that opens a floating element: clicking its activator, hovering it, or
 * focusing it
 */
export type Trigger = 'click' | 'hover' | 'focus'

/**
 * What opens a floating element: one `Trigger`, or several. `null` (or an empty array) means no
 * trigger: it opens only programmatically (`v-model`, `show()`)
 */
export type Triggers<T extends Trigger = Trigger> = T | readonly T[] | null

/**
 * Milliseconds before opening and before closing: one number for both, or each on its own
 */
export type TriggerDelay = number | Readonly<{ show: number; hide: number }>

/**
 * `Triggers` resolved to one flag per interaction
 */
export type ResolvedTriggers = Readonly<Record<Trigger, boolean>>
