/**
 * Cache en mémoire pour les tokens JWT
 * Permet d'éviter les appels répétés à AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {isTokenExpired, isTokenExpiringsoon} from './jwtUtils';

interface TokenCache {
  accessToken: string | null;
  refreshToken: string | null;
  lastUpdated: number;
}

class TokenCacheManager {
  private cache: TokenCache = {
    accessToken: null,
    refreshToken: null,
    lastUpdated: 0,
  };

  private isRefreshing = false;
  private refreshSubscribers: Array<(token: string) => void> = [];

  /**
   * Initialiser le cache depuis AsyncStorage
   */
  async initialize(): Promise<void> {
    try {
      const [accessToken, refreshToken] = await Promise.all([
        AsyncStorage.getItem('access_token'),
        AsyncStorage.getItem('refresh_token'),
      ]);

      this.cache = {
        accessToken,
        refreshToken,
        lastUpdated: Date.now(),
      };

      console.log('[TokenCache] Initialisé avec succès');
    } catch (error) {
      console.error('[TokenCache] Erreur lors de l\'initialisation:', error);
    }
  }

  /**
   * Obtenir le token d'accès du cache
   */
  getAccessToken(): string | null {
    return this.cache.accessToken;
  }

  /**
   * Obtenir le token de rafraîchissement du cache
   */
  getRefreshToken(): string | null {
    return this.cache.refreshToken;
  }

  /**
   * Vérifier si le token d'accès est expiré
   */
  isAccessTokenExpired(): boolean {
    if (!this.cache.accessToken) {
      return true;
    }
    return isTokenExpired(this.cache.accessToken);
  }

  /**
   * Vérifier si le token d'accès expire bientôt
   */
  isAccessTokenExpiringSoon(thresholdSeconds: number = 300): boolean {
    if (!this.cache.accessToken) {
      return true;
    }
    return isTokenExpiringsoon(this.cache.accessToken, thresholdSeconds);
  }

  /**
   * Mettre à jour les tokens dans le cache et AsyncStorage
   */
  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    try {
      // Mettre à jour le cache en mémoire
      this.cache = {
        accessToken,
        refreshToken,
        lastUpdated: Date.now(),
      };

      // Persister dans AsyncStorage
      await Promise.all([
        AsyncStorage.setItem('access_token', accessToken),
        AsyncStorage.setItem('refresh_token', refreshToken),
      ]);

      console.log('[TokenCache] Tokens mis à jour avec succès');
    } catch (error) {
      console.error('[TokenCache] Erreur lors de la mise à jour des tokens:', error);
      throw error;
    }
  }

  /**
   * Mettre à jour uniquement le token d'accès
   */
  async setAccessToken(accessToken: string): Promise<void> {
    try {
      this.cache.accessToken = accessToken;
      this.cache.lastUpdated = Date.now();

      await AsyncStorage.setItem('access_token', accessToken);
      console.log('[TokenCache] Access token mis à jour');
    } catch (error) {
      console.error('[TokenCache] Erreur lors de la mise à jour du access token:', error);
      throw error;
    }
  }

  /**
   * Effacer tous les tokens
   */
  async clearTokens(): Promise<void> {
    try {
      this.cache = {
        accessToken: null,
        refreshToken: null,
        lastUpdated: 0,
      };

      await AsyncStorage.multiRemove(['access_token', 'refresh_token']);
      console.log('[TokenCache] Tokens effacés');
    } catch (error) {
      console.error('[TokenCache] Erreur lors de l\'effacement des tokens:', error);
      throw error;
    }
  }

  /**
   * Vérifier si les tokens existent
   */
  hasTokens(): boolean {
    return !!this.cache.accessToken && !!this.cache.refreshToken;
  }

  /**
   * Marquer que le rafraîchissement est en cours
   */
  setRefreshing(isRefreshing: boolean): void {
    this.isRefreshing = isRefreshing;
  }

  /**
   * Vérifier si le rafraîchissement est en cours
   */
  getIsRefreshing(): boolean {
    return this.isRefreshing;
  }

  /**
   * Ajouter un subscriber pour être notifié quand le token est rafraîchi
   */
  onRefreshed(callback: (token: string) => void): void {
    this.refreshSubscribers.push(callback);
  }

  /**
   * Notifier tous les subscribers
   */
  notifyRefreshed(token: string): void {
    this.refreshSubscribers.forEach(callback => callback(token));
    this.refreshSubscribers = [];
  }

  /**
   * Obtenir les informations du cache
   */
  getCacheInfo(): {
    hasAccessToken: boolean;
    hasRefreshToken: boolean;
    isAccessTokenExpired: boolean;
    isAccessTokenExpiringSoon: boolean;
    lastUpdated: number;
  } {
    return {
      hasAccessToken: !!this.cache.accessToken,
      hasRefreshToken: !!this.cache.refreshToken,
      isAccessTokenExpired: this.isAccessTokenExpired(),
      isAccessTokenExpiringSoon: this.isAccessTokenExpiringSoon(),
      lastUpdated: this.cache.lastUpdated,
    };
  }
}

// Exporter une instance singleton
export const tokenCache = new TokenCacheManager();

