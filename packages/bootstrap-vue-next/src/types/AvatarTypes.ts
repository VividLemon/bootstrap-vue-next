/**
 * Bootstrap v6 avatar sizes (`.avatar-{size}`, `.avatar-stack-{size}`). Without one, the avatar
 * has the default size (`--bs-avatar-size`, 2.5rem)
 */
export type AvatarSize = 'xs' | 'sm' | 'lg' | 'xl'

/**
 * Bootstrap v6 avatar style variants (`.avatar-subtle`)
 */
export type AvatarVariant = 'subtle'

/**
 * Bootstrap v6 avatar status indicators (`.avatar-status.status-{status}`)
 */
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away'

/**
 * Props for the image in `BAvatar`'s `img` slot: the `.avatar-img` class. Bind them with
 * `v-bind="props"` on the `<img>`
 */
export interface AvatarImgProps {
  class: string
}
