<template>
  <!-- #region template -->
  <BNavOverflow style="max-width: 420px">
    <BNav pills>
      <BNavItem active href="#nav-overflow-menus">Home</BNavItem>
      <BNavItem href="#nav-overflow-menus">Dashboard</BNavItem>
      <BNavItemMenu text="Products">
        <BMenuItem href="#nav-overflow-menus">Laptops</BMenuItem>
        <BSubmenu text="Phones">
          <BMenuItem href="#nav-overflow-menus">Smartphones</BMenuItem>
          <BMenuItem href="#nav-overflow-menus">Feature phones</BMenuItem>
        </BSubmenu>
        <BMenuItem href="#nav-overflow-menus">Tablets</BMenuItem>
      </BNavItemMenu>
      <BNavItem href="#nav-overflow-menus">Services</BNavItem>
      <BNavItemMenu text="Company">
        <BMenuItem href="#nav-overflow-menus">About</BMenuItem>
        <BMenuItem href="#nav-overflow-menus">Careers</BMenuItem>
        <BMenuItem href="#nav-overflow-menus">Press</BMenuItem>
      </BNavItemMenu>
      <BNavItem href="#nav-overflow-menus">Reports</BNavItem>
      <BNavItem href="#nav-overflow-menus">Help</BNavItem>
    </BNav>
  </BNavOverflow>
  <!-- #endregion template -->
</template>
