<template>
  <!-- #region template -->
  <div class="d-flex align-items-center gap-2">
    <BAvatar size="xl">
      <template #img="{props}">
        <img
          v-bind="props"
          src="https://picsum.photos/160/160/?image=64"
          srcset="https://picsum.photos/320/320/?image=64 2x"
          loading="lazy"
          alt="Person"
        />
      </template>
    </BAvatar>
    <BAvatar size="xl">
      <template #img="{props}">
        <img
          v-bind="props"
          src="https://invalid.example/missing.png"
          alt="Fallback"
        />
      </template>
      FB
    </BAvatar>
  </div>
  <!-- #endregion template -->
</template>
