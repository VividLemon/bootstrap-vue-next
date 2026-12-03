<template>
  <!-- #region template -->
  <BMenu text="Sign in" auto-close="outside">
    <BForm class="px-3 py-2 d-flex flex-column gap-2">
      <BFormField v-slot="{ props }" label="Email address">
        <BFormInput v-bind="props" type="email" placeholder="email@example.com" />
      </BFormField>
      <BFormField v-slot="{ props }" label="Password">
        <BFormInput v-bind="props" type="password" />
      </BFormField>
      <BButton type="submit" :color="{ theme: 'primary' }">Sign in</BButton>
    </BForm>
    <BMenuDivider />
    <BMenuItem>New around here? Sign up</BMenuItem>
  </BMenu>
  <!-- #endregion template -->
</template>
