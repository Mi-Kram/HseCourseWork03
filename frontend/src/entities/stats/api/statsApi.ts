import { api } from '@/shared/api/axios';
import { MaterialViewLog } from '@/entities/stats/model/types';

export const statsApi = {
  async getMaterialViewsByStudentId(studentId: string): Promise<MaterialViewLog[]> {
    const { data } = await api.get<MaterialViewLog[]>(`/api/stats/material_views/${studentId}`);
    return data.map((item) => ({
      ...item,
      viewed_at: new Date(item.viewed_at),
      first_view: new Date(item.first_view),
      last_view: new Date(item.last_view),
      views_count: Number(item.views_count)
    }));
  }
};
