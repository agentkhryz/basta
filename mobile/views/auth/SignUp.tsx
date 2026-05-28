import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useDatabase } from '../../context/DatabaseContext';
import { Eye, EyeOff, UserPlus, Check, X, ArrowLeft } from 'lucide-react-native';

interface SignUpProps {
  onNavigate: (view: string) => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const SignUp: React.FC<SignUpProps> = ({ onNavigate, onShowNotification }) => {
  const { register } = useDatabase();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Password Requirements State
  const [pwdMetrics, setPwdMetrics] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });

  useEffect(() => {
    setPwdMetrics({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password)
    });
  }, [password]);

  const isPasswordValid = () => {
    return pwdMetrics.length && pwdMetrics.upper && pwdMetrics.lower && pwdMetrics.number && pwdMetrics.special;
  };

  const validateForm = () => {
    if (!username || !email || !password || !confirmPassword) {
      setErrorMsg('Please fill in all fields.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }
    if (!isPasswordValid()) {
      setErrorMsg('Password does not satisfy strength requirements.');
      return false;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const { success, error } = await register(
        email, 
        password, 
        username, 
        'user'
      );

      if (success) {
        onShowNotification(`Customer account created! Welcome, ${username}.`, 'success');
        onNavigate('home');
      } else {
        setErrorMsg(error);
        onShowNotification(error || 'Registration failed', 'error');
      }
    } catch (err: any) {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate('login')}>
          <ArrowLeft color="#C5A880" size={20} />
          <Text style={styles.backText}>Login</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.brand}>Join basta</Text>
            <Text style={styles.subtitle}>Create a customer profile to purchase furniture</Text>
          </View>

          {errorMsg && (
            <View style={styles.errorAlert}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="e.g. design_enthusiast"
              placeholderTextColor="#666"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="e.g. name@domain.com"
              placeholderTextColor="#666"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#666"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity 
                style={styles.eyeBtn}
                onPress={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff color="#A0A0A0" size={20} /> : <Eye color="#A0A0A0" size={20} />}
              </TouchableOpacity>
            </View>
          </View>

          {/* Password Security Checklist */}
          {password.length > 0 && (
            <View style={styles.checklist}>
              <Text style={styles.checklistTitle}>Password Strength Checklist:</Text>
              <View style={styles.checkRow}>
                {pwdMetrics.length ? <Check color="#67C23A" size={14} /> : <X color="#A0A0A0" size={14} />}
                <Text style={[styles.checkText, pwdMetrics.length ? styles.checkTextActive : null]}>At least 8 characters</Text>
              </View>
              <View style={styles.checkRow}>
                {pwdMetrics.upper ? <Check color="#67C23A" size={14} /> : <X color="#A0A0A0" size={14} />}
                <Text style={[styles.checkText, pwdMetrics.upper ? styles.checkTextActive : null]}>Uppercase letter (A-Z)</Text>
              </View>
              <View style={styles.checkRow}>
                {pwdMetrics.lower ? <Check color="#67C23A" size={14} /> : <X color="#A0A0A0" size={14} />}
                <Text style={[styles.checkText, pwdMetrics.lower ? styles.checkTextActive : null]}>Lowercase letter (a-z)</Text>
              </View>
              <View style={styles.checkRow}>
                {pwdMetrics.number ? <Check color="#67C23A" size={14} /> : <X color="#A0A0A0" size={14} />}
                <Text style={[styles.checkText, pwdMetrics.number ? styles.checkTextActive : null]}>At least one number (0-9)</Text>
              </View>
              <View style={styles.checkRow}>
                {pwdMetrics.special ? <Check color="#67C23A" size={14} /> : <X color="#A0A0A0" size={14} />}
                <Text style={[styles.checkText, pwdMetrics.special ? styles.checkTextActive : null]}>Special character (@, $, #, etc.)</Text>
              </View>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Confirm Password</Text>
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="••••••••"
              placeholderTextColor="#666"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <TouchableOpacity 
            style={[styles.btn, submitting ? styles.btnDisabled : null]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#0A0A0A" />
            ) : (
              <View style={styles.btnContent}>
                <UserPlus color="#0A0A0A" size={18} style={{ marginRight: 8 }} />
                <Text style={styles.btnText}>Register Account</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => onNavigate('login')}>
              <Text style={styles.footerLink}>Login Here</Text>
            </TouchableOpacity>
          </View>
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
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 80,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 20,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  backText: {
    color: '#F5F5F0',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  card: {
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  brand: {
    fontSize: 32,
    fontWeight: '700',
    color: '#C5A880',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#A0A0A0',
    textAlign: 'center',
    lineHeight: 18,
  },
  errorAlert: {
    backgroundColor: 'rgba(245, 108, 108, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 108, 108, 0.3)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  errorText: {
    color: '#F56C6C',
    fontSize: 13,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    color: '#F5F5F0',
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    height: 48,
    paddingHorizontal: 16,
    color: '#F5F5F0',
    fontSize: 14,
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    height: 48,
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 16,
    color: '#F5F5F0',
    fontSize: 14,
  },
  eyeBtn: {
    paddingHorizontal: 16,
    height: '100%',
    justifyContent: 'center',
  },
  checklist: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  checklistTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#A0A0A0',
    marginBottom: 8,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  checkText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  checkTextActive: {
    color: '#67C23A',
  },
  btn: {
    backgroundColor: '#C5A880',
    borderRadius: 8,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#0A0A0A',
    fontWeight: '600',
    fontSize: 15,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    flexWrap: 'wrap',
  },
  footerText: {
    color: '#A0A0A0',
    fontSize: 13,
  },
  footerLink: {
    color: '#C5A880',
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default SignUp;
