import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import {useAuth} from '../contexts/AuthContext';
import {Sun, BarChart3, Cpu, Zap, Bell, Droplets, BrushCleaning, Rocket} from 'lucide-react-native';

const HomeScreen: React.FC = () => {
  const {user, logout, fetchUserInfo} = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Charger les infos utilisateur au montage du composant
  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        console.log('[HomeScreen] Chargement des infos utilisateur...');
        await fetchUserInfo();
        console.log('[HomeScreen] Infos utilisateur chargées');
      } catch (error) {
        console.error('[HomeScreen] Erreur lors du chargement des infos:', error);
      }
    };

    loadUserInfo();
  }, [fetchUserInfo]);

  const getInitials = () => {
    const first = user?.first_name?.charAt(0) || '';
    const last = user?.last_name?.charAt(0) || '';
    console.info('Initials:', first, last);
    return (first + last).toUpperCase();
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  const handleManualCleanup = async () => {
    setIsLoading(true);
    try {
      Alert.alert('Nettoyage', 'Nettoyage manuel déclenché avec succès');
      console.log('[HomeScreen] Nettoyage manuel déclenché');
    } catch (error) {
      Alert.alert('Erreur', 'Erreur lors du nettoyage');
      console.error('Erreur nettoyage:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header avec profil */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Bienvenue</Text>
            <Text style={styles.email}>{user?.email || 'utilisateur'}</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.notificationButton}>
              <Bell size={24} color="#007AFF" />
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>2</Text>
              </View>
            </TouchableOpacity>
            <View style={styles.profileCircle}>
              <Text style={styles.initials}>{getInitials()}</Text>
            </View>
          </View>
        </View>

        {/* Cartes */}
        <View style={styles.cardsContainer}>
          {/* Carte 1 - Production */}
          <View style={[styles.card, styles.cardBlue]}>
            <View style={styles.cardHeader}>
              <Sun size={24} color="#fff" />
              <Text style={styles.cardTitle}>Production</Text>
            </View>
            <Text style={styles.cardValue}>2.5 kW</Text>
            <Text style={styles.cardSubtitle}>Aujourd'hui</Text>
          </View>

          {/* Carte 2 - Consommation */}
          <View style={[styles.card, styles.cardGreen]}>
            <View style={styles.cardHeader}>
              <Zap size={24} color="#fff" />
              <Text style={styles.cardTitle}>Consommation</Text>
            </View>
            <Text style={styles.cardValue}>1.8 kW</Text>
            <Text style={styles.cardSubtitle}>Aujourd'hui</Text>
          </View>

          {/* Carte 3 - Rendement */}
          <View style={[styles.card, styles.cardOrange]}>
            <View style={styles.cardHeader}>
              <BarChart3 size={24} color="#fff" />
              <Text style={styles.cardTitle}>Rendement</Text>
            </View>
            <Text style={styles.cardValue}>92%</Text>
            <Text style={styles.cardSubtitle}>Efficacité</Text>
          </View>

          {/* Carte 4 - Système */}
          <View style={[styles.card, styles.cardPurple]}>
            <View style={styles.cardHeader}>
              <Cpu size={24} color="#fff" />
              <Text style={styles.cardTitle}>Système</Text>
            </View>
            <Text style={styles.cardValue}>OK</Text>
            <Text style={styles.cardSubtitle}>Tous les capteurs</Text>
          </View>
        </View>

        {/* Bouton Nettoyage */}
        <TouchableOpacity
          style={[styles.cleanupButton, isLoading && styles.cleanupButtonDisabled]}
          onPress={handleManualCleanup}
          disabled={isLoading}>
          <View style={styles.cleanupButtonContent}>
            <Rocket size={20} color="#fff" />
            <Text style={styles.cleanupButtonText}>
              {isLoading ? 'Nettoyage en cours...' : 'Déclencher Nettoyage'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Bouton Déconnexion */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Se déconnecter</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationButton: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#666',
  },
  profileCircle: {
    width: 40,
    height: 40,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  cardsContainer: {
    marginBottom: 24,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardBlue: {
    backgroundColor: '#007AFF',
  },
  cardGreen: {
    backgroundColor: '#34C759',
  },
  cardOrange: {
    backgroundColor: '#FF9500',
  },
  cardPurple: {
    backgroundColor: '#AF52DE',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  cleanupButton: {
    backgroundColor: '#5AC8FA',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  cleanupButtonDisabled: {
    opacity: 0.6,
  },
  cleanupButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cleanupButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginBottom: 24,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HomeScreen;

