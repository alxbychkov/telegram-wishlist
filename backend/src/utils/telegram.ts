import crypto from 'crypto';

export interface TelegramUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

/**
 * Валидирует initData от Telegram WebApp
 * Документация: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function validateTelegramWebAppData(
  initData: string,
  botToken: string
): TelegramUser | null {
  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');

    if (!hash) {
      console.error('No hash in initData');
      return null;
    }

    // Для разработки: пропускаем валидацию mock данных
    if (
      process.env.NODE_ENV === 'development' &&
      hash.startsWith('mock_hash_')
    ) {
      const userJson = urlParams.get('user');
      if (!userJson) return null;

      const user = JSON.parse(userJson);
      const authDate = parseInt(urlParams.get('auth_date') || '0');

      return {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        photo_url: user.photo_url,
        auth_date: authDate,
        hash,
      };
    }

    // Убираем hash из параметров
    urlParams.delete('hash');

    // Сортируем параметры и создаем data-check-string
    const dataCheckString = Array.from(urlParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    // Создаем secret key из bot token
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    // Вычисляем hash
    const computedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    // Сравниваем hash
    if (computedHash !== hash) {
      console.error('Hash mismatch');
      return null;
    }

    // Проверяем auth_date (не старше 24 часов)
    const authDate = parseInt(urlParams.get('auth_date') || '0');
    const currentTime = Math.floor(Date.now() / 1000);

    if (currentTime - authDate > 86400) {
      console.error('Auth data is too old');
      return null;
    }

    // Парсим user данные
    const userJson = urlParams.get('user');
    if (!userJson) {
      console.error('No user data in initData');
      return null;
    }

    const user = JSON.parse(userJson);

    return {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
      photo_url: user.photo_url,
      auth_date: authDate,
      hash,
    };
  } catch (error) {
    console.error('Error validating Telegram data:', error);
    return null;
  }
}

/**
 * Извлекает initData из Authorization header
 */
export function extractInitData(
  authHeader: string | undefined
): string | undefined | null {
  if (!authHeader) return null;

  // Формат: "tma <initData>"
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'tma') {
    return null;
  }

  return parts[1];
}
