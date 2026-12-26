import type { BCardImgProps } from '../types'

/** The class of a card image for its placement */
export const cardImgClass = (placement: BCardImgProps['placement']): string =>
  placement === 'overlay' ? 'card-img' : `card-img-${placement}`
