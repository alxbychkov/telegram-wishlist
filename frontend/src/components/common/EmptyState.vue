<template>
  <div class="empty-state">
    <div class="empty-state-icon">
      <slot name="icon">📭</slot>
    </div>
    <h3 class="empty-state-title">
      <slot name="title">Пусто</slot>
    </h3>
    <p class="empty-state-description">
      <slot name="description"></slot>
    </p>
    <slot name="action"></slot>
  </div>
</template>

<script setup lang="ts">
</script>