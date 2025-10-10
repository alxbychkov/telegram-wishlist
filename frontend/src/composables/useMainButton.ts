import { ref, watch, onUnmounted } from 'vue'
import { telegram } from '../utils/telegram'

export function useMainButton(options: {
  text: string
  onClick: () => void | Promise<void>
  enabled?: boolean
  visible?: boolean
}) {
  const isLoading = ref(false)
  
  const handleClick = async () => {
    if (isLoading.value) return
    
    isLoading.value = true
    if (telegram.isInTelegram) {
      telegram.showMainButtonProgress()
      telegram.disableMainButton()
    }
    
    try {
      await options.onClick()
    } finally {
      isLoading.value = false
      if (telegram.isInTelegram) {
        telegram.hideMainButtonProgress()
        if (options.enabled !== false) {
          telegram.enableMainButton()
        }
      }
    }
  }
  
  if (telegram.isInTelegram) {
    telegram.setMainButtonText(options.text)
    telegram.onMainButtonClick(handleClick)
    
    if (options.visible !== false) {
      telegram.showMainButton()
    }
    
    if (options.enabled === false) {
      telegram.disableMainButton()
    } else {
      telegram.enableMainButton()
    }
  }
  
  watch(() => options.text, (newText) => {
    if (telegram.isInTelegram) {
      telegram.setMainButtonText(newText)
    }
  })
  
  watch(() => options.enabled, (enabled) => {
    if (telegram.isInTelegram) {
      if (enabled === false) {
        telegram.disableMainButton()
      } else {
        telegram.enableMainButton()
      }
    }
  })
  
  watch(() => options.visible, (visible) => {
    if (telegram.isInTelegram) {
      if (visible === false) {
        telegram.hideMainButton()
      } else {
        telegram.showMainButton()
      }
    }
  })
  
  onUnmounted(() => {
    if (telegram.isInTelegram) {
      telegram.offMainButtonClick(handleClick)
      telegram.hideMainButton()
    }
  })
  
  return {
    isLoading
  }
}