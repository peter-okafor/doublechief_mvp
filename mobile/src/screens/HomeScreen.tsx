import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl,
  TextInput, Modal, Alert, ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setMeetings, addMeeting } from '../store/meetingsSlice';
import { setPendingCount } from '../store/actionItemsSlice';
import { meetingService } from '../services/meetingService';
import { actionItemService } from '../services/actionItemService';
import MeetingCard from '../components/MeetingCard';
import LiveBadge from '../components/LiveBadge';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { RootStackParamList } from '../navigation/AppNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Main'>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const meetings = useSelector((s: RootState) => s.meetings.meetings);
  const pendingCount = useSelector((s: RootState) => s.actionItems.pendingCount);

  const [refreshing, setRefreshing] = useState(false);
  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [joinUrl, setJoinUrl] = useState('');
  const [joinTitle, setJoinTitle] = useState('');
  const [joining, setJoining] = useState(false);

  const load = useCallback(async () => {
    try {
      const [meetingsRes, countRes] = await Promise.all([
        meetingService.list(0, 20),
        actionItemService.getPendingCount(),
      ]);
      dispatch(setMeetings(meetingsRes.data.content ?? meetingsRes.data));
      dispatch(setPendingCount(countRes.data.count ?? 0));
    } catch (e) {
      console.warn('HomeScreen load error', e);
    }
  }, [dispatch]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleJoinNow = async () => {
    if (!joinUrl.trim()) {
      Alert.alert('Missing URL', 'Please paste a meeting URL');
      return;
    }
    setJoining(true);
    try {
      const { data } = await meetingService.joinNow({ meetingUrl: joinUrl.trim(), title: joinTitle.trim() || undefined });
      dispatch(addMeeting(data));
      setJoinModalVisible(false);
      setJoinUrl('');
      setJoinTitle('');
      navigation.navigate('MeetingDetail', { meetingId: data.id, meetingTitle: data.title });
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to join meeting');
    } finally {
      setJoining(false);
    }
  };

  const liveMeetings = meetings.filter(m => m.status === 'LIVE');
  const todayMeetings = meetings.filter(m => {
    if (!m.startTime) return false;
    const today = new Date().toDateString();
    return new Date(m.startTime).toDateString() === today;
  });
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting}, {user?.firstName} 👋</Text>
          <Text style={styles.subtitle}>
            {pendingCount > 0 ? `${pendingCount} pending action item${pendingCount > 1 ? 's' : ''}` : 'All caught up!'}
          </Text>
        </View>
      </View>

      {/* Join Now CTA */}
      <TouchableOpacity style={styles.joinNowBtn} onPress={() => setJoinModalVisible(true)} activeOpacity={0.85}>
        <Text style={styles.joinNowIcon}>🤖</Text>
        <View>
          <Text style={styles.joinNowTitle}>Join a Meeting Now</Text>
          <Text style={styles.joinNowSubtitle}>Paste URL → AI starts transcribing</Text>
        </View>
        <Text style={styles.joinArrow}>→</Text>
      </TouchableOpacity>

      {/* Live meetings banner */}
      {liveMeetings.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <LiveBadge />
            <Text style={styles.sectionTitle}> Active Now</Text>
          </View>
          {liveMeetings.map(m => (
            <MeetingCard key={m.id} meeting={m}
              onPress={() => navigation.navigate('MeetingDetail', { meetingId: m.id, meetingTitle: m.title })} />
          ))}
        </View>
      )}

      {/* Today's meetings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Meetings</Text>
        {todayMeetings.length === 0 ? (
          <Text style={styles.empty}>No meetings scheduled for today</Text>
        ) : (
          todayMeetings.map(m => (
            <MeetingCard key={m.id} meeting={m}
              onPress={() => navigation.navigate('MeetingDetail', { meetingId: m.id, meetingTitle: m.title })} />
          ))
        )}
      </View>

      {/* Join Now Modal */}
      <Modal visible={joinModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Join Meeting Now</Text>
            <Text style={styles.modalSubtitle}>Paste your meeting link and the AI bot will join and transcribe immediately.</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Meeting URL (Meet, Zoom, Teams...)"
              placeholderTextColor={colors.textMuted}
              value={joinUrl}
              onChangeText={setJoinUrl}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Meeting title (optional)"
              placeholderTextColor={colors.textMuted}
              value={joinTitle}
              onChangeText={setJoinTitle}
            />

            <TouchableOpacity style={styles.joinBtn} onPress={handleJoinNow} disabled={joining}>
              {joining ? <ActivityIndicator color={colors.white} /> : <Text style={styles.joinBtnText}>🤖 Start Transcription</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => { setJoinModalVisible(false); setJoinUrl(''); setJoinTitle(''); }}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 20, paddingTop: 16 },
  greeting: { ...typography.h2, marginBottom: 4 },
  subtitle: { ...typography.body, color: colors.textSecondary },
  joinNowBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary,
    marginHorizontal: 16, borderRadius: 14, padding: 16, marginBottom: 24, gap: 12,
  },
  joinNowIcon: { fontSize: 28 },
  joinNowTitle: { color: colors.white, fontWeight: '700', fontSize: 15 },
  joinNowSubtitle: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 },
  joinArrow: { marginLeft: 'auto', color: 'rgba(255,255,255,0.7)', fontSize: 20 },
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 10 },
  sectionTitle: { ...typography.h3, paddingHorizontal: 20, marginBottom: 10 },
  empty: { ...typography.body, color: colors.textMuted, paddingHorizontal: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 40,
  },
  modalTitle: { ...typography.h3, marginBottom: 6 },
  modalSubtitle: { ...typography.body, color: colors.textSecondary, marginBottom: 20 },
  modalInput: {
    backgroundColor: colors.surfaceElevated, color: colors.text, borderRadius: 12,
    padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border, fontSize: 15,
  },
  joinBtn: {
    backgroundColor: colors.primary, borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 4, marginBottom: 16,
  },
  joinBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  cancelText: { color: colors.textSecondary, textAlign: 'center', fontSize: 14 },
});
