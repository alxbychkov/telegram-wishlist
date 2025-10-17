<script setup lang="ts">
defineProps<{
  size?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <span :class="['premium-badge', `badge-${size || 'md'}`]">
    ⭐ Premium
  </span>
</template>

<style scoped>
.premium-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: white;
  border-radius: 8px;
  font-weight: 600;
  font-size: 11px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  box-shadow: 0 2px 8px rgba(251, 191, 36, 0.3);
}

.badge-sm {
  padding: 2px 6px;
  font-size: 10px;
}

.badge-lg {
  padding: 6px 12px;
  font-size: 12px;
}
</style>