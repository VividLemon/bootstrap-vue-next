<template>
  <!-- #region template -->
  <BNavbar data-bs-theme="dark" :toggleable="true" :color="{ theme: 'primary' }">
    <BNavbarBrand href="#navbar-offcanvas">NavBar</BNavbarBrand>
    <BNavbarToggle target="nav-offcanvas" />
    <BDrawer id="nav-offcanvas" title="Drawer" placement="end">
      <BNavbarNav>
        <BNavItem href="#navbar-offcanvas">Link</BNavItem>
        <BNavItem href="#navbar-offcanvas" disabled>Disabled</BNavItem>
      </BNavbarNav>
      <!-- Right aligned nav items -->
      <BNavbarNav class="ms-auto mb-2 mb-lg-0">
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
    </BDrawer>
  </BNavbar>
  <!-- #endregion template -->
</template>
