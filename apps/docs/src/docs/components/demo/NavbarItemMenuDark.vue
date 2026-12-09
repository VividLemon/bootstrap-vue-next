<template>
  <!-- #region template -->
  <BNavbar data-bs-theme="dark" :color="{ bg: 'black' }">
    <BNavbarBrand href="#navbar-item-menu-dark">Navbar</BNavbarBrand>
    <BNavbarNav>
      <BNavItem href="#navbar-item-menu-dark" active aria-current="page">Home</BNavItem>
      <BNavItemMenu text="Lang">
        <BMenuItem>EN</BMenuItem>
        <BMenuItem>ES</BMenuItem>
        <BMenuItem>RU</BMenuItem>
        <BMenuItem>FA</BMenuItem>
      </BNavItemMenu>
    </BNavbarNav>
  </BNavbar>
  <!-- #endregion template -->
</template>
