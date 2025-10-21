import { api } from './axios';

interface InvoiceData {
  link: string;
  title: string;
  description: string;
  payload: string;
  currency: string;
  prices: Array<{
    label: string;
    amount: number;
  }>;
}

export const donationApi = {
  async createDonation(amount: number): Promise<InvoiceData> {
    const { data } = await api.post<InvoiceData>('/donations', { amount });
    return data;
  },
};
