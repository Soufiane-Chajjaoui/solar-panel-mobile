import axios from 'axios';
import {API_BASE_URL, API_TIMEOUT} from '../config/api.config';
import {tokenCache} from '../utils/tokenCache';
import {isTokenExpired, isTokenExpiringsoon} from '../utils/jwtUtils';
import {logger, Modules} from '../utils/logger';

// Créer une instance axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: API_TIMEOUT,
});

/**
 * Fonction pour rafraîchir le token d'accès
 */
async function refreshAccessToken(): Promise<string> {
  const refreshToken = tokenCache.getRefreshToken();

  if (!refreshToken) {
    throw new Error('Aucun refresh token disponible');
  }

  try {
    logger.info(Modules.API, 'Rafraîchissement du token d\'accès');

    // ✅ CORRECTION : Utiliser l'instance api au lieu de axios
    const response = await api.post(`/auth/refresh`, {
      refresh_token: refreshToken,
    });

    const {access_token, refresh_token: newRefreshToken} = response.data;

    // Mettre à jour le cache
    await tokenCache.setTokens(access_token, newRefreshToken);

    logger.info(Modules.API, 'Token rafraîchi avec succès');

    // Notifier les subscribers
    tokenCache.notifyRefreshed(access_token);

    return access_token;
  } catch (error: any) {
    logger.error(Modules.API, 'Erreur lors du rafraîchissement du token', error);
    
    // Plus d'informations de débogage
    if (error.response) {
      logger.error(Modules.API, `Status: ${error.response.status}`, error.response.data);
    } else if (error.request) {
      logger.error(Modules.API, 'Aucune réponse du serveur', error.request);
    }
    
    // Effacer les tokens en cas d'erreur
    await tokenCache.clearTokens();
    throw error;
  }
}

/**
 * Intercepteur de requête
 */
api.interceptors.request.use(
  async config => {
    let token = tokenCache.getAccessToken();

    // Si le token expire bientôt (dans les 5 minutes), le rafraîchir
    if (token && isTokenExpiringsoon(token, 300)) {
      logger.warn(Modules.API, 'Token expire bientôt, rafraîchissement préventif');
      try {
        token = await refreshAccessToken();
      } catch (error) {
        logger.error(Modules.API, 'Erreur lors du rafraîchissement préventif', error);
        // Continuer avec l'ancien token
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log pour débogage
    logger.debug(Modules.API, `Requête vers: ${config.url}`, {
      headers: config.headers
    });

    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

/**
 * Intercepteur de réponse
 */
api.interceptors.response.use(
  response => {
    logger.debug(Modules.API, `Réponse reçue: ${response.status}`, {
      url: response.config.url
    });
    return response;
  },
  async error => {
    const originalRequest = error.config;

    // Log d'erreur détaillé
    logger.error(Modules.API, 'Erreur API', {
      url: originalRequest?.url,
      status: error.response?.status,
      message: error.message
    });

    // Si l'erreur est 401 et qu'on n'a pas déjà essayé de rafraîchir
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Si un rafraîchissement est déjà en cours, attendre
      if (tokenCache.getIsRefreshing()) {
        logger.debug(Modules.API, 'Rafraîchissement en cours, mise en attente de la requête');

        return new Promise(resolve => {
          tokenCache.onRefreshed((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }

      // Marquer que le rafraîchissement est en cours
      tokenCache.setRefreshing(true);

      try {
        const newAccessToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // Réessayer la requête originale
        return api(originalRequest);
      } catch (refreshError) {
        logger.error(Modules.API, 'Impossible de rafraîchir le token', refreshError);
        // Déconnecter l'utilisateur
        await tokenCache.clearTokens();
        return Promise.reject(refreshError);
      } finally {
        tokenCache.setRefreshing(false);
      }
    }

    return Promise.reject(error);
  },
);

export default api;