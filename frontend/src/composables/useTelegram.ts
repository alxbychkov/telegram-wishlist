import { onMounted, ref } from 'vue'

export function useTelegram() {
  const isInTelegram = ref(false)
  const viewportHeight = ref(window.innerHeight)
  
  onMounted(() => {
    // @ts-ignore
    const tg = window.Telegram?.WebApp
    
    if (tg) {
      isInTelegram.value = !!tg.initData
      
      // Устанавливаем высоту viewport
      const updateViewportHeight = () => {
        viewportHeight.value = tg.viewportHeight || window.innerHeight
        document.documentElement.style.setProperty(
          '--tg-viewport-height',
          `${viewportHeight.value}px`
        )
      }
      
      updateViewportHeight()
      
      // Слушаем изменения viewport
      tg.onEvent('viewportChanged', updateViewportHeight)
      
      // Устанавливаем цвет header
      if (tg.headerColor) {
        tg.setHeaderColor(tg.themeParams.bg_color || '#ffffff')
      }
      
      // Включаем вертикальные свайпы
      tg.enableVerticalSwipes()
      
      return () => {
        tg.offEvent('viewportChanged', updateViewportHeight)
      }
    }
  })
  
  return {
    isInTelegram,
    viewportHeight
  }
}