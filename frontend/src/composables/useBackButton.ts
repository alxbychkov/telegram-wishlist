import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTelegram } from './useTelegram'

export function useBackButton(customHandler?: () => void) {
  const router = useRouter()
  const { tg, isInTelegram } = useTelegram()
  
  const handleBack = () => {
    if (customHandler) {
      customHandler()
    } else {
      router.back()
    }
  }
  
  onMounted(() => {
    if (isInTelegram.value && tg.value?.BackButton) {
      tg.value.BackButton.onClick(handleBack)
      tg.value.BackButton.show()
    }
  })
  
  onUnmounted(() => {
    if (isInTelegram.value && tg.value?.BackButton) {
      tg.value.BackButton.offClick(handleBack)
      tg.value.BackButton.hide()
    }
  })
  
  return {
    handleBack
  }
}