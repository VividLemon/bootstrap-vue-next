<template>
  <!-- #region template -->
  <BStepper :model-value="1" style="--bs-stepper-align-items: start">
    <BStepperItem v-for="step in steps" :key="step.title">
      <div>
        <strong class="d-block">{{ step.title }}</strong>
        <span class="fg-2">{{ step.text }}</span>
      </div>
    </BStepperItem>
  </BStepper>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
const steps = [
  { title: 'Create account', text: 'Pick a username and a password.' },
  { title: 'Confirm email', text: 'Follow the link we sent to your inbox.' },
  { title: 'Update profile', text: 'Add a photo and a short bio so others can find you.' },
]
</script>
