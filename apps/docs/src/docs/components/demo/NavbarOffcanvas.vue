<template>
  <!-- #region template -->
  <BNavbar data-bs-theme="dark" :expand="false" :color="{ bg: 'primary' }">
    <BNavbarBrand href="#navbar-offcanvas">NavBar</BNavbarBrand>
    <BNavbarToggle target="nav-offcanvas" />
    <BOffcanvas id="nav-offcanvas" title="Offcanvas" placement="end" teleport-disabled>
      <BNavbarNav>
        <BNavItem href="#navbar-offcanvas">Link</BNavItem>
        <BNavItem href="#navbar-offcanvas" disabled>Disabled</BNavItem>
      </BNavbarNav>
      <!-- Right aligned nav items -->
      <BNavbarNav class="ms-auto mb-2">
        <BNavItemDropdown text="Lang" placement="bottom-end">
          <BMenuItem>EN</BMenuItem>
          <BMenuItem>ES</BMenuItem>
          <BMenuItem>RU</BMenuItem>
          <BMenuItem>FA</BMenuItem>
        </BNavItemDropdown>
        <BNavItemDropdown placement="bottom-end">
          <!-- Using the 'button-content' slot -->
          <template #button-content>
            <em>User</em>
          </template>
          <BMenuItem>Profile</BMenuItem>
          <BMenuItem>Sign Out</BMenuItem>
        </BNavItemDropdown>
      </BNavbarNav>
      <BNavForm class="d-flex">
        <BFormInput class="me-2" placeholder="Search" />
        <BButton type="submit" variant="outline" :color="{ theme: 'success' }">Search</BButton>
      </BNavForm>
    </BOffcanvas>
  </BNavbar>
  <!-- #endregion template -->
</template>
