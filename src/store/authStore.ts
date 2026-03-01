import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';

interface AuthState {
  token: string | null;
  utilisateur: User | null;
  isAuthenticated: boolean;
  setAuth: (token: string, utilisateur: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      utilisateur: null,
      isAuthenticated: false,
      setAuth: (token, utilisateur) => 
        set({ token, utilisateur, isAuthenticated: true }),
      logout: () => 
        set({ token: null, utilisateur: null, isAuthenticated: false }),
    }),
    { name: 'auth-storage' }
  )
);
