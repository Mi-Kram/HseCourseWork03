import { api } from '@/shared/api/axios';

export const itemsApi = {
  async getRoot(): Promise<any> {
    const { data } = await api.get('/api/items');
    return data;
  },

  async getBySection(sectionId: string): Promise<any> {
    const { data } = await api.get(`/api/items/${sectionId}`);
    return data;
  }
};
