import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Animated, 
  Dimensions,
  StatusBar 
} from 'react-native';
import Svg, { 
  Polygon, 
  Circle, 
  Path, 
  LinearGradient as SvgLinearGradient, 
  Defs, 
  Stop 
} from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

const { width, height } = Dimensions.get('window');

type RootStackParamList = {
  LearnAndPlay: undefined;
  Home: undefined;
};

type LearnAndPlayScreenNavigationProp = StackNavigationProp<RootStackParamList, 'LearnAndPlay'>;

// Enhanced Animated Hexagon Component
const AnimatedHexagon = ({ label, color, style, delay = 0, onPress }) => {
  const scaleAnim = new Animated.Value(0);
  const floatAnim = new Animated.Value(0);
  const glowAnim = new Animated.Value(0);
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Floating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2000 + delay,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000 + delay,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const handlePress = () => {
    setIsPressed(true);
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1.05,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    
    setTimeout(() => setIsPressed(false), 350);
    if (onPress) onPress();
  };

  return (
    <Animated.View 
      style={[
        styles.hexagonContainer, 
        style,
        {
          transform: [
            { scale: scaleAnim },
            { translateY: translateY }
          ]
        }
      ]}
    >
      {/* Glow effect background */}
      <Animated.View 
        style={[
          styles.hexagonGlow,
          {
            opacity: glowOpacity,
            shadowColor: color,
          }
        ]}
      />
      <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
        <Svg height="120" width="120" viewBox="0 0 120 120">
          <Defs>
            <SvgLinearGradient id={`grad-${label}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={color} stopOpacity="1" />
              <Stop offset="100%" stopColor={color} stopOpacity="0.7" />
            </SvgLinearGradient>
          </Defs>
          <Polygon
            points="60,15 100,35 100,75 60,95 20,75 20,35"
            fill={`url(#grad-${label})`}
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="2"
            filter="drop-shadow(0 4px 8px rgba(0,0,0,0.2))"
          />
          {/* Inner glow effect */}
          <Polygon
            points="60,25 90,40 90,70 60,85 30,70 30,40"
            fill="none"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1"
          />
        </Svg>
        <View style={styles.hexagonTextContainer}>
          <Text style={[styles.hexagonText, isPressed && styles.hexagonTextPressed]}>
            {label}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Modern Logo Component
const ModernLogo = () => {
  const rotateAnim = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.logoContainer}>
      <Animated.View style={[styles.logoWrapper, { transform: [{ rotate }] }]}>
        <Svg width="60" height="60" viewBox="0 0 60 60">
          <Defs>
            <SvgLinearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FF6B6B" stopOpacity="1" />
              <Stop offset="50%" stopColor="#4ECDC4" stopOpacity="1" />
              <Stop offset="100%" stopColor="#45B7D1" stopOpacity="1" />
            </SvgLinearGradient>
          </Defs>
          <Circle cx="30" cy="30" r="25" fill="url(#logoGrad)" />
          <Circle cx="30" cy="30" r="15" fill="rgba(255,255,255,0.2)" />
          <Circle cx="30" cy="30" r="8" fill="white" />
        </Svg>
      </Animated.View>
    </View>
  );
};

// Enhanced HIVE Title Component
const AnimatedTitle = () => {
  const scaleAnim = new Animated.Value(0);
  const glowAnim = new Animated.Value(0);
  const letterAnims = Array.from({ length: 4 }, () => new Animated.Value(0));

  useEffect(() => {
    // Initial scale animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 80,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Staggered letter animations
    Animated.stagger(150, 
      letterAnims.map(anim =>
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: 1,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 800,
              useNativeDriver: true,
            }),
          ])
        )
      )
    ).start();
  }, []);

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  const letters = ['H', 'I', 'V', 'E'];

  return (
    <Animated.View style={[styles.titleContainer, { transform: [{ scale: scaleAnim }] }]}>
      {/* Glow effect */}
      <Animated.View 
        style={[
          styles.titleGlow,
          {
            opacity: glowOpacity,
          }
        ]}
      />
      <View style={styles.titleLetters}>
        {letters.map((letter, index) => {
          const letterScale = letterAnims[index].interpolate({
            inputRange: [0, 1],
            outputRange: [1, 1.2],
          });
          
          return (
            <Animated.Text
              key={index}
              style={[
                styles.titleLetter,
                {
                  transform: [{ scale: letterScale }],
                }
              ]}
            >
              {letter}
            </Animated.Text>
          );
        })}
      </View>
    </Animated.View>
  );
};

// Enhanced Play Button
const PlayButton = ({ onPress }) => {
  const [isPressed, setIsPressed] = useState(false);
  const scaleAnim = new Animated.Value(1);
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handlePress = () => {
    setIsPressed(true);
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    
    setTimeout(() => setIsPressed(false), 200);
    if (onPress) onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: Animated.multiply(scaleAnim, pulseAnim) }] }}>
      <TouchableOpacity
        style={[styles.playButton, isPressed && styles.playButtonPressed]}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        <View style={styles.playIconContainer}>
          <Svg width="30" height="30" viewBox="0 0 30 30">
            <Path
              d="M8 5v20l15-10z"
              fill="white"
              stroke="none"
            />
          </Svg>
        </View>
        <Text style={styles.playButtonText}>Start Adventure</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Floating Particles Background
const FloatingParticles = () => {
  const particles = Array.from({ length: 8 }, (_, i) => {
    const animValue = new Animated.Value(0);
    
    useEffect(() => {
      Animated.loop(
        Animated.timing(animValue, {
          toValue: 1,
          duration: 3000 + i * 500,
          useNativeDriver: true,
        })
      ).start();
    }, []);

    const translateY = animValue.interpolate({
      inputRange: [0, 1],
      outputRange: [height, -100],
    });

    const opacity = animValue.interpolate({
      inputRange: [0, 0.1, 0.9, 1],
      outputRange: [0, 1, 1, 0],
    });

    return (
      <Animated.View
        key={i}
        style={[
          styles.particle,
          {
            left: Math.random() * width,
            transform: [{ translateY }],
            opacity,
          },
        ]}
      />
    );
  });

  return <View style={styles.particlesContainer}>{particles}</View>;
};

const LearnAndPlayScreen: React.FC = () => {
  const navigation = useNavigation<LearnAndPlayScreenNavigationProp>();
  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(50);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePlayPress = () => {
    navigation.navigate('Home');
  };

  const handleHexagonPress = (label: string) => {
    console.log(`${label} hexagon pressed`);
    // Add navigation or modal logic here
  };

  const topics = [
    { label: 'AI', color: '#FF6B6B', delay: 100 },
    { label: 'Robotics', color: '#4ECDC4', delay: 200 },
    { label: 'IoT', color: '#45B7D1', delay: 300 },
    { label: 'Sensors', color: '#96CEB4', delay: 400 },
    { label: 'Coding', color: '#FFEAA7', delay: 500 },
    { label: 'Future', color: '#DDA0DD', delay: 600 },
  ];

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      <View style={styles.container}>
        {/* Gradient Background */}
        <View style={styles.gradientBackground} />
        
        {/* Floating Particles */}
        <FloatingParticles />
        
        {/* Header */}
        <ModernLogo />
        
        {/* Main Content */}
        <Animated.View 
          style={[
            styles.mainContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <AnimatedTitle />
          <Text style={styles.subtitle}>The future of technology awaits!</Text>
          
          <PlayButton onPress={handlePlayPress} />
        </Animated.View>

        {/* Topic Hexagons */}
        <View style={styles.hexagonGrid}>
          {topics.map((topic, index) => (
            <AnimatedHexagon
              key={topic.label}
              label={topic.label}
              color={topic.color}
              delay={topic.delay}
              style={styles[`hex${index + 1}`]}
              onPress={() => handleHexagonPress(topic.label)}
            />
          ))}
        </View>

        {/* Decorative Elements */}
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        <View style={styles.decorativeCircle3} />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    overflow: 'hidden',
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#16213E',
    opacity: 0.8,
  },
  particlesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 2,
  },
  logoContainer: {
    position: 'absolute',
    top: 60,
    left: 30,
    zIndex: 10,
  },
  logoWrapper: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  titleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    paddingVertical: 10,
  },
  titleGlow: {
    position: 'absolute',
    width: 300,
    height: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 50,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 25,
    elevation: 20,
  },
  titleLetters: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 90,
  },
  titleLetter: {
    fontSize: 72,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
    letterSpacing: 6,
    marginHorizontal: 3,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 50,
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingVertical: 18,
    paddingHorizontal: 35,
    borderRadius: 50,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  playButtonPressed: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
  },
  playIconContainer: {
    marginRight: 12,
  },
  playButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  hexagonGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  hexagonContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hexagonGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 10,
  },
  hexagonTextContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
  hexagonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 13,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    lineHeight: 16,
  },
  hexagonTextPressed: {
    transform: [{ scale: 0.95 }],
  },
  // Hexagon positions
  hex1: { top: '20%', left: '10%' },
  hex2: { top: '35%', left: '5%' },
  hex3: { top: '55%', left: '15%' },
  hex4: { top: '15%', right: '8%' },
  hex5: { top: '40%', right: '10%' },
  hex6: { top: '60%', right: '5%' },
  
  // Decorative elements
  decorativeCircle1: {
    position: 'absolute',
    top: '10%',
    right: '20%',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 107, 0.3)',
  },
  decorativeCircle2: {
    position: 'absolute',
    bottom: '15%',
    left: '15%',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(78, 205, 196, 0.3)',
  },
  decorativeCircle3: {
    position: 'absolute',
    top: '70%',
    right: '25%',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(69, 183, 209, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(69, 183, 209, 0.3)',
  },
});

export default LearnAndPlayScreen;