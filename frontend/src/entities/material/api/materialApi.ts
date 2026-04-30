import { api } from '@/shared/api/axios';
import { Material, MaterialType } from '@/entities/material/model/types';

export const materialApi = {
  async getById(materialId: string): Promise<Material> {
    const { data } = await api.get<Material>(`/api/materials/${materialId}`);
    return data;
  },

  async getContent(materialId: string): Promise<Blob> {
    const { data } = await api.get(`/api/materials/${materialId}/content`, {
      responseType: 'blob'
    });
    return data as Blob;
  },

  async create(payload: {
    file: File;
    title: string;
    description?: string | null;
    type: MaterialType;
    section_id?: string | null;
  }): Promise<Material | null> {
    if (payload.file.size > 1024*1024*1024) {
      return null;
    }

    const form = new FormData();
    form.append('content', payload.file);
    form.append('title', payload.title);
    if (payload.description) form.append('description', payload.description);
    form.append('type', payload.type);

    // section_id может отсутствовать, если создаём в корне (зависит от сервера)
    if (payload.section_id) form.append('section_id', payload.section_id);

    const { data } = await api.post<Material>('/api/materials', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },

  async deleteById(materialId: string): Promise<void> {
    await api.delete(`/api/materials/${materialId}`);
  }
};
