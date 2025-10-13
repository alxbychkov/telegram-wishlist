<script setup lang="ts">
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Найти вишлист</h1>
    </div>

    <div class="page-content">
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <h3 class="empty-state-title">Поиск вишлистов</h3>
        <p class="empty-state-description">
          Здесь можно будет искать публичные вишлисты друзей или по интересам
        </p>
        <p class="coming-soon">🚧 В разработке</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.coming-soon {
  margin-top: var(--spacing-lg);
  padding: var(--spacing-md);
  background-color: var(--tg-theme-secondary-bg-color);
  border-radius: var(--border-radius);
  font-weight: 500;
  color: var(--tg-theme-hint-color);
}
</style>