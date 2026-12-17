<template>
  <!-- #region template -->
  <BNavbar expand :color="{ bg: '1' }" style="max-width: 440px">
    <BNavbarBrand href="#nav-overflow-navbar">Brand</BNavbarBrand>
    <BNavOverflow>
      <BNavbarNav>
        <BNavItem active href="#nav-overflow-navbar">Home</BNavItem>
        <BNavItem href="#nav-overflow-navbar">Features</BNavItem>
        <BNavItem href="#nav-overflow-navbar">Pricing</BNavItem>
        <BNavItem href="#nav-overflow-navbar">About</BNavItem>
        <BNavItem href="#nav-overflow-navbar">Contact</BNavItem>
      </BNavbarNav>
    </BNavOverflow>
  </BNavbar>
  <!-- #endregion template -->
</template>
