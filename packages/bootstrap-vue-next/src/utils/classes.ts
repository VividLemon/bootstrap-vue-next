import type { SelectionKey } from '../types/Tab'

/**
 * Items that are omitted from the BvEventInit constructor arg
 */
export type BvEventConstructorOmittables = 'eventType' | 'defaultPrevented'

export class BvEvent {
  readonly cancelable: boolean = true
  readonly componentId: string | null = null
  private _defaultPrevented = false
  readonly eventType: string = ''
  readonly nativeEvent: string | null = null
  private _preventDefault: () => void
  readonly relatedTarget: EventTarget | null = null
  readonly target: EventTarget | null = null
  // Readable by everyone,
  // But only overwritten by inherrited constructors
  public get defaultPrevented() {
    return this._defaultPrevented
  }
  protected set defaultPrevented(prop) {
    this._defaultPrevented = prop
  }
  // I think this is right
  // We want to be able to have it callable to everyone,
  // But only overwritten by inherrited constructors
  public get preventDefault() {
    return this._preventDefault
  }
  // This may not be correct, because it doesn't get correct type inferences in children
  // Ex overwrite this.preventDefault = () => true is valid. Could be a TS issue
  protected set preventDefault(setter: () => void) {
    this._preventDefault = setter
  }

  constructor(
    eventType: string,
    eventInit: Partial<Omit<BvEvent, BvEventConstructorOmittables>> = {},
  ) {
    if (!eventType) {
      throw new TypeError(
        `Failed to construct '${this.constructor.name}'. 1 argument required, ${arguments.length} given.`,
      )
    }

    // Merge defaults first, the eventInit, and the type last
    // so, it can't be overwritten
    Object.assign(this, BvEvent.Defaults, eventInit, { eventType })

    this._preventDefault = function _preventDefault() {
      if (this.cancelable) {
        this.defaultPrevented = true
      }
    }
  }

  static get Defaults() {
    return {
      cancelable: true,
      componentId: null,
      eventType: '',
      nativeEvent: null,
      relatedTarget: null,
      target: null,
    }
  }
}

export class BvTriggerableEvent<Trigger extends string = string> extends BvEvent {
  /** What asked for the hide. `null` on events of a show, and when `hide()` got no trigger */
  readonly trigger: Trigger | null = null
  /**
   * On show and hide request events (`show`, `hide`, `ok`, `cancel`, `close`, and the `-prevented`
   * events): aborted once the component commits to its next show or hide, or unmounts. Pass it to
   * async work started from a listener that prevents the event (for example validating in `ok`), so
   * that work stops if the component is closed or reopened another way in the meantime.
   * If the listener does not prevent the event, the component commits right after it, and the signal
   * is already aborted. `null` on other events
   */
  readonly signal: AbortSignal | null = null

  constructor(
    eventType: string,
    eventInit: Partial<Omit<BvTriggerableEvent<Trigger>, BvEventConstructorOmittables>> = {},
  ) {
    super(eventType, eventInit)

    // Merge defaults first, the eventInit, and the type last
    // so, it can't be overwritten
    Object.assign(this, BvEvent.Defaults, eventInit, { eventType })
  }

  static get Defaults() {
    return {
      ...super.Defaults,
      trigger: null,
      signal: null,
    }
  }
}

export class BvCarouselEvent extends BvEvent {
  /** The key of the slide the carousel goes to: its `value`, else its index */
  readonly newValue: SelectionKey
  /** The key of the slide the carousel leaves, `null` when no slide was active */
  readonly prevValue: SelectionKey | null
  readonly direction: 'left' | 'right'

  constructor(
    eventType: string,
    eventInit: Partial<Omit<BvEvent, BvEventConstructorOmittables>> & {
      newValue: SelectionKey
      prevValue: SelectionKey | null
      direction: 'left' | 'right'
    },
  ) {
    super(eventType, eventInit)
    Object.assign(this, BvEvent.Defaults, eventInit, { eventType })
    const { newValue, prevValue, direction } = eventInit
    this.newValue = newValue
    this.prevValue = prevValue
    this.direction = direction
  }

  static get Defaults() {
    return {
      ...super.Defaults,
    }
  }
}
