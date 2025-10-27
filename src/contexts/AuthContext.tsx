import React, {createContext, useContext, useEffect, useState} from 'react';
import authService, {
  UserCreate,
  UserLogin,
  UserResponse,
} from '../services/authService';
import {tokenCache} from '../utils/tokenCache';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: UserResponse | null;
  login: (credentials: UserLogin) => Promise<void>;
  register: (userData: UserCreate) => Promise<void>;
  logout: () => Promise<void>;
  fetchUserInfo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<UserResponse | null>(null);

  // Vérifier l'authentification au démarrage
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // Initialiser le cache des tokens
      await tokenCache.initialize();

      const authenticated = await authService.isAuthenticated();
      setIsAuthenticated(authenticated);

      if (authenticated) {
        console.log('[AuthContext] Utilisateur authentifié');

        // Charger les infos utilisateur
        try {
          console.log('[AuthContext] Récupération des infos utilisateur au démarrage...');
          const userInfo = await authService.getMe();
          setUser(userInfo);
          console.log('[AuthContext] Infos utilisateur chargées au démarrage:', userInfo.email);
        } catch (error) {
          console.error('[AuthContext] Erreur lors de la récupération des infos utilisateur:', error);
        }
      } else {
        console.log('[AuthContext] Aucun token valide trouvé');
      }
    } catch (error) {
      console.error('[AuthContext] Erreur lors de la vérification de l\'authentification:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: UserLogin) => {
    try {
      console.log('[AuthContext] Tentative de connexion:', credentials.email);
      await authService.login(credentials);
      setIsAuthenticated(true);

      // Définir les données minimales immédiatement
      setUser({
        first_name: '',
        last_name: '',
        email: credentials.email,
      });

      console.log('[AuthContext] Connexion réussie pour:', credentials.email);

      // Récupérer les informations complètes en arrière-plan (sans bloquer)
      authService.getMe()
        .then((userInfo) => {
          console.log('[AuthContext] Infos utilisateur chargées en arrière-plan:', userInfo.email);
          setUser(userInfo);
        })
        .catch((error) => {
          console.error('[AuthContext] Erreur lors de la récupération des infos utilisateur:', error);
        });
    } catch (error) {
      console.error('[AuthContext] Erreur de connexion:', error);
      setIsAuthenticated(false);
      throw error;
    }
  };

  const register = async (userData: UserCreate) => {
    try {
      console.log('[AuthContext] Enregistrement de l\'utilisateur:', userData.email);

      await authService.register(userData);

      console.log('[AuthContext] Enregistrement réussi');

    } catch (error) {
      console.error('[AuthContext] Erreur lors de l\'enregistrement:', error);
      setIsAuthenticated(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setIsAuthenticated(false);
      setUser(null);
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      throw error;
    }
  };

  const fetchUserInfo = async () => {
    try {
      console.log('[AuthContext] Récupération des infos utilisateur...');
      const userInfo = await authService.getMe();
      setUser(userInfo);
      console.log('[AuthContext] Infos utilisateur mises à jour:', userInfo.email);
    } catch (error) {
      console.error('[AuthContext] Erreur lors de la récupération des infos:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        user,
        login,
        register,
        logout,
        fetchUserInfo,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

