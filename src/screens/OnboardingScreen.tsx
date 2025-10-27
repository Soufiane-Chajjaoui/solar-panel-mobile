import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../navigation/types';
import { Sun, BarChart3, Zap, Cpu, ChevronLeft, ChevronRight } from 'lucide-react-native';

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

interface OnboardingSlide {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  lightColor: string;
}

const slides: OnboardingSlide[] = [
  {
    id: 1,
    title: 'Bienvenue',
    description: 'Gérez vos panneaux solaires intelligemment avec notre application',
    icon: <Sun size={60} color="#FFFFFF" strokeWidth={1.5} />,
    color: '#FFD700',
    lightColor: '#FFF9E6',
  },
  {
    id: 2,
    title: 'Surveillance en Temps Réel',
    description: 'Suivez les performances de vos panneaux solaires en direct',
    icon: <BarChart3 size={60} color="#FFFFFF" strokeWidth={1.5} />,
    color: '#4CAF50',
    lightColor: '#E8F5E9',
  },
  {
    id: 3,
    title: 'Nettoyage Automatisé',
    description: 'Planifiez et automatisez le nettoyage de vos panneaux',
    icon: <Cpu size={60} color="#FFFFFF" strokeWidth={1.5} />,
    color: '#2196F3',
    lightColor: '#E3F2FD',
  },
  {
    id: 4,
    title: 'Optimisation Énergétique',
    description: 'Maximisez votre production d\'énergie solaire',
    icon: <Zap size={60} color="#FFFFFF" strokeWidth={1.5} />,
    color: '#FF9800',
    lightColor: '#FFF3E0',
  },
];

export const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleSkip = () => {
    navigation.replace('Login');
  };

  const handleGetStarted = () => {
    navigation.replace('Register');
  };

  const slide = slides[currentSlide];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={[styles.gradientBackground, { backgroundColor: slide.lightColor }]}>
        <View style={styles.content}>
          {/* Header avec Skip */}
          <View style={styles.header}>
            <TouchableOpacity 
              onPress={handleSkip}
              style={styles.skipButtonContainer}
            >
              <Text style={[styles.skipButton, { color: slide.color }]}>
                Passer
              </Text>
            </TouchableOpacity>
          </View>

          {/* Slide Content */}
          <View style={styles.slideContainer}>
            <View style={styles.slide}>
              {/* Icon avec background */}
              <View style={styles.iconWrapper}>
                <View
                  style={[styles.iconGradient, { backgroundColor: slide.color }]}
                >
                  {slide.icon}
                </View>
              </View>

              {/* Title */}
              <Text style={styles.title}>{slide.title}</Text>

              {/* Description */}
              <Text style={styles.description}>{slide.description}</Text>

              {/* Illustration avec shadow */}
              <View style={styles.illustrationContainer}>
                <View
                  style={[styles.illustration, { backgroundColor: slide.color + '50' }]}
                >
                  <View style={styles.illustrationPattern}>
                    {[...Array(9)].map((_, i) => (
                      <View
                        key={i}
                        style={[
                          styles.patternDot,
                          { backgroundColor: '#FFFFFF' + (30 + i * 5).toString(16) }
                        ]}
                      />
                    ))}
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Dots Indicator */}
          <View style={styles.dotsContainer}>
            {slides.map((_, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setCurrentSlide(index)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        index === currentSlide ? slide.color : '#E0E0E0',
                      width: index === currentSlide ? 32 : 8,
                    },
                  ]}
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* Navigation Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.button,
                styles.secondaryButton,
                currentSlide === 0 && styles.buttonDisabled,
              ]}
              onPress={handlePrevious}
              disabled={currentSlide === 0}
              activeOpacity={0.8}
            >
              <View style={styles.buttonContent}>
                <ChevronLeft size={18} color="#333" />
                <Text style={styles.secondaryButtonText}>Précédent</Text>
              </View>
            </TouchableOpacity>

            {currentSlide === slides.length - 1 ? (
              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                onPress={handleGetStarted}
                activeOpacity={0.8}
              >
                <View style={[styles.buttonGradient, { backgroundColor: slide.color }]}>
                  <Text style={styles.primaryButtonText}>Commencer</Text>
                </View>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                onPress={handleNext}
                activeOpacity={0.8}
              >
                <View style={[styles.buttonGradient, { backgroundColor: slide.color }]}>
                  <View style={styles.buttonContent}>
                    <Text style={styles.primaryButtonText}>Suivant</Text>
                    <ChevronRight size={18} color="#FFFFFF" />
                  </View>
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Slide Counter stylisé */}
          <View style={styles.counterContainer}>
            <View style={[styles.counterBadge, { borderColor: slide.color }]}>
              <Text style={[styles.counter, { color: slide.color }]}>
                {currentSlide + 1} / {slides.length}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  gradientBackground: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingBottom: 10
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  skipButtonContainer: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  skipButton: {
    fontSize: 15,
    fontWeight: '600',
  },
  slideContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  iconWrapper: {
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  iconGradient: {
    width: 120,
    height: 120,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 17,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 26,
    paddingHorizontal: 10,
  },
  illustrationContainer: {
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  illustration: {
    width: 240,
    height: 240,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  illustrationPattern: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 120,
    height: 120,
    justifyContent: 'space-between',
    alignContent: 'space-between',
  },
  patternDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 10,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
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
    flex: 1.2,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  secondaryButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  secondaryButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  counterContainer: {
    alignItems: 'center',
    paddingBottom: 12,
  },
  counterBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.5,
    backgroundColor: '#FFFFFF',
  },
  counter: {
    fontSize: 14,
    fontWeight: '600',
  },
});