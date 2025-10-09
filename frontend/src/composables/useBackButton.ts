import { onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTelegram } from './useTelegram'

export function useBackButton(customHandler?: () => void | Promise<void>) {
  const router = useRouter()
  const route = useRoute()
  const { tg, isInTelegram } = useTelegram()
  
  const handleBack = async () => {
    if (customHandler) {
      await customHandler()
    } else {
      // Если мы на главной - закрываем приложение
      if (route.name === 'home') {
        tg.value?.close()
      } else {
        router.back()
      }
    }
  }
  
  onMounted(() => {
    if (isInTelegram.value && tg.value?.BackButton) {
      try {
        tg.value.BackButton.onClick(handleBack)
        // Показываем кнопку назад только если не на главной
        if (route.name !== 'home') {
          tg.value.BackButton.show()
        }
      } catch (err) {
        console.warn('BackButton not available:', err)
      }
    }
  })
  
  onUnmounted(() => {
    if (isInTelegram.value && tg.value?.BackButton) {
      try {
        tg.value.BackButton.offClick(handleBack)
        tg.value.BackButton.hide()
      } catch (err) {
        console.warn('BackButton not available:', err)
      }
    }
  })
  
  return {
    handleBack
  }
}