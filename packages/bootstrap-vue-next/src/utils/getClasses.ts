interface GetClassesInput {
  props: Readonly<Record<PropertyKey, unknown>>
  elements: readonly string[]
  propPrefix: string
}

interface GetClassesOptions {
  /** Defaults to `propPrefix` */
  classPrefix?: string
  /** Only for class families where Bootstrap has a `-0` class, such as `offset-md-0` */
  allowZero?: boolean
}

export const getClasses = (
  {props, elements, propPrefix}: GetClassesInput,
  {classPrefix = propPrefix, allowZero = false}: GetClassesOptions = {}
): string[] =>
  elements.reduce((arr: string[], prop) => {
    const value = props[prop]
    const isAllowedZero = allowZero && value === 0
    if (!value && !isAllowedZero) return arr

    arr.push(
      [classPrefix, prop.replace(propPrefix, ''), isAllowedZero ? '0' : value]
        .filter((e) => e && typeof e !== 'boolean')
        .join('-')
        .toLowerCase()
    )

    return arr
  }, [] as string[])
