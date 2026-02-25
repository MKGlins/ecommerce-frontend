/** Contratos de autenticação partilhados entre frontend e backend */

export type UserRole = 'CLIENTE' | 'VENDEDOR';

export interface User {
  id: number;
  nome: string;
  email: string;
  role: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  nome: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
