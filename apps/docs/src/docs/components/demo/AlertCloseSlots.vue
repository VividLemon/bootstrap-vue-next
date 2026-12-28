<template>
  <!-- #region template -->
  <BAlert :model-value="true" dismissible>
    The built-in button, with your text
    <template #close>Dismiss</template>
  </BAlert>

  <BAlert :model-value="true" dismissible>
    Your own button
    <template #close-wrapper="{ props }">
      <BButton v-bind="props" variant="outline" size="sm" pill>Dismiss</BButton>
    </template>
  </BAlert>
  <!-- #endregion template -->
</template>
