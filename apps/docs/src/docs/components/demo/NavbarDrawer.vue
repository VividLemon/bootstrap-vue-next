<template>
  <!-- #region template -->
  <BNavbar expand="md" :color="{ bg: '1' }">
    <BNavbarBrand href="#navbar-drawer">Navbar</BNavbarBrand>
    <BNavbarToggle />
    <BNavbarDrawer title="Menu">
      <BNavbarNav class="me-auto">
        <BNavItem href="#navbar-drawer" active aria-current="page">Home</BNavItem>
        <BNavItem href="#navbar-drawer">Features</BNavItem>
        <BNavItem href="#navbar-drawer">Pricing</BNavItem>
        <BNavItem href="#navbar-drawer" disabled>Disabled</BNavItem>
      </BNavbarNav>
      <BForm class="hstack gap-2" role="search" @submit.prevent>
        <BFormInput type="search" placeholder="Search" aria-label="Search" />
        <BButton type="submit" variant="outline" :color="{ theme: 'success' }">Search</BButton>
      </BForm>
    </BNavbarDrawer>
  </BNavbar>
  <!-- #endregion template -->
</template>
