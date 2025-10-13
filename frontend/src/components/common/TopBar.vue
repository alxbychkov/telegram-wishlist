<script setup lang="ts">
defineProps<{
  title?: string;
}>();
</script>

<template>
  <div class="top-bar">
    <div class="app-logo">WishClaimr</div>
  </div>
</template>

<style scoped>
.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 99;
  padding-top: env(safe-area-inset-top, 0);
  background: linear-gradient(
    to bottom,
    var(--tg-theme-bg-color) 0%,
    var(--tg-theme-bg-color) 70%,
    transparent 100%
  );
  pointer-events: none;
}

.in-telegram .top-bar {
  padding-top: calc(env(safe-area-inset-top, 0) + 48px);
}

.app-logo {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: var(--tg-theme-button-color);
  padding: 16px;
  letter-spacing: 0.5px;
}
</style>
