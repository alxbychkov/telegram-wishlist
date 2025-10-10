import { computed } from 'vue'
import { telegram } from '../utils/telegram'

export function useTelegram() {
  return {
    tg: telegram.instance,
    isInTelegram: computed(() => telegram.isInTelegram),
    user: computed(() => telegram.user),
    platform: computed(() => telegram.platform),
    colorScheme: computed(() => telegram.colorScheme),
    viewportHeight: computed(() => telegram.viewportHeight),
    
    // Haptic
    impact: (style?: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => telegram.impactOccurred(style),
    notification: (type: 'error' | 'success' | 'warning') => telegram.notificationOccurred(type),
    selection: () => telegram.selectionChanged(),
    
    // Alerts
    showAlert: (message: string) => telegram.showAlert(message),
    showConfirm: (message: string) => telegram.showConfirm(message),
    showPopup: (params: any) => telegram.showPopup(params),
    
    // Links
    openLink: (url: string, tryInstantView?: boolean) => telegram.openLink(url, tryInstantView),
    openTelegramLink: (url: string) => telegram.openTelegramLink(url),
    
    // App
    close: () => telegram.close(),
    enableClosingConfirmation: () => telegram.enableClosingConfirmation(),
    disableClosingConfirmation: () => telegram.disableClosingConfirmation(),
  }
}