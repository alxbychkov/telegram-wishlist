import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { setLocale as setI18nLocale, getCurrentLocale } from '../i18n'

export function useLocale() {
  const { t, locale } = useI18n()

  const currentLocale = computed(() => getCurrentLocale())

  const availableLocales = [
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
  ]

  function setLocale(newLocale: string) {
    setI18nLocale(newLocale)
  }

  function pluralize(count: number, key: string): string {
    if (currentLocale.value === 'ru') {
      const mod10 = count % 10
      const mod100 = count % 100
      
      if (mod10 === 1 && mod100 !== 11) {
        return t(`${key}.one`)
      }
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
        return t(`${key}.few`)
      }
      return t(`${key}.many`)
    }
    
    // English
    return count === 1 ? t(`${key}.one`) : t(`${key}.many`)
  }

  return {
    t,
    locale,
    currentLocale,
    availableLocales,
    setLocale,
    pluralize,
  }
}