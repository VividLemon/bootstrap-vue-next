/**
 * A user interaction that opens a floating element: clicking its activator, hovering it, or
 * focusing it
 */
export type Trigger = 'click' | 'hover' | 'focus'

/**
 * What opens a floating element: one `Trigger`, or several. An empty array opens it only
 * programmatically (`v-model`, `show()`)
 */
export type Triggers<T extends Trigger = Trigger> = T | readonly T[]

/**
 * Milliseconds before opening and before closing: one number for both, or each on its own
 */
export type TriggerDelay = number | Readonly<{show: number; hide: number}>

/**
 * `Triggers` resolved to one flag per interaction
 */
export type ResolvedTriggers = Readonly<Record<Trigger, boolean>>
