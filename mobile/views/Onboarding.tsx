import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ImageBackground, Dimensions } from 'react-native';
import { useDatabase } from '../context/DatabaseContext';
import { Sparkles, Image, ShieldCheck, ArrowRight } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface Slide {
  title: string;
  description: string;
  image: string;
  icon: (color: string, size: number) => React.ReactNode;
}

export const Onboarding: React.FC = () => {
  const { completeOnboarding } = useDatabase();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: Slide[] = [
    {
      title: 'Curated Architectural Furniture',
      description: 'Discover handcrafted furniture tailored for modern living. We combine minimalist materials and ergonomic engineering to bring warmth to your interiors.',
      image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
      icon: (color, size) => <Sparkles color={color} size={size} />
    },
    {
      title: 'Interactive Room Visualizer',
      description: 'No more guessing dimensions. Upload a photo of your own room and place, scale, or rotate furniture pieces on the screen to view them in real-time.',
      image: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=800&q=80',
      icon: (color, size) => <Image color={color} size={size} />
    },
    {
      title: 'Role-Based Authentication',
      description: 'Unlock custom catalogs and order management as a customer, or log in as an admin to control listings and view operation logs securely.',
      image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
      icon: (color, size) => <ShieldCheck color={color} size={size} />
    }
  ];

  const handleNext = async () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      await completeOnboarding();
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: slides[currentSlide].image }}
        style={styles.imageBackground}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          {/* Skip Button */}
          <TouchableOpacity 
            style={styles.skipButton} 
            onPress={completeOnboarding}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>

          {/* Bottom Card */}
          <View style={styles.card}>
            <View style={styles.iconContainer}>
              {slides[currentSlide].icon('#C5A880', 24)}
            </View>

            <Text style={styles.stepText}>
              Step {currentSlide + 1} of {slides.length}
            </Text>

            <Text style={styles.title}>
              {slides[currentSlide].title}
            </Text>

            <Text style={styles.description}>
              {slides[currentSlide].description}
            </Text>

            {/* Pagination Dots */}
            <View style={styles.dotsContainer}>
              {slides.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === currentSlide ? styles.activeDot : null
                  ]}
                />
              ))}
            </View>

            {/* Navigation buttons */}
            <View style={styles.buttonRow}>
              {currentSlide > 0 ? (
                <TouchableOpacity
                  style={[styles.btn, styles.btnSecondary]}
                  onPress={() => setCurrentSlide(prev => prev - 1)}
                >
                  <Text style={styles.btnSecondaryText}>Back</Text>
                </TouchableOpacity>
              ) : (
                <View style={{ flex: 1 }} />
              )}

              <TouchableOpacity
                style={[styles.btn, styles.btnPrimary]}
                onPress={handleNext}
              >
                <Text style={styles.btnPrimaryText}>
                  {currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}
                </Text>
                {currentSlide < slides.length - 1 && (
                  <ArrowRight color="#0A0A0A" size={16} style={{ marginLeft: 6 }} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  imageBackground: {
    width: width,
    height: height,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 10, 0.7)',
    justifyContent: 'flex-end',
    padding: 24,
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 24,
    zIndex: 10,
    padding: 8,
  },
  skipText: {
    color: '#A0A0A0',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  card: {
    backgroundColor: 'rgba(21, 20, 20, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 32,
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 8,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(197, 168, 128, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  stepText: {
    fontSize: 11,
    color: '#C5A880',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5F5F0',
    lineHeight: 30,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#A0A0A0',
    lineHeight: 22,
    marginBottom: 24,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    marginRight: 8,
  },
  activeDot: {
    width: 24,
    backgroundColor: '#C5A880',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  btn: {
    height: 44,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  btnPrimary: {
    backgroundColor: '#C5A880',
  },
  btnPrimaryText: {
    color: '#0A0A0A',
    fontWeight: '600',
    fontSize: 14,
  },
  btnSecondary: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  btnSecondaryText: {
    color: '#F5F5F0',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default Onboarding;
