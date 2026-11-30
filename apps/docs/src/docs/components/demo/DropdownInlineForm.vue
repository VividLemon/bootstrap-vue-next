<template>
  <!-- #region template -->
  <BDropdown
    text="Dropdown with inline form"
    auto-close="outside"
  >
    <BDropdownForm form-class="d-flex flex-row align-items-center flex-wrap">
      <BFormField
        label="Email:"
        label-for="email-inline"
      >
        <BFormInput
          id="email-inline"
          type="email"
          placeholder="Enter email"
          required
        />
      </BFormField>
      <BFormField
        label="Password:"
        label-for="password-inline"
      >
        <BFormInput
          id="password-inline"
          type="password"
          required
        />
      </BFormField>
    </BDropdownForm>
    <BDropdownDivider />
    <BDropdownItemButton>New around here? Sign up</BDropdownItemButton>
    <BDropdownItemButton>Forget Password</BDropdownItemButton>
  </BDropdown>
  <!-- #endregion template -->
</template>
