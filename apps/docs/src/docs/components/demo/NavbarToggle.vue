<template>
  <BNavbar data-bs-theme="dark" :expand="false" :color="{ bg: 'black' }">
    <BNavbarBrand href="#navbar-toggle">NavBar</BNavbarBrand>
    <BNavbarToggle target="navbar-toggle-collapse">
      <template #default="{ expanded }">
        <ChevronBarUpIcon v-if="expanded" />
        <ChevronBarDownIcon v-else />
      </template>
    </BNavbarToggle>
    <BCollapse id="navbar-toggle-collapse" class="w-100">
      <BNavbarNav>
        <BNavItem href="#navbar-toggle">Link 1</BNavItem>
        <BNavItem href="#navbar-toggle">Link 2</BNavItem>
        <BNavItem href="#navbar-toggle" disabled>Disabled</BNavItem>
      </BNavbarNav>
    </BCollapse>
  </BNavbar>
</template>

<script setup lang="ts">
import ChevronBarUpIcon from '~icons/bi/chevron-bar-up'
import ChevronBarDownIcon from '~icons/bi/chevron-bar-down'
</script>
