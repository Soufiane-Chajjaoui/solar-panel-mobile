import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../contexts/AuthContext';
import {logger, Modules} from '../utils/logger';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {AuthStackParamList} from '../navigation/types';
import { ArrowLeft, UserPlus, User, Mail, Lock, CheckCircle, Eye, EyeOff } from 'lucide-react-native';

type RegisterScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'Register'
>;

interface Props {
  navigation: RegisterScreenNavigationProp;
}

const RegisterScreen: React.FC<Props> = ({navigation}) => {
  const {register} = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Mêmes couleurs que le LoginScreen
  const primaryColor = '#4CAF50';
  const lightColor = '#E8F5E9';

  const handleRegister = async () => {
    logger.debug(Modules.AUTH, 'Tentative d\'inscription', {
      email,
      firstName,
      lastName,
    });

    // Validation
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      logger.warn(Modules.AUTH, 'Champs manquants');
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (password.length < 6) {
      logger.warn(Modules.AUTH, 'Mot de passe trop court');
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (password !== confirmPassword) {
      logger.warn(Modules.AUTH, 'Les mots de passe ne correspondent pas');
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    // Validation email basique
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      logger.warn(Modules.AUTH, 'Email invalide', { email });
      Alert.alert('Erreur', 'Veuillez entrer une adresse email valide');
      return;
    }

    setIsLoading(true);
    try {
      logger.info(Modules.AUTH, 'Envoi de la requête d\'inscription');
      await register({
        first_name: firstName,
        last_name: lastName,
        email,
        password,
      });
      logger.info(Modules.AUTH, 'Inscription réussie');
      Alert.alert('Succès', 'Compte créé avec succès. Veuillez vous connecter.');
      navigation.navigate('Login');
    } catch (error: any) {
      logger.error(Modules.AUTH, 'Erreur lors de l\'inscription', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });

      // Messages d'erreur détaillés
      let errorMessage = 'Une erreur est survenue';
      if (error.response?.status === 400) {
        errorMessage = 'Cet email est déjà enregistré';
      } else if (error.response?.status === 422) {
        errorMessage = 'Données invalides. Vérifiez vos informations';
      } else if (error.message === 'Network Error') {
        errorMessage = 'Erreur de connexion. Vérifiez votre connexion internet et l\'URL de l\'API';
      } else if (error.code === 'ECONNREFUSED') {
        errorMessage = 'Impossible de se connecter à l\'API. Vérifiez que le serveur est en cours d\'exécution';
      }

      Alert.alert('Erreur d\'inscription', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={[styles.gradientBackground, { backgroundColor: lightColor }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            
            {/* Header avec retour */}
            <View style={styles.header}>
              <TouchableOpacity 
                onPress={() => navigation.goBack()}
                style={styles.backButtonContainer}
              >
                <ArrowLeft size={20} color={primaryColor} />
                <Text style={[styles.backButton, { color: primaryColor }]}>
                  Retour
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              {/* Icon avec background */}
              <View style={styles.iconWrapper}>
                <View style={[styles.iconGradient, { backgroundColor: primaryColor }]}>
                  <UserPlus size={50} color="#FFFFFF" />
                </View>
              </View>

              <Text style={styles.title}>Créer un compte</Text>
              <Text style={styles.subtitle}>
                Rejoignez la communauté Solar Panel
              </Text>

              <View style={styles.form}>
                <View style={styles.inputRow}>
                  <View style={[styles.inputContainer, styles.halfInput]}>
                    <View style={styles.labelContainer}>
                      <User size={16} color={primaryColor} />
                      <Text style={styles.label}>Prénom</Text>
                    </View>
                    <TextInput
                      style={styles.input}
                      placeholder="Prénom"
                      placeholderTextColor="#999"
                      value={firstName}
                      onChangeText={setFirstName}
                      autoCapitalize="words"
                      editable={!isLoading}
                    />
                  </View>

                  <View style={[styles.inputContainer, styles.halfInput]}>
                    <View style={styles.labelContainer}>
                      <User size={16} color={primaryColor} />
                      <Text style={styles.label}>Nom</Text>
                    </View>
                    <TextInput
                      style={styles.input}
                      placeholder="Nom"
                      placeholderTextColor="#999"
                      value={lastName}
                      onChangeText={setLastName}
                      autoCapitalize="words"
                      editable={!isLoading}
                    />
                  </View>
                </View>

                <View style={styles.inputContainer}>
                  <View style={styles.labelContainer}>
                    <Mail size={16} color={primaryColor} />
                    <Text style={styles.label}>Email</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="votre@email.com"
                    placeholderTextColor="#999"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    editable={!isLoading}
                  />
                  <Text style={styles.hint}>Adresse email valide</Text>
                </View>

                <View style={styles.inputContainer}>
                  <View style={styles.labelContainer}>
                    <Lock size={16} color={primaryColor} />
                    <Text style={styles.label}>Mot de passe</Text>
                  </View>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="••••••••"
                      placeholderTextColor="#999"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      editable={!isLoading}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeButton}
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <Eye size={20} color={primaryColor} />
                      ) : (
                        <EyeOff size={20} color="#999" />
                      )}
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.hint}>Minimum 6 caractères</Text>
                </View>

                <View style={styles.inputContainer}>
                  <View style={styles.labelContainer}>
                    <CheckCircle size={16} color={primaryColor} />
                    <Text style={styles.label}>Confirmer le mot de passe</Text>
                  </View>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="••••••••"
                      placeholderTextColor="#999"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                      editable={!isLoading}
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={styles.eyeButton}
                      disabled={isLoading}
                    >
                      {showConfirmPassword ? (
                        <Eye size={20} color={primaryColor} />
                      ) : (
                        <EyeOff size={20} color="#999" />
                      )}
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.hint}>Doit correspondre au mot de passe</Text>
                </View>

                <TouchableOpacity
                  style={[styles.button, styles.primaryButton, isLoading && styles.buttonDisabled]}
                  onPress={handleRegister}
                  disabled={isLoading}
                  activeOpacity={0.8}>
                  <View style={[styles.buttonGradient, { backgroundColor: primaryColor }]}>
                    {isLoading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <View style={styles.buttonContent}>
                        <Text style={styles.primaryButtonText}>Créer mon compte</Text>
                        <UserPlus size={20} color="#FFFFFF" />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>

                <View style={styles.footer}>
                  <Text style={styles.footerText}>Déjà un compte ? </Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Login')}
                    disabled={isLoading}>
                    <Text style={[styles.link, { color: primaryColor }]}>Se connecter</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  gradientBackground: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    alignSelf: 'flex-start',
    gap: 6,
  },
  backButton: {
    fontSize: 15,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingBottom: 20,
  },
  iconWrapper: {
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    alignSelf: 'center',
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 17,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  form: {
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  halfInput: {
    flex: 1,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1a1a1a',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#1a1a1a',
  },
  eyeButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 6,
    marginLeft: 4,
  },
  button: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 8,
  },
  buttonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryButton: {
    flex: 1,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    paddingVertical: 16,
  },
  footerText: {
    fontSize: 15,
    color: '#666',
  },
  link: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default RegisterScreen;