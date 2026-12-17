import { apiClient } from './apiClient';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
  is_active: boolean;
}

interface LoginResponse {
  access_token: string;
  token_type: 'bearer';
  expires_in: number;
  user: AuthUser;
}

const TOKEN_KEY = 'pathowatch_access_token';

export const authService = {
  async register(input: { name: string; email: string; password: string }): Promise<AuthUser> {
    const response = await apiClient.post<AuthUser>('/api/v1/auth/register', input);
    return response.data;
  },

  async login(input: { email: string; password: string }): Promise<AuthUser> {
    const response = await apiClient.post<LoginResponse>('/api/v1/auth/login', input);
    sessionStorage.setItem(TOKEN_KEY, response.data.access_token);
    return response.data.user;
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiClient.get<AuthUser>('/api/v1/users/me');
    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/api/v1/auth/logout');
    } finally {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  },

  clearSession(): void {
    sessionStorage.removeItem(TOKEN_KEY);
  },

  hasSession(): boolean {
    return sessionStorage.getItem(TOKEN_KEY) !== null;
  }
};
