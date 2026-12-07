/** The four Bootstrap v6 password strength levels */
export type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong'

/**
 * Points each criterion adds to the score (Bootstrap v6 `strength.ts` weights; each defaults to `1`)
 */
export interface PasswordStrengthWeights {
  /** Length is at least `minLength` */
  minLength: number
  /** Length is at least `minLength + 4` */
  extraLength: number
  /** Contains a lowercase letter */
  lowercase: number
  /** Contains an uppercase letter */
  uppercase: number
  /** Contains a digit */
  numbers: number
  /** Contains a punctuation character, a symbol or a space (Unicode `P` / `S`, or ` `) */
  special: number
  /** Contains at least two of those characters */
  multipleSpecial: number
  /** Length is at least 16 */
  longPassword: number
}

/**
 * The highest score for each level, in order; a score above `good` is `strong`
 * (the array Bootstrap v6 `strength.ts` documents). Default `[2, 4, 6]`
 */
export type PasswordStrengthThresholds = readonly [weak: number, fair: number, good: number]

export interface PasswordStrengthOptions {
  /** Minimum length that earns the `minLength` point. Default `8` */
  minLength?: number
  /** Points per criterion, merged with the defaults key by key */
  weights?: Partial<PasswordStrengthWeights>
  /** Highest score per level, `[weak, fair, good]`. Default `[2, 4, 6]` */
  thresholds?: PasswordStrengthThresholds
  /** Replaces the built-in scoring. Not called for an empty password, which always scores `0` */
  scorer?: (password: string) => number
}

/** Payload of `BFormStrength`'s `change` event */
export interface PasswordStrengthChange {
  strength: PasswordStrength | null
  score: number
}
