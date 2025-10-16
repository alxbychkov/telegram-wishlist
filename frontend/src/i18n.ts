import { createI18n } from 'vue-i18n'
import ru from './locales/ru'
import en from './locales/en'
import { telegram } from './utils/telegram'

// Получаем язык из localStorage или из Telegram
function getInitialLocale(): string {
  const saved = localStorage.getItem('locale')
  if (saved && ['ru', 'en'].includes(saved)) {
    return saved
  }

  // Пробуем получить язык из Telegram
  if (telegram.isInTelegram) {
    const tgLang = telegram.instance?.initDataUnsafe?.user?.language_code
    if (tgLang) {
      if (tgLang.startsWith('ru')) return 'ru'
      return 'en'
    }
  }

  // Fallback на язык браузера
  const browserLang = navigator.language.toLowerCase()
  if (browserLang.startsWith('ru')) return 'ru'
  
  return 'en'
}

const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  fallbackLocale: 'en',
  messages: {
    ru,
    en,
  },
})

export default i18n

// Хелпер для смены языка
export function setLocale(locale: string) {
  if (!['ru', 'en'].includes(locale)) return
  
  i18n.global.locale.value = locale as any
  localStorage.setItem('locale', locale)
  document.documentElement.setAttribute('lang', locale)
}

export function getCurrentLocale(): string {
  return i18n.global.locale.value
}