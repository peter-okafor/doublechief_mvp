import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl,
  TextInput, Modal, Alert, ActivityIndicator, FlatList,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setMeetings, addMeeting, Meeting } from '../store/meetingsSlice';
import { meetingService } from '../services/meetingService';
import MeetingCard from '../components/MeetingCard';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { RootStackParamList } from '../navigation/AppNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type TabType = 'LIVE' | 'UPCOMING' | 'COMPLETED';

export default function MeetingsScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useDispatch();
  const meetings = useSelector((s: RootState) => s.meetings.meetings);
  const [activeTab, setActiveTab] = useState<TabType>('UPCOMING');
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [joinModal, setJoinModal] = useState(false);
  const [form, setForm] = useState({ title: '', meetingUrl: '', platform: 'GOOGLE_MEET' });
  const [joinUrl, setJoinUrl] = useState('');
  const [joinTitle, setJoinTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const loadMeetings = useCallback(async () => {
    try {
      const { data } = await meetingService.list(0, 50);
      dispatch(setMeetings(data.content ?? data));
    } catch (e) { console.warn(e); }
  }, [dispatch]);

  useFocusEffect(useCallback(() => { loadMeetings(); }, [loadMeetings]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMeetings();
    setRefreshing(false);
  };

  const filteredMeetings = meetings.filter(m => m.status === activeTab);

  const handleCreate = async () => {
    if (!form.title) { Alert.alert('Error', 'Meeting title is required'); return; }
    setLoading(true);
    try {
      const { data } = await meetingService.create(form);
      dispatch(addMeeting(data));
      setModalVisible(false);
      setForm({ title: '', meetingUrl: '', platform: 'GOOGLE_MEET' });
      navigation.navigate('MeetingDetail', { meetingId: data.id, meetingTitle: data.title });
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create meeting');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinNow = async () => {
    if (!joinUrl.trim()) { Alert.alert('Error', 'Please paste a meeting URL'); return; }
    setLoading(true);
    try {
      const { data } = await meetingService.joinNow({ meetingUrl: joinUrl.trim(), title: joinTitle.trim() || undefined });
      dispatch(addMeeting(data));
      setJoinModal(false);
      navigation.navigate('MeetingDetail', { meetingId: data.id, meetingTitle: data.title });
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to start');
    } finally {
      setLoading(false);
    }
  };

  const tabs: TabType[] = ['LIVE', 'UPCOMING', 'COMPLETED'];
  const tabLabels: Record<TabType, string> = { LIVE: '🔴 Live', UPCOMING: '🗓 Upcoming', COMPLETED: '✓ Past' };

  return (
    <View style={styles.container}>
      {/* Tab bar */}
      <View style={styles.tabs}>
        {tabs.map(tab => (
          <TouchableOpacity key={tab} style={[styles.tab, activeTab === tab && styles.activeTab]} onPress={() => setActiveTab(tab)}>
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tabLabels[tab]}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredMeetings}
        keyExtractor={m => String(m.id)}
        renderItem={({ item }) => (
          <MeetingCard meeting={item}
            onPress={() => navigation.navigate('MeetingDetail', { meetingId: item.id, meetingTitle: item.title })} />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No {activeTab.toLowerCase()} meetings</Text>}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingVertical: 8, paddingBottom: 100 }}
      />

      {/* FAB */}
      <View style={styles.fabContainer}>
        <TouchableOpacity style={styles.fabSecondary} onPress={() => setJoinModal(true)}>
          <Text style={styles.fabSecondaryText}>🤖 Join Now</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
          <Text style={styles.fabText}>+ Schedule</Text>
        </TouchableOpacity>
      </View>

      {/* Schedule Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Schedule Meeting</Text>
            <TextInput style={styles.input} placeholder="Meeting title" placeholderTextColor={colors.textMuted}
              value={form.title} onChangeText={t => setForm(f => ({ ...f, title: t }))} />
            <TextInput style={styles.input} placeholder="Meeting URL (optional)" placeholderTextColor={colors.textMuted}
              value={form.meetingUrl} onChangeText={t => setForm(f => ({ ...f, meetingUrl: t }))}
              autoCapitalize="none" />
            <TouchableOpacity style={styles.createBtn} onPress={handleCreate} disabled={loading}>
              {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.createBtnText}>Create Meeting</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Join Now Modal */}
      <Modal visible={joinModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>🤖 Join Now</Text>
            <Text style={styles.modalSub}>Bot joins immediately and starts transcribing</Text>
            <TextInput style={styles.input} placeholder="Meeting URL" placeholderTextColor={colors.textMuted}
              value={joinUrl} onChangeText={setJoinUrl} autoCapitalize="none" />
            <TextInput style={styles.input} placeholder="Title (optional)" placeholderTextColor={colors.textMuted}
              value={joinTitle} onChangeText={setJoinTitle} />
            <TouchableOpacity style={[styles.createBtn, { backgroundColor: colors.primary }]} onPress={handleJoinNow} disabled={loading}>
              {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.createBtnText}>Start Transcription</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setJoinModal(false)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  activeTab: { borderBottomWidth: 2, borderBottomColor: colors.primary },
  tabText: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  activeTabText: { color: colors.primary },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: 60 },
  fabContainer: { position: 'absolute', bottom: 24, right: 16, flexDirection: 'row', gap: 10 },
  fab: { backgroundColor: colors.primary, borderRadius: 24, paddingVertical: 12, paddingHorizontal: 20 },
  fabText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  fabSecondary: { backgroundColor: colors.surfaceElevated, borderRadius: 24, paddingVertical: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.primary },
  fabSecondaryText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { ...typography.h3, marginBottom: 6 },
  modalSub: { ...typography.body, color: colors.textSecondary, marginBottom: 20 },
  input: { backgroundColor: colors.surfaceElevated, color: colors.text, borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border, fontSize: 15 },
  createBtn: { backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 4, marginBottom: 14 },
  createBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  cancel: { color: colors.textSecondary, textAlign: 'center', fontSize: 14 },
});
