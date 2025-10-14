<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import TopBar from '../common/TopBar.vue';
import BottomNav from '../common/BottomNav.vue';
import AnimatedBackground from '../common/AnimatedBackground.vue'

const route = useRoute();
const showBottomNav = computed(() => route.meta.showBottomNav);
</script>

<template>
  <div class="app-layout">
    <AnimatedBackground />
    <div :class="['app-content', { 'with-bottom-nav': showBottomNav }]">
      <TopBar />
      <slot />
    </div>
    <BottomNav v-if="showBottomNav" />
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-content {
  flex: 1;
  padding-bottom: 0;
}

.app-content.with-bottom-nav {
  padding-bottom: 85px; /* Высота нижней навигации + отступ */
}
</style>
