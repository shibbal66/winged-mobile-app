import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { Colors } from '@/constants/theme'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import React from 'react'
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function OnboardingHome() {
  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.content}>
        <View style={styles.logoContainer}>
          <Image 
            source={require('@/assets/images/logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <ThemedText style={styles.text}>
        by tapping “let’s go,”you acknowledge that you have read the privacy policy and agree to the terms of service
        </ThemedText>

        <TouchableOpacity style={styles.button} onPress={() => router.push('/onboarding/recording')}>
          <LinearGradient
            colors={['#b8a9fd', '#a7f7f1']}
            style={styles.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.buttonContent}>
            <Image source={require('@/assets/images/tick.png')} resizeMode="contain" />
              <ThemedText style={styles.buttonText}>LET'S GO</ThemedText>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </ThemedView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },        
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 240,
    height: 240,
    marginBottom: 100,
  },
  text: {
    fontSize: 15,
    textAlign: 'center',
    color: Colors.dark.text,
    paddingHorizontal: 20,
    lineHeight: 20,
    marginTop: 50,
  },
  button: {
    marginTop: 20,
    width: '40%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 12,
  },
})


