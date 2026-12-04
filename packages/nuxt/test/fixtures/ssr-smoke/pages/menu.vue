<template>
  <div id="menu-page">
    <BMenu
      id="ssr-menu"
      text="Menu"
    >
      <BMenuHeader>Header</BMenuHeader>
      <BMenuItem>Item 1</BMenuItem>
      <BMenuItem to="/">
        Item 2
      </BMenuItem>
      <BMenuDivider />
      <BMenuText>Text</BMenuText>
      <BSubmenu
        id="ssr-submenu"
        text="More"
      >
        <BMenuItem>Nested</BMenuItem>
      </BSubmenu>
    </BMenu>
    <BMenu
      id="ssr-menu-open"
      text="Open menu"
      :model-value="true"
    >
      <BMenuItem>Item</BMenuItem>
    </BMenu>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'MenuPage' })
</script>
