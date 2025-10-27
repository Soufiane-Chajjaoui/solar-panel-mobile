/**
 * Types globaux pour l'application
 */

export interface User {
  first_name: string;
  last_name: string;
  email: string;
  created_at?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface ApiError {
  message: string;
  status?: number;
  details?: any;
}

