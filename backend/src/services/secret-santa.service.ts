interface DrawingConstraints {
  excludedPairs: Map<string, Set<string>> // userId -> Set<excludedUserIds>
}

export class SecretSantaService {
  /**
   * Алгоритм жеребьевки с исключениями
   * Использует алгоритм Shuffle с проверкой ограничений
   */
  drawPairs(
    participantIds: string[],
    constraints: DrawingConstraints
  ): Map<string, string> | null {
    if (participantIds.length < 3) {
      throw new Error('Minimum 3 participants required')
    }

    const maxAttempts = 100
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const pairs = this.tryDraw(participantIds, constraints)
      if (pairs) return pairs
    }

    return null
  }

  private tryDraw(
    participantIds: string[],
    constraints: DrawingConstraints
  ): Map<string, string> | null {
    const givers = [...participantIds]
    const receivers = this.shuffle([...participantIds])
    const pairs = new Map<string, string>()

    for (let i = 0; i < givers.length; i++) {
      const giver = givers[i] ?? ''
      const receiver = receivers[i] ?? ''

      // Проверяем что не дарит сам себе
      if (giver === receiver) return null

      // Проверяем исключения
      const excluded = constraints.excludedPairs.get(giver)
      if (excluded?.has(receiver)) return null

      pairs.set(giver, receiver)
    }

    return pairs
  }

  private shuffle<T>(array: T[]): T[] {
    const result = [...array]
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = result[i]!
      result[i] = result[j]!
      result[j] = tmp
    }
    return result
  }

  /**
   * Проверяет возможность жеребьевки с заданными ограничениями
   */
  canDraw(participantIds: string[], constraints: DrawingConstraints): boolean {
    // Простая проверка: минимум 3 участника
    if (participantIds.length < 3) return false

    // Проверяем что у каждого есть хотя бы один возможный получатель
    for (const giver of participantIds) {
      const excluded = constraints.excludedPairs.get(giver) || new Set()
      const possibleReceivers = participantIds.filter(
        id => id !== giver && !excluded.has(id)
      )
      if (possibleReceivers.length === 0) return false
    }

    return true
  }
}

export const secretSantaService = new SecretSantaService()