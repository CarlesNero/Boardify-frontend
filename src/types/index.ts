// src/types/index.ts

// ============ USUARIO ============
// src/types/index.ts
export interface User {
  id: number;
  user: string;
  email: string;
  password?: string;
  isActive: boolean;
  createdAt: string;
  config: Config;
  profiles: Profile[]; // ✅ Ahora es un array
  widgets: Widget[];
}

export interface Profile {
  id: number;
  name: string;
  bookmarks: Bookmark[];
  user?: User;
  position: number; // Posición del perfil en la lista
}

// ============ CONFIGURACIÓN ============
export interface Config {
  id: number;
  theme: string;
  location: string;
}

// ============ BOOKMARK ============
export interface Bookmark {
  id: number;
  imagen: string; // URL del favicon o imagen
  link: string; // URL del bookmark
  title: string;
  position: number; // Título del bookmark
}

// ============ WIDGET ============
export enum WidgetType {
  CLOCK = "clock",
  WEATHER = "weather",
  NEWS = "news",
  CALENDAR = "calendar",
  NOTES = "notes",
}

export interface Widget {
  id: number;
  tipo: WidgetType;
  position: number;
  enabled: boolean;
}

// ============ AUTENTICACIÓN ============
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

// ============ ESTADO DE REDUX ============
export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  selectedProfile: Profile | null;
}

// ============ ERRORES DE API ============
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

// ============ UTILIDADES ============
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
