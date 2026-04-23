import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Linking,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { logout, updateUser } from '../store/authSlice';
import { calendarService } from '../services/calendarService';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

export default function SettingsScreen() {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const [calendarConnected, setCalendarConnected] = useState(user?.googleCalendarConnected ?? false);

  useFocusEffect(useCallback(() => {
    calendarService.getStatus().then(({ data }) => {
      setCalendarConnected(data.connected);
      dispatch(updateUser({ googleCalendarConnected: data.connected }));
    }).catch(() => {});
  }, [dispatch]));

  const handleConnectCalendar = async () => {
    try {
      const { data } = await calendarService.getAuthUrl();
      await Linking.openURL(data.url);
    } catch {
      Alert.alert('Error', 'Failed to get authorization URL');
    }
  };

  const handleDisconnectCalendar = async () => {
    Alert.alert('Disconnect', 'Disconnect Google Calendar?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Disconnect', style: 'destructive', onPress: async () => {
        await calendarService.disconnect();
        setCalendarConnected(false);
        dispatch(updateUser({ googleCalendarConnected: false }));
      }},
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => dispatch(logout()) },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Profile */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user ? (user.firstName[0] + user.lastName[0]).toUpperCase() : '?'}
          </Text>
        </View>
        <View>
          <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
      </View>

      {/* Integrations */}
      <Text style={styles.sectionLabel}>Integrations</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.rowIcon}>📅</Text>
          <View style={styles.rowInfo}>
            <Text style={styles.rowTitle}>Google Calendar</Text>
            <Text style={styles.rowSubtitle}>
              {calendarConnected ? 'Connected — syncing events' : 'Connect to sync your meetings'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.badge, calendarConnected ? styles.badgeConnected : styles.badgeConnect]}
            onPress={calendarConnected ? handleDisconnectCalendar : handleConnectCalendar}
          >
            <Text style={[styles.badgeText, calendarConnected ? styles.badgeConnectedText : styles.badgeConnectText]}>
              {calendarConnected ? 'Connected' : 'Connect'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* About */}
      <Text style={styles.sectionLabel}>About</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.rowIcon}>⚡</Text>
          <View style={styles.rowInfo}>
            <Text style={styles.rowTitle}>DoubleChief v1</Text>
            <Text style={styles.rowSubtitle}>Meeting transcription & action items MVP</Text>
          </View>
          <Text style={styles.version}>1.0.0</Text>
        </View>
      </View>

      {/* Sign out */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: colors.surface, margin: 16, padding: 20, borderRadius: 14,
    borderWidth: 1, borderColor: colors.border,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontSize: 20, fontWeight: '700' },
  name: { ...typography.h4, marginBottom: 2 },
  email: { ...typography.caption, color: colors.textSecondary },
  sectionLabel: { ...typography.label, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  card: {
    backgroundColor: colors.surface, marginHorizontal: 16, borderRadius: 14,
    borderWidth: 1, borderColor: colors.border, marginBottom: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  rowIcon: { fontSize: 22 },
  rowInfo: { flex: 1 },
  rowTitle: { ...typography.body, fontWeight: '600', marginBottom: 2 },
  rowSubtitle: { ...typography.caption, color: colors.textSecondary },
  badge: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1 },
  badgeConnect: { borderColor: colors.primary },
  badgeConnected: { borderColor: colors.success, backgroundColor: 'rgba(16,185,129,0.1)' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeConnectText: { color: colors.primary },
  badgeConnectedText: { color: colors.success },
  version: { ...typography.caption, color: colors.textMuted },
  logoutBtn: {
    backgroundColor: 'rgba(239,68,68,0.1)', marginHorizontal: 16, marginTop: 24,
    borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.error,
  },
  logoutText: { color: colors.error, fontWeight: '700', fontSize: 15 },
});
