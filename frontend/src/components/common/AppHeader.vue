<template>
  <header class="header">
    <div class="header-content">
      <h1 class="header-title">{{ title }}</h1>
      <slot name="actions"></slot>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>