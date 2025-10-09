import { onMounted, ref, computed } from 'vue'

interface TelegramWebApp {
  ready: () => void
  expand: () => void
  close: () => void
  enableClosingConfirmation: () => void
  disableClosingConfirmation: () => void
  enableVerticalSwipes: () => void
  disableVerticalSwipes: () => void
  setHeaderColor: (color: string) => void
  setBackgroundColor: (color: string) => void
  onEvent: (eventType: string, callback: () => void) => void
  offEvent: (eventType: string, callback: () => void) => void
  showPopup: (params: any, callback?: (id: string) => void) => void
  showAlert: (message: string, callback?: () => void) => void
  showConfirm: (message: string, callback?: (confirmed: boolean) => void) => void
  showScanQrPopup: (params: any, callback?: (text: string) => void) => void
  closeScanQrPopup: () => void
  readTextFromClipboard: (callback?: (text: string) => void) => void
  sendData: (data: string) => void
  switchInlineQuery: (query: string, choose_chat_types?: string[]) => void
  openLink: (url: string, options?: { try_instant_view?: boolean }) => void
  openTelegramLink: (url: string) => void
  openInvoice: (url: string, callback?: (status: string) => void) => void
  
  HapticFeedback: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void
    selectionChanged: () => void
  }
  
  BackButton: {
    show: () => void
    hide: () => void
    onClick: (callback: () => void) => void
    offClick: (callback: () => void) => void
    isVisible: boolean
  }
  
  MainButton: {
    text: string
    color: string
    textColor: string
    isVisible: boolean
    isActive: boolean
    isProgressVisible: boolean
    setText: (text: string) => void
    onClick: (callback: () => void) => void
    offClick: (callback: () => void) => void
    show: () => void
    hide: () => void
    enable: () => void
    disable: () => void
    showProgress: (leaveActive?: boolean) => void
    hideProgress: () => void
    setParams: (params: any) => void
  }
  
  initData: string
  initDataUnsafe: {
    user?: {
      id: number
      first_name: string
      last_name?: string
      username?: string
      language_code?: string
      is_premium?: boolean
      photo_url?: string
    }
    start_param?: string
    auth_date?: number
    hash?: string
  }
  themeParams: {
    bg_color?: string
    text_color?: string
    hint_color?: string
    link_color?: string
    button_color?: string
    button_text_color?: string
    secondary_bg_color?: string
    header_bg_color?: string
    accent_text_color?: string
    section_bg_color?: string
    section_header_text_color?: string
    subtitle_text_color?: string
    destructive_text_color?: string
  }
  viewportHeight: number
  viewportStableHeight: number
  headerColor: string
  backgroundColor: string
  isExpanded: boolean
  platform: string
  colorScheme: 'light' | 'dark'
  safeAreaInset?: {
    top: number
    bottom: number
    left: number
    right: number
  }
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: TelegramWebApp
    }
  }
}

export function useTelegram() {
  const tg = ref<TelegramWebApp | null>(null)
  const isInTelegram = ref(false)
  const viewportHeight = ref(window.innerHeight)
  
  const user = computed(() => tg.value?.initDataUnsafe?.user)
  const platform = computed(() => tg.value?.platform || 'unknown')
  const colorScheme = computed(() => tg.value?.colorScheme || 'light')
  
  onMounted(() => {
    if (window.Telegram?.WebApp) {
      tg.value = window.Telegram.WebApp
      isInTelegram.value = !!tg.value.initData
    }
  })
  
  // Haptic Feedback с проверкой
  const haptic = {
    impact: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'medium') => {
      if (!isInTelegram.value || !tg.value) return
      
      try {
        tg.value.HapticFeedback?.impactOccurred(style)
      } catch (err) {
        console.warn('Haptic feedback not available:', err)
      }
    },
    notification: (type: 'error' | 'success' | 'warning') => {
      if (!isInTelegram.value || !tg.value) return
      
      try {
        tg.value.HapticFeedback?.notificationOccurred(type)
      } catch (err) {
        console.warn('Haptic feedback not available:', err)
      }
    },
    selection: () => {
      if (!isInTelegram.value || !tg.value) return
      
      try {
        tg.value.HapticFeedback?.selectionChanged()
      } catch (err) {
        console.warn('Haptic feedback not available:', err)
      }
    }
  }
  
  // Alerts & Popups
  const showAlert = (message: string): Promise<void> => {
    return new Promise((resolve) => {
      if (isInTelegram.value && tg.value) {
        try {
          tg.value.showAlert(message, () => resolve())
        } catch {
          alert(message)
          resolve()
        }
      } else {
        alert(message)
        resolve()
      }
    })
  }
  
  const showConfirm = (message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      if (isInTelegram.value && tg.value) {
        try {
          tg.value.showConfirm(message, (confirmed) => resolve(confirmed))
        } catch {
          resolve(confirm(message))
        }
      } else {
        resolve(confirm(message))
      }
    })
  }
  
  const showPopup = (params: {
    title?: string
    message: string
    buttons?: Array<{
      id?: string
      type?: 'default' | 'ok' | 'close' | 'cancel' | 'destructive'
      text?: string
    }>
  }): Promise<string> => {
    return new Promise((resolve) => {
      if (isInTelegram.value && tg.value) {
        try {
          tg.value.showPopup(params, (buttonId) => resolve(buttonId))
        } catch {
          alert(params.message)
          resolve('ok')
        }
      } else {
        alert(params.message)
        resolve('ok')
      }
    })
  }
  
  // Links
  const openLink = (url: string, tryInstantView = false) => {
    if (isInTelegram.value && tg.value) {
      try {
        tg.value.openLink(url, { try_instant_view: tryInstantView })
      } catch {
        window.open(url, '_blank')
      }
    } else {
      window.open(url, '_blank')
    }
  }
  
  const openTelegramLink = (url: string) => {
    if (isInTelegram.value && tg.value) {
      try {
        tg.value.openTelegramLink(url)
      } catch {
        window.open(url, '_blank')
      }
    } else {
      window.open(url, '_blank')
    }
  }
  
  // Close
  const close = () => {
    if (isInTelegram.value && tg.value) {
      try {
        tg.value.close()
      } catch (err) {
        console.warn('Close not available:', err)
      }
    }
  }
  
  const enableClosingConfirmation = () => {
    if (isInTelegram.value && tg.value) {
      try {
        tg.value.enableClosingConfirmation()
      } catch (err) {
        console.warn('Closing confirmation not available:', err)
      }
    }
  }
  
  const disableClosingConfirmation = () => {
    if (isInTelegram.value && tg.value) {
      try {
        tg.value.disableClosingConfirmation()
      } catch (err) {
        console.warn('Closing confirmation not available:', err)
      }
    }
  }
  
  return {
    tg,
    isInTelegram,
    user,
    platform,
    colorScheme,
    viewportHeight,
    haptic,
    showAlert,
    showConfirm,
    showPopup,
    openLink,
    openTelegramLink,
    close,
    enableClosingConfirmation,
    disableClosingConfirmation
  }
}