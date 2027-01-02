interface GetClassesInput {
  props: Readonly<Record<string, unknown>>
  propPrefix: string
}

interface GetClassesOptions {
  /** Defaults to `propPrefix` */
  classPrefix?: string
  /** Only for class families where Bootstrap has a `-0` class, such as `offset-md-0` */
  allowZero?: boolean
}

export const getClasses = (
  {props, propPrefix}: GetClassesInput,
  {classPrefix = propPrefix, allowZero = false}: GetClassesOptions = {}
): string[] =>
  Object.entries(props).reduce((arr: string[], [prop, value]) => {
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
