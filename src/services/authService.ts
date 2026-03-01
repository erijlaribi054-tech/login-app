import api from './api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  equipe?: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    email: string;
    nom: string;
    prenom: string;
    role: string;
  };
}

const handleApiError = (error: any): never => {
  if (error.response) {
    const data = error.response.data;
    const message =
      data?.error ||
      data?.message ||
      (typeof data === 'string' ? data : null) ||
      `Erreur serveur (${error.response.status})`;
    throw new Error(message);
  }
  if (error.request) {
    throw new Error('Impossible de se connecter au serveur. Verifiez votre connexion.');
  }
  throw new Error('Erreur de connexion. Veuillez reessayer.');
};

export const authService = {
  login: async (credentials: LoginCredentials) => {
    try {
      const response = await api.post<AuthResponse>('/auth/login', credentials);

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error: any) {
      handleApiError(error);
    }
  },

  register: async (data: RegisterData) => {
    try {
      const response = await api.post<AuthResponse>('/auth/register', data);

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error: any) {
      handleApiError(error);
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  forgotPassword: async (email: string) => {
    try {
      const response = await api.post<{ message: string; token?: string }>('/auth/forgot-password', { email });
      return response.data;
    } catch (error: any) {
      handleApiError(error);
    }
  },

  resetPassword: async (token: string, newPassword: string) => {
    try {
      const response = await api.post<{ message: string }>('/auth/reset-password', {
        token,
        newPassword,
      });
      return response.data;
    } catch (error: any) {
      handleApiError(error);
    }
  },

  testConnection: async (): Promise<boolean> => {
    try {
      await api.get('/auth/test');
      return true;
    } catch {
      return false;
    }
  },
};

export default authService;
