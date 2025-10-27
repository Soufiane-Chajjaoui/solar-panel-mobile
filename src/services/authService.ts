import api from './api';
import { tokenCache } from '../utils/tokenCache';
import { isTokenExpired } from '../utils/jwtUtils';
import { API_BASE_URL } from '../config/api.config';

export interface UserCreate {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface UserResponse {
  first_name: string;
  last_name: string;
  email: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

class AuthService {
  /**
   * Enregistre un nouvel utilisateur
   */
  async register(userData: UserCreate): Promise<UserResponse> {
    console.log('[AuthService] 🔵 Début register');
    console.log('[AuthService] 📧 Email:', userData.email);
    console.log('[AuthService] 🌐 URL:', `${API_BASE_URL}/auth/register`);
    
    try {
      const response = await api.post<UserResponse>('/auth/register', userData);
      console.log('[AuthService] ✅ Register réussi');
      console.log('[AuthService] 📦 Response:', JSON.stringify(response.data));
      return response.data;
    } catch (error: any) {
      console.error('[AuthService] ❌ Erreur register:', error.message);
      
      if (error.response) {
        console.error('[AuthService] 📋 Response status:', error.response.status);
        console.error('[AuthService] 📋 Response data:', JSON.stringify(error.response.data));
      } else if (error.request) {
        console.error('[AuthService] 📋 No response received');
        console.error('[AuthService] 📋 Request:', JSON.stringify(error.request).substring(0, 200));
      }
      
      throw new Error(
        error.response?.data?.detail || 
        'Erreur lors de l\'enregistrement'
      );
    }
  }

  /**
   * Connecte un utilisateur
   */
  async login(credentials: UserLogin): Promise<TokenResponse> {
    console.log('[AuthService] 🔵 Début LOGIN');
    console.log('[AuthService] 📧 Email:', credentials.email);

    try {
      console.log('[AuthService] 🔍 Envoi requête login...');
      const response = await api.post<TokenResponse>('/auth/login', credentials);

      console.log('[AuthService] ✅ LOGIN RÉUSSI!');
      console.log('[AuthService] 📦 Response status:', response.status);

      // Sauvegarder les tokens
      console.log('[AuthService] 💾 Sauvegarde des tokens...');
      await tokenCache.setTokens(
        response.data.access_token,
        response.data.refresh_token
      );
      console.log('[AuthService] ✅ Tokens sauvegardés');

      return response.data;

    } catch (error: any) {
      console.error('[AuthService] ❌ ERREUR LOGIN');
      console.error('[AuthService] 💥 Error message:', error.message);

      if (error.response) {
        console.error('[AuthService] 📋 Status:', error.response.status);
        console.error('[AuthService] 📋 Data:', JSON.stringify(error.response.data));
      } else if (error.request) {
        console.error('[AuthService] 📋 NO RESPONSE FROM SERVER');
      }

      throw new Error(
        error.response?.data?.detail ||
        error.message ||
        'Impossible de se connecter au serveur'
      );
    }
  }

  /**
   * Déconnecte l'utilisateur
   */
  async logout(): Promise<void> {
    console.log('[AuthService] 🔵 Début logout');
    
    try {
      await api.post('/auth/logout');
      console.log('[AuthService] ✅ Logout API réussi');
    } catch (error) {
      console.error('[AuthService] ⚠️ Erreur logout API (ignorée):', error);
    } finally {
      await tokenCache.clearTokens();
      console.log('[AuthService] ✅ Tokens effacés localement');
    }
  }

  /**
   * Récupère les informations de l'utilisateur connecté
   */
  async getMe(): Promise<UserResponse> {
    console.log('[AuthService] 🔵 Récupération des infos utilisateur');

    try {
      const response = await api.get<UserResponse>('/auth/me');
      console.log('[AuthService] ✅ Infos utilisateur récupérées');
      console.log('[AuthService] 📦 Response:', JSON.stringify(response.data));
      return response.data;
    } catch (error: any) {
      console.error('[AuthService] ❌ Erreur lors de la récupération des infos:', error.message);

      if (error.response) {
        console.error('[AuthService] 📋 Response status:', error.response.status);
        console.error('[AuthService] 📋 Response data:', JSON.stringify(error.response.data));
      }

      throw new Error(
        error.response?.data?.detail ||
        'Erreur lors de la récupération des informations utilisateur'
      );
    }
  }

  /**
   * Vérifie si l'utilisateur est authentifié
   */
  async isAuthenticated(): Promise<boolean> {
    console.log('[AuthService] 🔍 Vérification authentification...');

    const token = tokenCache.getAccessToken();

    if (!token) {
      console.log('[AuthService] ❌ Pas de token');
      return false;
    }

    if (isTokenExpired(token)) {
      console.log('[AuthService] ❌ Token expiré');
      await tokenCache.clearTokens();
      return false;
    }

    console.log('[AuthService] ✅ Token valide');
    return true;
  }
}

export default new AuthService();