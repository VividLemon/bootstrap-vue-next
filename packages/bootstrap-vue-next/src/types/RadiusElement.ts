/** Bootstrap v6 radius steps, rendered as `rounded-<n>` (`--bs-radius-0` to `--bs-radius-9`) */
type RadiusNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
export type RadiusElement = 'circle' | 'pill' | 'none' | RadiusNumber | `${RadiusNumber}`

/** Per-side corner radius, rendered as `rounded-<side>` / `rounded-<side>-<value>` classes */
export type RadiusSides = Partial<
  Record<'top' | 'bottom' | 'start' | 'end', boolean | RadiusElement>
>

export type RadiusElementExtendables = {
  /** Rounds every corner. The common case; use `roundedSides` for per-side control */
  rounded?: boolean | RadiusElement
  roundedSides?: RadiusSides
}
