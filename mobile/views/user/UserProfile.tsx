import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Image, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useDatabase } from '../../context/DatabaseContext';
import { User, Phone, MapPin, Save, ArrowLeft } from 'lucide-react-native';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80'
];

interface UserProfileProps {
  onNavigate: (view: string) => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ onNavigate, onShowNotification }) => {
  const { user, editProfile } = useDatabase();
  const [username, setUsername] = useState(user?.username || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [address, setAddress] = useState(user?.address || '');
  const [submitting, setSubmitting] = useState(false);
  const [showCustomAvatarInput, setShowCustomAvatarInput] = useState(false);

  if (!user) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.infoText}>Please log in to view your profile.</Text>
        <TouchableOpacity style={styles.loginBtn} onPress={() => onNavigate('login')}>
          <Text style={styles.loginBtnText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleSubmit = async () => {
    if (!username.trim()) {
      onShowNotification('Username cannot be empty!', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const { success, error } = await editProfile({
        username,
        avatar_url: avatarUrl,
        mobile,
        address
      });

      if (success) {
        onShowNotification('Profile updated successfully!', 'success');
      } else {
        onShowNotification(error || 'Failed to update profile', 'error');
      }
    } catch {
      onShowNotification('An unexpected error occurred.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate('home')}>
          <ArrowLeft color="#C5A880" size={18} />
          <Text style={styles.backText}>Back to Shop</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account Settings</Text>

          {/* Avatar Panel */}
          <View style={styles.avatarSection}>
            <Image 
              source={{ uri: avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80' }} 
              style={styles.avatar} 
            />

            <View style={styles.presetsRow}>
              {AVATAR_PRESETS.map((preset, idx) => (
                <TouchableOpacity 
                  key={idx} 
                  onPress={() => setAvatarUrl(preset)}
                  style={[
                    styles.presetWrapper,
                    avatarUrl === preset ? styles.presetActive : null
                  ]}
                >
                  <Image source={{ uri: preset }} style={styles.presetImg} />
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={styles.toggleCustomBtn}
              onPress={() => setShowCustomAvatarInput(!showCustomAvatarInput)}
            >
              <Text style={styles.toggleCustomText}>
                {showCustomAvatarInput ? 'Hide Custom URL Input' : 'Use Custom Avatar URL'}
              </Text>
            </TouchableOpacity>

            {showCustomAvatarInput && (
              <View style={styles.customInputGroup}>
                <Text style={styles.inputLabel}>Avatar Image URL</Text>
                <TextInput
                  style={styles.input}
                  value={avatarUrl}
                  onChangeText={setAvatarUrl}
                  placeholder="https://example.com/image.jpg"
                  placeholderTextColor="#666"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            )}
          </View>

          <View style={styles.divider} />

          {/* Profile fields */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Username</Text>
            <View style={styles.inputWrapper}>
              <User color="#666" size={18} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={username}
                onChangeText={setUsername}
                placeholder="Username"
                placeholderTextColor="#666"
                autoCorrect={false}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Mobile Number</Text>
            <View style={styles.inputWrapper}>
              <Phone color="#666" size={18} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={mobile}
                onChangeText={setMobile}
                placeholder="+63 912 345 6789"
                placeholderTextColor="#666"
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Delivery Address</Text>
            <View style={[styles.inputWrapper, styles.multilineWrapper]}>
              <MapPin color="#666" size={18} style={styles.inputIconTop} />
              <TextInput
                style={[styles.textInput, styles.multilineInput]}
                value={address}
                onChangeText={setAddress}
                placeholder="Room No, Building Name, Street Name, City, Country"
                placeholderTextColor="#666"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.saveBtn, submitting ? styles.btnDisabled : null]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#0A0A0A" />
            ) : (
              <View style={styles.saveBtnContent}>
                <Save color="#0A0A0A" size={18} style={{ marginRight: 8 }} />
                <Text style={styles.saveBtnText}>Save Settings</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrollContent: {
    paddingTop: 80, // Header spacing
    paddingBottom: 40,
    paddingHorizontal: 16,
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  infoText: {
    color: '#A0A0A0',
    fontSize: 14,
    marginBottom: 16,
  },
  loginBtn: {
    backgroundColor: '#C5A880',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  loginBtnText: {
    color: '#0A0A0A',
    fontWeight: '600',
    fontSize: 13,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  backText: {
    color: '#F5F5F0',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  card: {
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#C5A880',
    textAlign: 'center',
    marginBottom: 24,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#C5A880',
    marginBottom: 16,
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  presetWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  presetActive: {
    borderColor: '#C5A880',
  },
  presetImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  toggleCustomBtn: {
    paddingVertical: 6,
  },
  toggleCustomText: {
    color: '#C5A880',
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  customInputGroup: {
    width: '100%',
    marginTop: 12,
  },
  inputLabel: {
    fontSize: 11,
    color: '#A0A0A0',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 12,
    color: '#F5F5F0',
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    height: 48,
    paddingHorizontal: 12,
  },
  multilineWrapper: {
    height: 90,
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  inputIconTop: {
    marginRight: 10,
    marginTop: 2,
  },
  textInput: {
    flex: 1,
    color: '#F5F5F0',
    fontSize: 14,
    height: '100%',
  },
  multilineInput: {
    height: '100%',
  },
  saveBtn: {
    backgroundColor: '#C5A880',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#0A0A0A',
    fontWeight: '600',
    fontSize: 14,
  },
  btnDisabled: {
    opacity: 0.5,
  },
});

export default UserProfile;
