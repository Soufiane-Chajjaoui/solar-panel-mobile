/**
 * Utilitaires pour gérer les tokens JWT
 */

/**
 * Décoder une chaîne base64url
 * Utilise une approche simple compatible React Native
 */
function decodeBase64Url(str: string): string {
  try {
    // Remplacer les caractères base64url par base64
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    // Ajouter le padding si nécessaire
    base64 += '='.repeat((4 - (base64.length % 4)) % 4);

    // Utiliser atob pour décoder le base64
    const binaryString = atob(base64);

    // Décoder le UTF-8
    const decoded = decodeURIComponent(
      binaryString
        .split('')
        .map((char: string) => {
          return '%' + ('00' + char.charCodeAt(0).toString(16)).slice(-2);
        })
        .join(''),
    );

    return decoded;
  } catch (error) {
    console.error('Erreur lors du décodage base64url:', error);
    throw error;
  }
}

/**
 * Décoder un token JWT sans vérifier la signature
 * (La vérification se fait côté serveur)
 */
export function decodeJWT(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Token JWT invalide');
    }

    // Décoder la partie payload (deuxième partie)
    const payload = parts[1];
    const decoded = decodeBase64Url(payload);
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Erreur lors du décodage du JWT:', error);
    return null;
  }
}

/**
 * Vérifier si un token JWT est expiré
 */
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) {
      return true;
    }

    // exp est en secondes, Date.now() est en millisecondes
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp <= currentTime;
  } catch (error) {
    console.error('Erreur lors de la vérification de l\'expiration:', error);
    return true;
  }
}

/**
 * Obtenir le temps restant avant expiration (en secondes)
 */
export function getTokenExpirationTime(token: string): number {
  try {
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) {
      return 0;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    const timeRemaining = decoded.exp - currentTime;
    return Math.max(0, timeRemaining);
  } catch (error) {
    console.error('Erreur lors du calcul du temps d\'expiration:', error);
    return 0;
  }
}

/**
 * Vérifier si un token expire bientôt (dans les 5 minutes)
 */
export function isTokenExpiringsoon(token: string, thresholdSeconds: number = 300): boolean {
  const timeRemaining = getTokenExpirationTime(token);
  return timeRemaining <= thresholdSeconds;
}

/**
 * Extraire les informations utilisateur du token
 */
export function getUserFromToken(token: string): any {
  try {
    const decoded = decodeJWT(token);
    if (!decoded) {
      return null;
    }

    return {
      sub: decoded.sub,
      email: decoded.email,
      exp: decoded.exp,
      iat: decoded.iat,
    };
  } catch (error) {
    console.error('Erreur lors de l\'extraction des infos utilisateur:', error);
    return null;
  }
}

