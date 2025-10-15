import { Colors } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as Linking from 'expo-linking';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, AppState, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { AnimatedOrb } from './animated-orb';
import { PermissionDeniedModal } from './permission-denied-modal';
import { ThemedText } from './themed-text';

interface AudioRecorderProps {
  onPermissionGranted?: () => void;
  onPermissionDenied?: () => void;
}

export function AudioRecorder({ onPermissionGranted, onPermissionDenied }: AudioRecorderProps) {

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [meterValue, setMeterValue] = useState(0);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [canRequestPermission, setCanRequestPermission] = useState(true);

  const recording = useRef<Audio.Recording | null>(null);
  const meterInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  
  const backgroundColor = useThemeColor({}, 'background');
  const isMeteringSupported = Platform.OS !== 'web';
  const METER_POLL_INTERVAL_MS = 50;
  const SIMULATED_POLL_INTERVAL_MS = 100;

  type PermissionStatus = 'granted' | 'denied' | 'undetermined' | undefined;

  const applyPermissionStatus = (status: PermissionStatus, canAskAgain?: boolean) => {
    if (status === 'granted') {
      setHasPermission(true);
      setShowPermissionModal(false);
      setCanRequestPermission(true);
      onPermissionGranted?.();
      return;
    }
    setHasPermission(false);
    setCanRequestPermission(Boolean(canAskAgain));
    if (status === 'denied') {
      setShowPermissionModal(true);
    }
    onPermissionDenied?.();
  };

  useEffect(() => {
    requestMicrophonePermission();
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        refreshPermissionStatus();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription?.remove();
    };
  }, []);

  const refreshPermissionStatus = async () => {
    try {
      const { status, canAskAgain } = await Audio.getPermissionsAsync();
      applyPermissionStatus(status, canAskAgain);
    } catch (error) {
      console.error('Error checking permission status:', error);
    }
  };

  const requestMicrophonePermission = async () => {
    try {
      const { status, canAskAgain } = await Audio.requestPermissionsAsync();
      applyPermissionStatus(status, canAskAgain);
    } catch (error) {
      console.error('Error requesting permissions:', error);
      setHasPermission(false);
      setCanRequestPermission(false);
      setShowPermissionModal(true);
      onPermissionDenied?.();
    }
  };

  const requestPermissionsAgain = async () => {
    if (!canRequestPermission) {
      openAppSettings();
      return;
    }
    await requestMicrophonePermission();
  };

  const openAppSettings = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  };

  const startRecording = async () => {
    if (!hasPermission) {
      setShowPermissionModal(true);
      return;
    }
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      const recordingOptions: Audio.RecordingOptions = {
        android: {
          extension: '.m4a',
          outputFormat: Audio.AndroidOutputFormat.MPEG_4,
          audioEncoder: Audio.AndroidAudioEncoder.AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
          audioQuality: Audio.IOSAudioQuality.HIGH,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/webm',
          bitsPerSecond: 128000,
        },
        isMeteringEnabled: isMeteringSupported,
      };

      const { recording: newRecording } = await Audio.Recording.createAsync(recordingOptions);
      recording.current = newRecording;
      setIsRecording(true);

      if (isMeteringSupported) {
        startMeterMonitoring();
      } else {
        startSimulatedMetering();
      }
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start recording. Please try again.');
    }
  };

  const stopRecording = async () => {
    if (!recording.current) return;

    try {
      setIsRecording(false);
      stopMeterMonitoring();
      await recording.current.stopAndUnloadAsync();
      setMeterValue(0);
    } catch (error) {
      console.error('Failed to stop recording:', error);
      setMeterValue(0);
    } finally {
      if (recording.current) {
        recording.current = null;
      }
    }
  };

  const startMeterMonitoring = () => {
    meterInterval.current = setInterval(async () => {
      if (recording.current) {
        try {
          const status = await recording.current.getStatusAsync();
          if (status.isRecording && status.metering !== undefined) {
            const normalizedMeter = Math.max(0, Math.min(1, (status.metering + 60) / 60));
            setMeterValue(normalizedMeter);
          }
        } catch (error) {
          console.error('Error reading meter:', error);
        }
      }
    }, METER_POLL_INTERVAL_MS);
  };

  const startSimulatedMetering = () => {
    let simulatedValue = 0;
    let direction = 1;
    
    meterInterval.current = setInterval(() => {
      simulatedValue += direction * 0.02;
      if (simulatedValue >= 1) {
        simulatedValue = 1;
        direction = -1;
      } else if (simulatedValue <= 0) {
        simulatedValue = 0;
        direction = 1;
      }
      setMeterValue(simulatedValue);
    }, SIMULATED_POLL_INTERVAL_MS);
  };

  const stopMeterMonitoring = () => {
    if (meterInterval.current) {
      clearInterval(meterInterval.current);
      meterInterval.current = null;
    }
  };

  const handleRequestPermissionAgain = () => {
    setShowPermissionModal(false);
    requestPermissionsAgain();
  };

  const handleCloseModal = () => {
    setShowPermissionModal(false);
  };

  useEffect(() => {
    return () => {
      stopMeterMonitoring();
      if (recording.current) {
        try {
          recording.current.stopAndUnloadAsync();
        } catch (error) {
          console.log('Recording already unloaded or error during cleanup:', error);
        } finally {
          if (recording.current) {
            recording.current = null;
          }
        }
      }
    };
  }, []);

  return (
    <View style={[styles.container, { backgroundColor }]}>
        <ThemedText style={styles.text}>
           You’re training your agent
        </ThemedText>
      <View style={styles.content}>
    
        <AnimatedOrb
          meterValue={meterValue}
          isActive={isRecording}
        />
        
       
      </View>
      <View style={styles.controls}>
          {hasPermission ? (
            <TouchableOpacity
              style={[styles.button, isRecording ? styles.stopButton : styles.startButton]}
              onPress={isRecording ? stopRecording : startRecording}
            >
              <Ionicons 
                name={isRecording ? 'close' : 'mic'} 
                size={32} 
                color="#FFFFFF" 
              />
            </TouchableOpacity>
          ) : hasPermission === false ? (
            <TouchableOpacity
              style={[styles.button, styles.permissionButton]}
              onPress={() => setShowPermissionModal(true)}
            >
              <Ionicons 
                name="mic-outline" 
                size={32} 
                color="#FFFFFF" 
              />
            </TouchableOpacity>
          ) : (
            <View style={styles.loadingContainer}>
              <Ionicons 
                name="mic-outline" 
                size={32} 
                color="#666666" 
              />
              
            </View>
          )}
        </View>

        <PermissionDeniedModal
          visible={showPermissionModal}
          onRequestAgain={handleRequestPermissionAgain}
          onClose={handleCloseModal}
          canRequestPermission={canRequestPermission}
        />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 80,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
    color: Colors.light.text,
  },

  controls: {
    marginTop: 40,
    alignItems: 'center',
  },
  button: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButton: {
    backgroundColor: 'grey'
  },
  stopButton: {
    backgroundColor: '#1F1F1F',
  },
  permissionButton: {
    backgroundColor: '#2196F3', 
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});