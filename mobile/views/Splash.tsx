import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated, ActivityIndicator } from 'react-native';
import { useDatabase } from '../context/DatabaseContext';

export const Splash: React.FC = () => {
  const { dismissSplash } = useDatabase();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        dismissSplash();
      });
    }, 2500);

    return () => clearTimeout(timer);
  }, [dismissSplash, fadeAnim]);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.glow} />

      <View style={styles.brandContainer}>
        <Text style={styles.title}>basta</Text>
        <Text style={styles.subtitle}>Curated Furniture Spaces</Text>
      </View>

      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color="#C5A880" />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  glow: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: 'rgba(197, 168, 128, 0.05)',
  },
  brandContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 64,
    fontWeight: '700',
    color: '#C5A880',
    letterSpacing: 6,
    textAlign: 'center',
    textShadowColor: 'rgba(197, 168, 128, 0.2)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  subtitle: {
    fontSize: 12,
    color: '#A0A0A0',
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginTop: 12,
    textAlign: 'center',
  },
  loaderContainer: {
    position: 'absolute',
    bottom: 80,
  },
});

export default Splash;
