import type { Directive } from 'vue'
import { telegram } from '../utils/telegram'

export const vHaptic: Directive = {
  mounted(el, binding) {
    const style = binding.value || 'light'
    
    el.addEventListener('click', () => {
      telegram.impactOccurred(style)
    })
  }
}