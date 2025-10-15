import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface AnimatedOrbProps {
  meterValue: number; 
  isActive: boolean;
}

export function AnimatedOrb({ meterValue, isActive }: AnimatedOrbProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.8);
  const pulseScale = useSharedValue(1);
  const gradientRotation = useSharedValue(0);
  const orbImage = require('@/assets/images/orb.png');

  useEffect(() => {
    if (isActive) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
      
      gradientRotation.value = withRepeat(
        withTiming(360, { duration: 8000, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 300 });
      gradientRotation.value = withTiming(0, { duration: 300 });
    }
  }, [isActive, pulseScale, gradientRotation]);

  useEffect(() => {
    if (isActive && meterValue > 0) {
      const targetScale = interpolate(meterValue, [0, 1], [1, 2.5]);
      scale.value = withTiming(targetScale, { 
        duration: 100,
        easing: Easing.out(Easing.quad)
      });
      const targetOpacity = interpolate(meterValue, [0, 1], [0.4, 0.9]);
      opacity.value = withTiming(targetOpacity, { duration: 100 });
    } else {
      scale.value = withTiming(1, { duration: 300 });
      opacity.value = withTiming(0.2, { duration: 300 });
    }
  }, [meterValue, isActive, scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value * pulseScale.value },
        { rotate: `${gradientRotation.value}deg` },
      ],
      opacity: opacity.value,
    };
  });

    const orbStyle = useAnimatedStyle(() => {
    const shadowRadius = interpolate(scale.value, [1, 2.5], [10, 30]);
    const shadowOpacity = interpolate(scale.value, [1, 2.5], [0.2, 0.6]);
    
    return {
      shadowRadius,
      shadowOpacity,
    };
  });

  const ripple1Style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value * 1.5 }],
    opacity: interpolate(meterValue, [0.3, 1], [0, 0.3]),
  }));

  const ripple2Style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value * 2 }],
    opacity: interpolate(meterValue, [0.5, 1], [0, 0.2]),
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.orbContainer, orbStyle]}>
        <Animated.Image
          source={orbImage}
          resizeMode="contain"
          style={[styles.orbImage, animatedStyle]}
        />
      </Animated.View>
      {isActive && meterValue > 0.3 && (
        <>
          <Animated.View
            style={[
              styles.ripple,
              {
                borderColor: 'rgba(138, 43, 226, 0.4)',
              },
              ripple1Style,
            ]}
          />
          <Animated.View
            style={[
              styles.ripple,
              {
                borderColor: 'rgba(0, 191, 255, 0.3)',
              },
              ripple2Style,
            ]}
          />
        </>
      )}
    </View>
  );
}

const { width } = Dimensions.get('window');
const orbSize = Math.min(width * 0.3, 150);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: orbSize * 2.5,
    height: orbSize * 2.5,
  },
  orbContainer: {
    position: 'relative',
    width: orbSize,
    height: orbSize,
  },
  orbImage: {
    width: orbSize,
    height: orbSize,
    borderRadius: orbSize / 2,
  },
  ripple: {
    position: 'absolute',
    width: orbSize,
    height: orbSize,
    borderRadius: orbSize / 2,
    borderWidth: 2,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowRadius: 10,
    shadowOpacity: 0.3,
    elevation: 6,
  },
});

