export interface MockTelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
  photo_url?: string
}

export const MOCK_USERS: MockTelegramUser[] = [
  {
    id: 123456789,
    first_name: 'Иван',
    last_name: 'Иванов',
    username: 'ivan_dev',
  },
  {
    id: 987654321,
    first_name: 'Мария',
    username: 'maria_test',
  }
]

let currentMockUserIndex = 0

export function getMockInitData(): string {
  const user = MOCK_USERS[currentMockUserIndex]
  const authDate = Math.floor(Date.now() / 1000)
  
  const userJson = JSON.stringify(user)
  const hash = 'mock_hash_' + Math.random().toString(36).substring(7)
  
  const params = new URLSearchParams({
    user: userJson,
    auth_date: authDate.toString(),
    hash: hash
  })
  
  return params.toString()
}

export function switchMockUser() {
  currentMockUserIndex = (currentMockUserIndex + 1) % MOCK_USERS.length
  return MOCK_USERS[currentMockUserIndex]
}

export function isTelegramWebApp(): boolean {
  return !!(window as any).Telegram?.WebApp?.initData
}

export function getTelegramInitData(): string | null {
  if (isTelegramWebApp()) {
    return (window as any).Telegram.WebApp.initData
  }
  return null
}