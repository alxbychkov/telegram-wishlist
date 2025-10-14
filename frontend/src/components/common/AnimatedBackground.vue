<script setup lang="ts">
import { onMounted, ref } from 'vue'

const canvas = ref<HTMLCanvasElement | null>(null)

interface Star {
  x: number
  y: number
  radius: number
  vx: number
  vy: number
  opacity: number
  fadeDirection: number
}

onMounted(() => {
  if (!canvas.value) return

  const ctx = canvas.value.getContext('2d')
  if (!ctx) return

  const stars: Star[] = []
  const numberOfStars = 100

  function resizeCanvas() {
    if (!canvas.value) return
    canvas.value.width = window.innerWidth
    canvas.value.height = window.innerHeight
  }

  function createStar(): Star {
    return {
      x: Math.random() * (canvas.value?.width || 0),
      y: Math.random() * (canvas.value?.height || 0),
      radius: Math.random() * 1.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.5 + 0.2,
      fadeDirection: Math.random() > 0.5 ? 1 : -1
    }
  }

  function initStars() {
    stars.length = 0
    for (let i = 0; i < numberOfStars; i++) {
      stars.push(createStar())
    }
  }

  function drawStar(star: Star) {
    if (!ctx) return
    
    ctx.beginPath()
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
    
    // Создаем градиент для свечения
    const gradient = ctx.createRadialGradient(
      star.x, star.y, 0,
      star.x, star.y, star.radius * 3
    )
    gradient.addColorStop(0, `rgba(255, 255, 255, ${star.opacity})`)
    gradient.addColorStop(0.5, `rgba(255, 255, 255, ${star.opacity * 0.5})`)
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    
    ctx.fillStyle = gradient
    ctx.fill()
  }

  function updateStar(star: Star) {
    if (!canvas.value) return
    
    // Движение
    star.x += star.vx
    star.y += star.vy
    
    // Мерцание
    star.opacity += star.fadeDirection * 0.003
    
    if (star.opacity <= 0.1 || star.opacity >= 0.7) {
      star.fadeDirection *= -1
    }
    
    // Возвращаем звезду если она вышла за границы
    if (star.x < 0) star.x = canvas.value.width
    if (star.x > canvas.value.width) star.x = 0
    if (star.y < 0) star.y = canvas.value.height
    if (star.y > canvas.value.height) star.y = 0
  }

  function animate() {
    if (!ctx || !canvas.value) return
    
    // Очищаем canvas
    ctx.clearRect(0, 0, canvas.value.width, canvas.value.height)
    
    // Обновляем и рисуем звезды
    stars.forEach(star => {
      updateStar(star)
      drawStar(star)
    })
    
    requestAnimationFrame(animate)
  }

  // Инициализация
  resizeCanvas()
  initStars()
  animate()

  // Обработка ресайза
  window.addEventListener('resize', () => {
    resizeCanvas()
    initStars()
  })
})
</script>

<template>
  <canvas ref="canvas" class="animated-background"></canvas>
</template>

<style scoped>
.animated-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
}
</style>