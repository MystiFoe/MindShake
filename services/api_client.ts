
import { MemoryRecord, QueryResponse } from '../types';
import { showError } from './toast';
import { captureError } from './sentry';

// Resolved from Vite environment or build-time define
const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'https://api.mindshake.ai/api';

export const getAuthToken = () => localStorage.getItem('migsak_jwt');
export const setAuthToken = (token: string) => localStorage.setItem('migsak_jwt', token);
export const clearAuthToken = () => localStorage.removeItem('migsak_jwt');

interface SubscriptionStatus {
  tier: 'free' | 'pro';
  status: string;
  usage: number;
  streak: {
    current: number;
    longest: number;
    last_date: string;
  };
}

async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    
    if (!response.ok) {
      if (response.status === 401) {
        showError("Session expired. Please sign in again.");
        clearAuthToken();
        setTimeout(() => window.location.reload(), 2000);
      } else if (response.status === 403) {
        showError("Upgrade to Pro for unlimited memories");
      } else if (response.status === 429) {
        showError("Too many requests. Please slow down.");
      } else {
        const error = await response.json().catch(() => ({ detail: 'Network Error' }));
        showError(error.detail || 'API Request Failed');
        captureError(new Error(error.detail || 'API Failure'), { status: response.status, endpoint });
      }
      throw new Error(`API Error ${response.status}`);
    }

    return response.json();
  } catch (error: any) {
    if (!error.message?.includes('API Error')) {
      showError("Connection failure: MindShake network unreachable");
      captureError(error, { endpoint });
    }
    throw error;
  }
}

export const apiClient = {
  async verifyFirebaseToken(id_token: string): Promise<{ token: string }> {
    return apiCall<{ token: string }>('/auth/verify-firebase-token', {
      method: 'POST',
      body: JSON.stringify({ id_token }),
    });
  },

  async getMemories(category?: string): Promise<MemoryRecord[]> {
    const query = category && category !== 'All' ? `?category=${category}` : '';
    return apiCall<MemoryRecord[]>(`/memories${query}`);
  },

  async createMemory(text: string, image?: string): Promise<MemoryRecord & { streak_update?: SubscriptionStatus['streak'] }> {
    return apiCall<MemoryRecord & { streak_update?: SubscriptionStatus['streak'] }>('/memories', {
      method: 'POST',
      body: JSON.stringify({ original_text: text, image }),
    });
  },

  async deleteMemory(id: string): Promise<void> {
    await apiCall(`/memories/${id}`, { method: 'DELETE' });
  },

  async search(query: string): Promise<QueryResponse> {
    return apiCall<QueryResponse>('/search', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });
  },

  async getSubscription(): Promise<SubscriptionStatus> {
    return apiCall<SubscriptionStatus>('/billing/subscription');
  },

  async createCheckout(priceId: string): Promise<{ checkout_url: string }> {
    return apiCall('/billing/create-checkout', {
      method: 'POST',
      body: JSON.stringify({ price_id: priceId }),
    });
  },

  async createPortal(): Promise<{ portal_url: string }> {
    return apiCall('/billing/create-portal', { method: 'POST' });
  }
};
