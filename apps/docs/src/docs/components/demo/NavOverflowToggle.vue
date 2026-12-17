<template>
  <!-- #region template -->
  <!-- Text, icon after it -->
  <BNavOverflow more-text="Menu" icon-placement="end" style="max-width: 360px">
    <BNav pills>
      <BNavItem v-for="item in items" :key="item" href="#nav-overflow-toggle">{{ item }}</BNavItem>
    </BNav>
  </BNavOverflow>

  <!-- Icon only (named "More"), with a custom icon -->
  <BNavOverflow more-text="" class="mt-3" style="max-width: 360px">
    <BNav pills>
      <BNavItem v-for="item in items" :key="item" href="#nav-overflow-toggle">{{ item }}</BNavItem>
    </BNav>
    <template #more-icon>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        fill="currentColor"
        viewBox="0 0 16 16"
        aria-hidden="true"
      >
        <path
          d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"
        />
      </svg>
    </template>
  </BNavOverflow>

  <!-- The whole toggle content -->
  <BNavOverflow class="mt-3" style="max-width: 360px">
    <BNav pills>
      <BNavItem v-for="item in items" :key="item" href="#nav-overflow-toggle">{{ item }}</BNavItem>
    </BNav>
    <template #button-content="{ overflowCount }">+{{ overflowCount }} more</template>
  </BNavOverflow>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
const items = ['Home', 'Products', 'Services', 'About', 'Blog', 'Careers', 'Contact']
</script>
