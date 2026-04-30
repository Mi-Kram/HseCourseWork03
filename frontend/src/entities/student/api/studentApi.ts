import { api } from '@/shared/api/axios';
import { Student, UpdateStudentRequest } from '@/entities/student/model/types';

export const studentApi = {
  async list(): Promise<Student[]> {
    const { data } = await api.get<Student[]>('/api/students');
    return data;
  },

  async getById(studentId: string): Promise<Student> {
    const { data } = await api.get<Student>(`/api/students/${studentId}`);
    return data;
  },

  async update(studentId: string, payload: UpdateStudentRequest): Promise<Student> {
    const { data } = await api.put<Student>(`/api/students/${studentId}`, payload);
    return data;
  },

  async delete(studentId: string) {
    await api.delete(`/api/students/${studentId}`);
  }
};
