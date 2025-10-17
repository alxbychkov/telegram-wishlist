import { api } from './axios'
import type {
  SecretSantaEvent,
  SecretSantaEventDetail,
  CreateSecretSantaEventDto,
  UpdateParticipantDto,
} from '../types/secret-santa'

export const secretSantaApi = {
  // События
  async getMyEvents(): Promise<{ events: SecretSantaEvent[] }> {
    const { data } = await api.get<{ events: SecretSantaEvent[] }>('/secret-santa/my')
    return data
  },

  async createEvent(dto: CreateSecretSantaEventDto): Promise<{ event: SecretSantaEvent }> {
    const { data } = await api.post<{ event: SecretSantaEvent }>('/secret-santa', dto)
    return data
  },

  async getEvent(id: string): Promise<{ 
    event: SecretSantaEventDetail
    isCreator: boolean
    myPair: any | null
  }> {
    const { data } = await api.get(`/secret-santa/${id}`)
    return data
  },

  // Участие
  async joinEvent(id: string): Promise<void> {
    await api.post(`/secret-santa/${id}/join`)
  },

  async updateParticipant(eventId: string, dto: UpdateParticipantDto): Promise<void> {
    await api.put(`/secret-santa/${eventId}/participant`, dto)
  },

  // Жеребьевка
  async drawEvent(id: string): Promise<void> {
    await api.post(`/secret-santa/${id}/draw`)
  },

  async markAsBought(id: string): Promise<void> {
    await api.post(`/secret-santa/${id}/bought`)
  },
}