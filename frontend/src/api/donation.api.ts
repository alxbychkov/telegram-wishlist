import { api } from './axios'

export const donationApi = {
  async createDonation(amount: number): Promise<void> {
    await api.post('/donations', { amount })
  },
}