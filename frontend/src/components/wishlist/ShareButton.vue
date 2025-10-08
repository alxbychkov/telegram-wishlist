<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  slug: string
}>()

const copied = ref(false)

const shareUrl = `${window.location.origin}/wishlist/${props.slug}`

async function copyLink() {
  try {
    await navigator.clipboard.writeText(shareUrl)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
  }
}

function shareViaTelegram() {
  const text = `Мой вишлист 🎁`
  const url = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`
  window.open(url, '_blank')
}
</script>

<template>
  <div class="share-container">
    <button class="btn btn-primary btn-sm" @click="shareViaTelegram">
      Поделиться
    </button>
    <button class="btn btn-secondary btn-sm" @click="copyLink">
      {{ copied ? '✓ Скопировано' : 'Копировать ссылку' }}
    </button>
  </div>
</template>

<style scoped>
.share-container {
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}
</style>