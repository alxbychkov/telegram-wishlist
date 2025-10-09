import type { Directive } from 'vue'

export const vHaptic: Directive = {
  mounted(el, binding) {
    const style = binding.value || 'light'
    
    el.addEventListener('click', () => {
      try {
        const tg = (window as any).Telegram?.WebApp
        if (tg?.HapticFeedback) {
          tg.HapticFeedback.impactOccurred(style)
        }
      } catch (err) {
        // Игнорируем ошибки в dev режиме
        if (import.meta.env.DEV) {
          console.debug('Haptic feedback not available')
        }
      }
    })
  }
}