<template>
  <!-- #region template -->
  <BNavbar data-bs-theme="dark" :expand="false" :color="{ bg: 'primary' }">
    <BNavbarBrand href="#navbar-overview">NavBar</BNavbarBrand>
    <BNavbarToggle target="nav-collapse" />
    <BCollapse id="nav-collapse" class="w-100">
      <BNavbarNav>
        <BNavItem href="#navbar-overview" active aria-current="page">Home</BNavItem>
        <BNavItem href="#navbar-overview">Link</BNavItem>
        <BNavItem href="#navbar-overview" disabled>Disabled</BNavItem>
        <BNavItemDropdown text="Lang">
          <BMenuItem>EN</BMenuItem>
          <BMenuItem>ES</BMenuItem>
          <BMenuItem>RU</BMenuItem>
          <BMenuItem>FA</BMenuItem>
        </BNavItemDropdown>
      </BNavbarNav>
      <BForm class="hstack gap-2 mb-2" role="search">
        <BFormInput placeholder="Search" aria-label="Search" />
        <BButton type="submit" variant="outline" :color="{ theme: 'success' }">Search</BButton>
      </BForm>
    </BCollapse>
  </BNavbar>
  <!-- #endregion template -->
</template>
