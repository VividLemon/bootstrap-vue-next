<template>
  <!-- #region template -->
  <BNavbar data-bs-theme="dark" :color="{ bg: 'primary' }">
    <BNavbarNav>
      <BNavForm role="search" :form-attrs="{ class: 'hstack gap-2' }">
        <BFormInput placeholder="Search" aria-label="Search" />
        <BButton variant="outline" :color="{ theme: 'success' }" type="submit">Search</BButton>
      </BNavForm>
    </BNavbarNav>
  </BNavbar>
  <!-- #endregion template -->
</template>
