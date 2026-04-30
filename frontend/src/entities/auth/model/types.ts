import { User } from '@/entities/user/model/types';

export type TokenPair = {
  access_token: string;
  refresh_token: string;
  expires_at: string; // ISO string
};

export type LoginResponse = {
  user: User;
  token: TokenPair;
  roles: string[];
};
