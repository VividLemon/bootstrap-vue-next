<template>
  <!-- #region template -->
  <BFormField>
    <template #label="{ props }">
      <label v-bind="props">Email <span class="fg-danger">*</span></label>
    </template>
    <template #default="{ props }">
      <BFormInput v-bind="props" type="email" required />
    </template>
  </BFormField>
  <!-- #endregion template -->
</template>
