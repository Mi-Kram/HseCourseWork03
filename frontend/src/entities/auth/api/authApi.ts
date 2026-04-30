import { api } from '@/shared/api/axios';
import { LoginResponse, TokenPair } from '@/entities/auth/model/types';
import { User } from '@/entities/user/model/types';

export const authApi = {
  async loginUsername(payload: { username: string; password: string }): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/api/auth/login-username', payload);
    return data;
  },

  async loginName(payload: {
    firstname: string;
    lastname: string;
    platoon?: string | null;
    department?: string | null;
    password: string;
  }): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/api/auth/login-first-last-name', payload);
    return data;
  },

  async registerStudent(payload: {
    firstname: string;
    lastname: string;
    platoon?: string | null;
    department?: string | null;
    password: string;
    repeated_password: string;
  }): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/api/auth/register-student', payload);
    return data;
  },

  async me(): Promise<{ user: User; roles: string[] }> {
    const { data } = await api.get<{ user: User; roles: string[] }>('/api/auth/me');
    return data;
  },

  async refreshToken(refreshToken: string): Promise<{ token: TokenPair }> {
    const { data } = await api.post<{ token: TokenPair }>('/api/auth/refresh-token', {
      refresh_token: refreshToken
    });
    return data;
  }
};
