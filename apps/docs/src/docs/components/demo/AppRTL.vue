<template>
  <!-- index.html: <html dir="rtl" lang="ar"> -->
  <BApp :defaults="defaults">
    <!-- Your application content -->
    <RouterView />
  </BApp>
</template>

<script setup lang="ts">
import { BApp } from 'bootstrap-vue-next/components/BApp'

const defaults = {
  BFormRating: { locale: 'ar' },
  BFormSpinbutton: { locale: 'ar' },
}
</script>
