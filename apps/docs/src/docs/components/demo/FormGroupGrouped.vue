<template>
  <!-- #region template -->
  <BFormGroup
    label="Shipping address"
    description="We only ship within the country."
  >
    <BFormField
      v-slot="{props}"
      label="Street"
    >
      <BFormInput v-bind="props" />
    </BFormField>
    <BFormField
      v-slot="{props}"
      label="City"
    >
      <BFormInput v-bind="props" />
    </BFormField>
  </BFormGroup>
  <!-- #endregion template -->
</template>
