<template>
  <!-- #region template -->
  <BNavbar expand="md" :color="{ bg: '1' }" class="mb-3">
    <BNavbarBrand href="#navbar-expand">Full width</BNavbarBrand>
    <BNavbarNav>
      <BNavItem href="#navbar-expand" active aria-current="page">Home</BNavItem>
      <BNavItem href="#navbar-expand">Features</BNavItem>
      <BNavItem href="#navbar-expand">Pricing</BNavItem>
    </BNavbarNav>
  </BNavbar>
  <div style="max-width: 400px">
    <BNavbar expand="md" :color="{ bg: '1' }">
      <BNavbarBrand href="#navbar-expand">400px wide</BNavbarBrand>
      <BNavbarNav>
        <BNavItem href="#navbar-expand" active aria-current="page">Home</BNavItem>
        <BNavItem href="#navbar-expand">Features</BNavItem>
        <BNavItem href="#navbar-expand">Pricing</BNavItem>
      </BNavbarNav>
    </BNavbar>
  </div>
  <!-- #endregion template -->
</template>
