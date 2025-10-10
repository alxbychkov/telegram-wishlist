import { onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { telegram } from '../utils/telegram'

export function useBackButton(customHandler?: () => void | Promise<void>) {
  const router = useRouter()
  const route = useRoute()
  
  const handleBack = async () => {
    if (customHandler) {
      await customHandler()
    } else {
      if (route.name !== 'home') {
        router.back()
      }
    }
  }
  
  onMounted(() => {
    if (telegram.isInTelegram) {
      telegram.onBackButtonClick(handleBack)
      if (route.name !== 'home') {
        telegram.showBackButton()
      } else {
        telegram.hideBackButton()
      }
    }
  })
  
  onUnmounted(() => {
    if (telegram.isInTelegram) {
      telegram.offBackButtonClick(handleBack)
      telegram.hideBackButton()
    }
  })
  
  return {
    handleBack
  }
}