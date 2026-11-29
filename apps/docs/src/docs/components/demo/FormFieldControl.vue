<template>
  <!-- #region template -->
  <div class="vstack gap-3">
    <!-- The field generates the control id and hands it over through `props` -->
    <BFormField
      v-slot="{props}"
      label="Enter your name"
    >
      <BFormInput v-bind="props" />
    </BFormField>

    <!-- Or name the control yourself: `label-for` sets the id `props` carries -->
    <BFormField
      v-slot="{props}"
      label="Your email"
      label-for="email-input"
    >
      <BFormInput
        v-bind="props"
        type="email"
      />
    </BFormField>
  </div>
  <!-- #endregion template -->
</template>
