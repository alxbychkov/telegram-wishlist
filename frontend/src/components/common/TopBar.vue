<script setup lang="ts">
defineProps<{
  title?: string;
}>();
</script>

<template>
  <div class="top-bar">
    <div class="app-logo">
      <img src="/images/WC_LOGO.webp" alt="WishClaimr" />
    </div>
  </div>
</template>

<style scoped>
.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 99;
  padding-top: var(--tg-safe-area-inset-top, 0);
  background-color: rgba(0, 0, 0, 0.6);
  pointer-events: none;
  background: radial-gradient(circle at 20% 20%, #1b2735 0%, #090a0f 60%),
    linear-gradient(135deg, #0f2027 0%, #203a43 40%, #2c5364 100%);
  background-blend-mode: overlay;
  max-width: 500px;
  margin: 0 auto;
}

.in-telegram .top-bar {
  padding-top: 24px;
}

.app-logo {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: var(--tg-theme-button-text-color);
  padding: 16px;
  letter-spacing: 0.5px;
}

.app-logo img {
  width: 150px;
}
</style>
