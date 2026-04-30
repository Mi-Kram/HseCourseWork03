import { api } from '@/shared/api/axios';
import { Section } from '@/entities/section/model/types';

export type SectionPathItem = { id: string; name: string };

export const sectionApi = {
  async create(payload: { name: string; parent_id?: string | null }): Promise<Section> {
    const { data } = await api.post<Section>('/api/sections', payload);
    return data;
  },

  async deleteById(sectionId: string): Promise<void> {
    await api.delete(`/api/sections/${sectionId}`);
  },

  async getPath(sectionId: string): Promise<SectionPathItem[]> {
    const { data } = await api.get<any>(`/api/sections/${sectionId}/path`);

    // поддержим разные форматы
    if (Array.isArray(data)) {
      return data.map((x: any) => ({ id: x.id, name: x.name ?? x.label ?? '' }));
    }
    if (Array.isArray(data?.path)) {
      return data.path.map((x: any) => ({ id: x.id, name: x.name ?? x.label ?? '' }));
    }
    return [];
  }
};
