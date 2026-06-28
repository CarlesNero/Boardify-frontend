// src/types/index.ts
export interface User {
  id: number;
  user: string;
  email: string;
  password?: string;
  isActive: boolean;
  createdAt: string;
  config: Config;
  profile: Profile;
  widgets: Widget[];
}

export interface Config {
  id: number;
  theme: string;
  location: string;
}

export interface Profile {
  id: number;
  bookmarks: any[];
}

export interface Widget {
  id: number;
  // Añade aquí los campos de Widget
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  user: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user?: User;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
