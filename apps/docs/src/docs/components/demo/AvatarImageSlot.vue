<template>
  <!-- #region template -->
  <BAvatar size="xl">
    <template #img="{ props }">
      <img
        v-bind="props"
        src="https://picsum.photos/160/160/?image=64"
        srcset="https://picsum.photos/320/320/?image=64 2x"
        loading="lazy"
        alt="Person"
      />
    </template>
  </BAvatar>
  <!-- #endregion template -->
</template>
