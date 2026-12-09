<template>
  <!-- #region template -->
  <BNavbar expand="md" :color="{ bg: '1' }" class="mb-3">
    <BNavbarBrand href="#expanding">Full width</BNavbarBrand>
    <BNavbarToggle />
    <BNavbarDrawer title="Full width">
      <BNavbarNav>
        <BNavItem href="#expanding" active aria-current="page">Home</BNavItem>
        <BNavItem href="#expanding">Features</BNavItem>
        <BNavItem href="#expanding">Pricing</BNavItem>
      </BNavbarNav>
    </BNavbarDrawer>
  </BNavbar>
  <div style="max-width: 400px">
    <BNavbar expand="md" :color="{ bg: '1' }">
      <BNavbarBrand href="#expanding">400px wide</BNavbarBrand>
      <BNavbarToggle />
      <BNavbarDrawer title="400px wide">
        <BNavbarNav>
          <BNavItem href="#expanding" active aria-current="page">Home</BNavItem>
          <BNavItem href="#expanding">Features</BNavItem>
          <BNavItem href="#expanding">Pricing</BNavItem>
        </BNavbarNav>
      </BNavbarDrawer>
    </BNavbar>
  </div>
  <!-- #endregion template -->
</template>
