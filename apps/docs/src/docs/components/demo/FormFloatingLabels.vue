<template>
  <!-- #region template -->
  <BForm>
    <BFormFloatingLabel v-slot="{ props }" label="Email address" class="my-2">
      <BFormInput v-bind="props" type="email" placeholder="Email address" />
    </BFormFloatingLabel>
    <BFormFloatingLabel v-slot="{ props }" label="Password" class="my-2">
      <BFormInput v-bind="props" type="password" placeholder="Password" />
    </BFormFloatingLabel>
  </BForm>
  <!-- #endregion template -->
</template>
