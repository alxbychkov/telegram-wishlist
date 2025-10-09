import { ref, watch, onUnmounted } from 'vue'
import { useTelegram } from './useTelegram'

export function useMainButton(options: {
  text: string
  onClick: () => void | Promise<void>
  enabled?: boolean
  visible?: boolean
}) {
  const { tg, isInTelegram } = useTelegram()
  const isLoading = ref(false)
  
  const mainButton = tg.value?.MainButton
  
  const handleClick = async () => {
    if (isLoading.value) return
    
    isLoading.value = true
    if (mainButton && isInTelegram.value) {
      try {
        mainButton.showProgress()
        mainButton.disable()
      } catch (err) {
        console.warn('MainButton progress not available:', err)
      }
    }
    
    try {
      await options.onClick()
    } finally {
      isLoading.value = false
      if (mainButton && isInTelegram.value) {
        try {
          mainButton.hideProgress()
          if (options.enabled !== false) {
            mainButton.enable()
          }
        } catch (err) {
          console.warn('MainButton not available:', err)
        }
      }
    }
  }
  
  if (mainButton && isInTelegram.value) {
    try {
      mainButton.setText(options.text)
      mainButton.onClick(handleClick)
      
      if (options.visible !== false) {
        mainButton.show()
      }
      
      if (options.enabled === false) {
        mainButton.disable()
      } else {
        mainButton.enable()
      }
    } catch (err) {
      console.warn('MainButton setup failed:', err)
    }
  }
  
  // Watch для изменений
  watch(() => options.text, (newText) => {
    if (mainButton && isInTelegram.value) {
      try {
        mainButton.setText(newText)
      } catch (err) {
        console.warn('MainButton setText failed:', err)
      }
    }
  })
  
  watch(() => options.enabled, (enabled) => {
    if (mainButton && isInTelegram.value) {
      try {
        if (enabled === false) {
          mainButton.disable()
        } else {
          mainButton.enable()
        }
      } catch (err) {
        console.warn('MainButton enable/disable failed:', err)
      }
    }
  })
  
  watch(() => options.visible, (visible) => {
    if (mainButton && isInTelegram.value) {
      try {
        if (visible === false) {
          mainButton.hide()
        } else {
          mainButton.show()
        }
      } catch (err) {
        console.warn('MainButton show/hide failed:', err)
      }
    }
  })
  
  onUnmounted(() => {
    if (mainButton && isInTelegram.value) {
      try {
        mainButton.offClick(handleClick)
        mainButton.hide()
      } catch (err) {
        console.warn('MainButton cleanup failed:', err)
      }
    }
  })
  
  return {
    isLoading
  }
}