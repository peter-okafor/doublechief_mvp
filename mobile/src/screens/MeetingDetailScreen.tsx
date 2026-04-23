import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, FlatList,
  Alert, ActivityIndicator, RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { updateMeeting } from '../store/meetingsSlice';
import { setMeetingItems, addItem, updateItem, removeItem } from '../store/actionItemsSlice';
import { meetingService } from '../services/meetingService';
import { transcriptService, TranscriptWebSocket } from '../services/transcriptService';
import { actionItemService } from '../services/actionItemService';
import TranscriptBubble from '../components/TranscriptBubble';
import ActionItemCard from '../components/ActionItemCard';
import BotControlButton from '../components/BotControlButton';
import LiveBadge from '../components/LiveBadge';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'MeetingDetail'>;
type Tab = 'transcript' | 'actions';

interface TranscriptEntry {
  id: number;
  meetingId: number;
  speakerName: string;
  content: string;
  timestampSeconds: number;
  createdAt: string;
}

export default function MeetingDetailScreen({ route, navigation }: Props) {
  const { meetingId, meetingTitle } = route.params;
  const dispatch = useDispatch();
  const meeting = useSelector((s: RootState) => s.meetings.meetings.find(m => m.id === meetingId));
  const actionItems = useSelector((s: RootState) => s.actionItems.itemsByMeeting[meetingId] ?? []);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('transcript');
  const [refreshing, setRefreshing] = useState(false);
  const [generatingActions, setGeneratingActions] = useState(false);
  const wsRef = useRef<TranscriptWebSocket | null>(null);
  const transcriptListRef = useRef<FlatList>(null);

  navigation.setOptions({ title: meetingTitle });

  useEffect(() => {
    loadData();
    return () => wsRef.current?.disconnect();
  }, [meetingId]);

  useEffect(() => {
    if (meeting?.status === 'LIVE') {
      wsRef.current = new TranscriptWebSocket(meetingId, (entry) => {
        setTranscript(prev => [...prev, entry]);
        transcriptListRef.current?.scrollToEnd({ animated: true });
      });
      wsRef.current.connect();
    } else {
      wsRef.current?.disconnect();
    }
  }, [meeting?.status]);

  const loadData = useCallback(async () => {
    try {
      const [transcriptRes, actionsRes] = await Promise.all([
        transcriptService.getFullTranscript(meetingId),
        actionItemService.getByMeeting(meetingId),
      ]);
      setTranscript(transcriptRes.data);
      dispatch(setMeetingItems({ meetingId, items: actionsRes.data }));
    } catch (e) { console.warn('MeetingDetail load error', e); }
  }, [meetingId, dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleStartBot = async () => {
    const { data } = await meetingService.startBot(meetingId);
    dispatch(updateMeeting(data));
  };

  const handleStopBot = async () => {
    const { data } = await meetingService.stopBot(meetingId);
    dispatch(updateMeeting(data));
  };

  const handleGenerateActions = async () => {
    setGeneratingActions(true);
    try {
      const { data } = await actionItemService.generate(meetingId);
      data.forEach((item: any) => dispatch(addItem(item)));
      setActiveTab('actions');
      Alert.alert('Done!', `Generated ${data.length} action item${data.length !== 1 ? 's' : ''} from transcript`);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to generate action items');
    } finally {
      setGeneratingActions(false);
    }
  };

  const handleToggleAction = async (id: number) => {
    try {
      const { data } = await actionItemService.toggle(id);
      dispatch(updateItem(data));
    } catch (e) { console.warn(e); }
  };

  const handleDeleteAction = async (id: number) => {
    Alert.alert('Delete', 'Remove this action item?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await actionItemService.delete(id);
        dispatch(removeItem({ meetingId, itemId: id }));
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Meeting header */}
      <View style={styles.meetingHeader}>
        <View style={styles.statusRow}>
          {meeting?.status === 'LIVE' && <LiveBadge />}
          <Text style={styles.platform}>{meeting?.platform?.replace('_', ' ') ?? 'Meeting'}</Text>
        </View>

        {meeting && (
          <BotControlButton
            botActive={meeting.botActive}
            meetingId={meetingId}
            onStart={handleStartBot}
            onStop={handleStopBot}
          />
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, activeTab === 'transcript' && styles.activeTab]}
          onPress={() => setActiveTab('transcript')}>
          <Text style={[styles.tabText, activeTab === 'transcript' && styles.activeTabText]}>
            📝 Transcript ({transcript.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'actions' && styles.activeTab]}
          onPress={() => setActiveTab('actions')}>
          <Text style={[styles.tabText, activeTab === 'actions' && styles.activeTabText]}>
            ✅ Actions ({actionItems.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Transcript tab */}
      {activeTab === 'transcript' && (
        <View style={{ flex: 1 }}>
          <FlatList
            ref={transcriptListRef}
            data={transcript}
            keyExtractor={e => String(e.id)}
            renderItem={({ item }) => <TranscriptBubble entry={item} />}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>🎙</Text>
                <Text style={styles.emptyText}>No transcript yet</Text>
                <Text style={styles.emptySubtext}>
                  {meeting?.status === 'LIVE'
                    ? 'Transcription will appear here in real-time'
                    : 'Start the bot to begin transcribing'}
                </Text>
              </View>
            }
            contentContainerStyle={{ paddingVertical: 8, paddingBottom: 20 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          />
          {transcript.length > 0 && (
            <View style={styles.generateBar}>
              <TouchableOpacity style={styles.generateBtn} onPress={handleGenerateActions} disabled={generatingActions}>
                {generatingActions ? (
                  <ActivityIndicator color={colors.white} size="small" />
                ) : (
                  <Text style={styles.generateBtnText}>✨ Generate Action Items</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Action items tab */}
      {activeTab === 'actions' && (
        <View style={{ flex: 1 }}>
          <FlatList
            data={actionItems}
            keyExtractor={i => String(i.id)}
            renderItem={({ item }) => (
              <ActionItemCard item={item} onToggle={handleToggleAction} onDelete={handleDeleteAction} />
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>✅</Text>
                <Text style={styles.emptyText}>No action items yet</Text>
                <Text style={styles.emptySubtext}>Generate from transcript or add manually</Text>
              </View>
            }
            contentContainerStyle={{ paddingVertical: 8, paddingBottom: 100 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          />
          <View style={styles.generateBar}>
            <TouchableOpacity style={styles.generateBtn} onPress={handleGenerateActions} disabled={generatingActions}>
              {generatingActions ? (
                <ActivityIndicator color={colors.white} size="small" />
              ) : (
                <Text style={styles.generateBtnText}>✨ Generate from Transcript</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  meetingHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  platform: { ...typography.caption, color: colors.textSecondary },
  tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  activeTab: { borderBottomWidth: 2, borderBottomColor: colors.primary },
  tabText: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  activeTabText: { color: colors.primary },
  emptyState: { alignItems: 'center', marginTop: 80, paddingHorizontal: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { ...typography.h4, color: colors.textSecondary, marginBottom: 8, textAlign: 'center' },
  emptySubtext: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  generateBar: { padding: 16, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
  generateBtn: {
    backgroundColor: colors.primaryDark, borderRadius: 12, padding: 14,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8,
  },
  generateBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});

// Add primaryDark to colors if missing — handled inline via colors.primaryDark
