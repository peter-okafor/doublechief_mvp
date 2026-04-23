import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { authService } from '../../services/authService';
import { setCredentials } from '../../store/authSlice';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { AuthStackParamList } from '../../navigation/AuthNavigator';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

export default function RegisterScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useDispatch();
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '' });
  const [loading, setLoading] = useState(false);

  const set = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    if (!form.email || !form.password || !form.firstName || !form.lastName) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (form.password.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authService.register(form);
      dispatch(setCredentials({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: data.user,
      }));
    } catch (err: any) {
      Alert.alert('Registration failed', err.response?.data?.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Start capturing your meetings</Text>

        <View style={styles.row}>
          <TextInput style={[styles.input, styles.halfInput]} placeholder="First Name"
            placeholderTextColor={colors.textMuted} value={form.firstName} onChangeText={set('firstName')} />
          <TextInput style={[styles.input, styles.halfInput]} placeholder="Last Name"
            placeholderTextColor={colors.textMuted} value={form.lastName} onChangeText={set('lastName')} />
        </View>

        <TextInput style={styles.input} placeholder="Email"
          placeholderTextColor={colors.textMuted} value={form.email} onChangeText={set('email')}
          keyboardType="email-address" autoCapitalize="none" />

        <TextInput style={styles.input} placeholder="Password (min 8 chars)"
          placeholderTextColor={colors.textMuted} value={form.password} onChangeText={set('password')}
          secureTextEntry />

        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Create Account</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.link}>Already have an account? <Text style={styles.linkBold}>Sign in</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 60 },
  title: { ...typography.h2, marginBottom: 6 },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: 32 },
  row: { flexDirection: 'row', gap: 12 },
  input: {
    backgroundColor: colors.surface, color: colors.text, borderRadius: 12, padding: 16,
    marginBottom: 14, borderWidth: 1, borderColor: colors.border, fontSize: 16,
  },
  halfInput: { flex: 1 },
  button: {
    backgroundColor: colors.primary, borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 8, marginBottom: 20,
  },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  link: { color: colors.textSecondary, textAlign: 'center', fontSize: 14 },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
