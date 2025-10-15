import { AudioRecorder } from '@/components/audio-recorder';
import { ThemedView } from '@/components/themed-view';
import React from 'react';
import { StyleSheet } from 'react-native';

export default function RecordingScreen() {
  return (
    <ThemedView style={styles.container}>
      <AudioRecorder
        onPermissionGranted={() => console.log('Permission granted')}
        onPermissionDenied={() => console.log('Permission denied')}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },        
});


