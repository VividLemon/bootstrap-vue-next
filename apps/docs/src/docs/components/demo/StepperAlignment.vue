<template>
  <!-- #region template -->
  <div class="d-flex flex-column gap-4">
    <div class="text-center">
      <BStepper :model-value="1" horizontal>
        <BStepperItem>One</BStepperItem>
        <BStepperItem>Two</BStepperItem>
        <BStepperItem>Three</BStepperItem>
      </BStepper>
    </div>
    <BStepper :model-value="1" horizontal class="w-100">
      <BStepperItem>One</BStepperItem>
      <BStepperItem>Two</BStepperItem>
      <BStepperItem>Three</BStepperItem>
    </BStepper>
  </div>
  <!-- #endregion template -->
</template>
