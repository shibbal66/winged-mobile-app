import { useThemeColor } from '@/hooks/use-theme-color';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Dimensions,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface PermissionDeniedModalProps {
  visible: boolean;
  onRequestAgain: () => void;
  onClose: () => void;
  canRequestPermission?: boolean;
}

export function PermissionDeniedModal({ visible, onRequestAgain, onClose, canRequestPermission = true }: PermissionDeniedModalProps) {
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const borderColor = '#E0E0E0';
  const primaryColor = useThemeColor({}, 'tint');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        <View style={[styles.modal, { backgroundColor, borderColor }]}>
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Ionicons 
                name="mic-off" 
                size={48} 
                color="#F44336" 
              />
            </View>
            
            <Text style={[styles.title, { color: textColor }]}>
              {canRequestPermission ? 'Microphone Permission Denied' : 'Permission Required'}
            </Text>
            
            <Text style={[styles.description, { color: textColor }]}>
              {canRequestPermission 
                ? 'You need to grant microphone permission to record audio and train your agent. Without this permission, recording is not possible.'
                : 'Microphone permission has been permanently denied. Please go to your device settings to enable microphone access for this app.'
              }
            </Text>
            
            <View style={styles.features}>
              {canRequestPermission ? (
                <>
                  <Text style={[styles.feature, { color: textColor }]}>
                    • Grant permission to start recording
                  </Text>
                  <Text style={[styles.feature, { color: textColor }]}>
                    • Your audio stays on your device
                  </Text>
                  <Text style={[styles.feature, { color: textColor }]}>
                    • No data is transmitted anywhere
                  </Text>
                </>
              ) : (
                <>
                  <Text style={[styles.feature, { color: textColor }]}>
                    • Go to Settings → Privacy & Security → Microphone
                  </Text>
                  <Text style={[styles.feature, { color: textColor }]}>
                    • Enable microphone access for this app
                  </Text>
                  <Text style={[styles.feature, { color: textColor }]}>
                    • Return to the app to start recording
                  </Text>
                </>
              )}
            </View>
          </View>
          
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.closeButton, { borderColor }]}
              onPress={onClose}
            >
              <Text style={[styles.buttonText, { color: textColor }]}>
                Close
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.requestButton, { backgroundColor: primaryColor }]}
              onPress={onRequestAgain}
            >
              <Ionicons 
                name={canRequestPermission ? "mic" : "settings"} 
                size={20} 
                color="#FFFFFF" 
                style={styles.buttonIcon}
              />
              <Text style={[styles.buttonText, styles.requestButtonText]}>
                {canRequestPermission ? 'Grant Permission' : 'Open Settings'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    width: width - 40,
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  features: {
    marginBottom: 8,
    alignSelf: 'stretch',
  },
  feature: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
    textAlign: 'left',
  },
  buttons: {
    flexDirection: 'row',
    padding: 16,
    paddingTop: 0,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  closeButton: {
    borderWidth: 1,
  },
  requestButton: {
    // backgroundColor will be set dynamically
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  requestButtonText: {
    color: '#FFFFFF',
  },
  buttonIcon: {
    marginRight: 8,
  },
});
