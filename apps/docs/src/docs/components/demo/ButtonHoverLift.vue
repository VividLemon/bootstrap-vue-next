<template>
  <div class="d-flex gap-2">
    <!-- #region template -->
    <BButton hover-lift>Button</BButton>
    <BButton hover-lift :color="{ theme: 'primary' }">Button</BButton>
    <BButton hover-lift variant="outline" :color="{ theme: 'primary' }">Button</BButton>
    <BButton hover-lift href="#" :color="{ theme: 'success' }">Link</BButton>
    <BButton
      hover-lift
      :color="{ theme: 'info' }"
      style="--bs-hover-lift-transform: translateY(-0.5rem)"
    >
      Higher
    </BButton>
    <BButton hover-lift disabled>Disabled</BButton>
    <!-- #endregion template -->
  </div>
</template>
