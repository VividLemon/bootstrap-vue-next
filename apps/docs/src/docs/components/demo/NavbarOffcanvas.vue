<template>
  <!-- #region template -->
  <BNavbar data-bs-theme="dark" expand="lg" :color="{ bg: 'primary' }">
    <BNavbarBrand href="#with-bdrawer">Navbar</BNavbarBrand>
    <BNavbarToggle target="navbar-bdrawer" />
    <BDrawer id="navbar-bdrawer" title="Menu" placement="start">
      <BNavbarNav class="me-auto">
        <BNavItem href="#with-bdrawer" active aria-current="page">Home</BNavItem>
        <BNavItem href="#with-bdrawer">Link</BNavItem>
        <BNavItem href="#with-bdrawer" disabled>Disabled</BNavItem>
      </BNavbarNav>
      <span class="navbar-text">Signed in as Ada</span>
    </BDrawer>
  </BNavbar>
  <!-- #endregion template -->
</template>
