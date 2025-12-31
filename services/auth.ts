import { setAuthToken, clearAuthToken } from './api_client';

export interface User {
  id: string;
  email: string;
  name: string;
  photoURL: string;
}

export async function signInWithGoogle(): Promise<User> {
  // Mock Firebase / Google Auth flow
  // In a real app, use Firebase SDK here
  const mockUser: User = {
    id: 'migsak_001',
    email: 'arch@migsak.ai',
    name: 'Principal Architect',
    photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arch'
  };
  
  setAuthToken('mock_jwt_token_for_arch');
  return mockUser;
}

export async function signOut(): Promise<void> {
  clearAuthToken();
}

export async function getCurrentUser(): Promise<User | null> {
  const token = localStorage.getItem('migsak_jwt');
  if (!token) return null;
  return {
    id: 'migsak_001',
    email: 'arch@migsak.ai',
    name: 'Principal Architect',
    photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arch'
  };
}