import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function WelcomeSplash({ onFinish, duration = 2500 }) {
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY = useRef(new Animated.Value(20)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, friction: 5, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(textY, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(progress, {
          toValue: 1,
          duration: duration - 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false, // width tidak bisa native driver
        }),
      ]),
      Animated.timing(screenOpacity, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start(() => onFinish && onFinish());
  }, []);

  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      <LinearGradient colors={['#0F172A', '#1E3A8A']} style={StyleSheet.absoluteFill} />

      <Animated.View
        style={[styles.logo, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}
      >
        <Text style={styles.logoEmoji}>📢</Text>
      </Animated.View>

      <Animated.View
        style={{ opacity: textOpacity, transform: [{ translateY: textY }], alignItems: 'center' }}
      >
        <Text style={styles.title}>Aduan Warga</Text>
        <Text style={styles.subtitle}>Suaramu, perubahan kita</Text>
      </Animated.View>

      <View style={styles.barBg}>
        <Animated.View style={[styles.barFill, { width: barWidth }]} />
      </View>
      <Text style={styles.loading}>Memuat...</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  logoEmoji: { fontSize: 56 },
  title: { color: '#fff', fontSize: 30, fontWeight: '800', letterSpacing: 0.5 },
  subtitle: { color: '#BFDBFE', fontSize: 14, marginTop: 6 },
  barBg: {
    width: 180,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginTop: 40,
    overflow: 'hidden',
  },
  barFill: { height: 6, borderRadius: 3, backgroundColor: '#60A5FA' },
  loading: { color: '#93C5FD', fontSize: 12, marginTop: 10 },
});