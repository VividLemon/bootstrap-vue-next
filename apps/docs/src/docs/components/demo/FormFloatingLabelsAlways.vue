<template>
  <!-- #region template -->
  <BFormFloatingLabel v-slot="{ props }" always-float label="Full name">
    <BFormInput v-bind="props" placeholder="Jane Doe" />
  </BFormFloatingLabel>
  <!-- #endregion template -->
</template>
