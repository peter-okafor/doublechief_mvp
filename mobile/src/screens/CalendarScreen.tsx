import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, Linking, Alert, ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { updateUser } from '../store/authSlice';
import { addMeeting } from '../store/meetingsSlice';
import { calendarService } from '../services/calendarService';
import { meetingService } from '../services/meetingService';
import { RootState } from '../store';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { RootStackParamList } from '../navigation/AppNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface CalendarEvent {
  googleEventId: string;
  title: string;
  description?: string;
  startTime?: string;
  endTime?: string;
  meetingUrl?: string;
  location?: string;
  hasMeetingLink: boolean;
}

export default function CalendarScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [connected, setConnected] = useState(user?.googleCalendarConnected ?? false);
  const [refreshing, setRefreshing] = useState(false);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    if (!connected) return;
    try {
      const { data } = await calendarService.getEvents();
      setEvents(data);
    } catch (e) { console.warn('Calendar load error', e); }
  }, [connected]);

  useFocusEffect(useCallback(() => {
    calendarService.getStatus().then(({ data }) => {
      setConnected(data.connected);
      dispatch(updateUser({ googleCalendarConnected: data.connected }));
      if (data.connected) loadEvents();
    }).catch(() => {});
  }, [loadEvents, dispatch]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const handleConnect = async () => {
    try {
      const { data } = await calendarService.getAuthUrl();
      await Linking.openURL(data.url);
    } catch (err) {
      Alert.alert('Error', 'Failed to get Google auth URL');
    }
  };

  const handleDisconnect = async () => {
    Alert.alert('Disconnect', 'Disconnect Google Calendar?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Disconnect', style: 'destructive', onPress: async () => {
        await calendarService.disconnect();
        setConnected(false);
        setEvents([]);
        dispatch(updateUser({ googleCalendarConnected: false }));
      }},
    ]);
  };

  const handleAddBot = async (event: CalendarEvent) => {
    if (!event.meetingUrl) { Alert.alert('No meeting link', 'This event has no video call link'); return; }
    setConnectingId(event.googleEventId);
    try {
      const { data } = await meetingService.joinNow({
        meetingUrl: event.meetingUrl,
        title: event.title,
      });
      dispatch(addMeeting(data));
      navigation.navigate('MeetingDetail', { meetingId: data.id, meetingTitle: data.title });
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to start transcription');
    } finally {
      setConnectingId(null);
    }
  };

  const formatEventTime = (startTime?: string, endTime?: string) => {
    if (!startTime) return 'All day';
    const start = new Date(startTime);
    const timeStr = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (endTime) {
      const end = new Date(endTime);
      return `${timeStr} – ${end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    return timeStr;
  };

  const groupByDate = (events: CalendarEvent[]) => {
    const groups: Record<string, CalendarEvent[]> = {};
    events.forEach(event => {
      const dateKey = event.startTime
        ? new Date(event.startTime).toDateString()
        : 'No date';
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(event);
    });
    return groups;
  };

  if (!connected) {
    return (
      <View style={styles.connectContainer}>
        <Text style={styles.connectIcon}>📅</Text>
        <Text style={styles.connectTitle}>Connect Google Calendar</Text>
        <Text style={styles.connectSubtitle}>
          Sync your meetings and add the AI bot directly from your calendar events.
        </Text>
        <TouchableOpacity style={styles.connectBtn} onPress={handleConnect}>
          <Text style={styles.connectBtnText}>Connect Google Calendar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const grouped = groupByDate(events);
  const dateKeys = Object.keys(grouped);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Next 7 Days</Text>
        <TouchableOpacity onPress={handleDisconnect}>
          <Text style={styles.disconnectLink}>Disconnect</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {dateKeys.length === 0 && !refreshing && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🗓</Text>
            <Text style={styles.emptyText}>No upcoming events</Text>
          </View>
        )}

        {dateKeys.map(dateKey => (
          <View key={dateKey} style={styles.dateGroup}>
            <Text style={styles.dateLabel}>{formatDateHeader(dateKey)}</Text>
            {grouped[dateKey].map(event => (
              <View key={event.googleEventId} style={styles.eventCard}>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle} numberOfLines={2}>{event.title}</Text>
                  <Text style={styles.eventTime}>{formatEventTime(event.startTime, event.endTime)}</Text>
                  {event.hasMeetingLink && (
                    <Text style={styles.meetingLink}>🎥 Has video link</Text>
                  )}
                </View>
                {event.hasMeetingLink && (
                  <TouchableOpacity
                    style={styles.botBtn}
                    onPress={() => handleAddBot(event)}
                    disabled={connectingId === event.googleEventId}
                  >
                    {connectingId === event.googleEventId ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <Text style={styles.botBtnText}>🤖 Join</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function formatDateHeader(dateString: string): string {
  const d = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  headerTitle: { ...typography.h3 },
  disconnectLink: { color: colors.textMuted, fontSize: 13 },
  connectContainer: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 40 },
  connectIcon: { fontSize: 64, marginBottom: 20 },
  connectTitle: { ...typography.h2, textAlign: 'center', marginBottom: 12 },
  connectSubtitle: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginBottom: 32 },
  connectBtn: { backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28 },
  connectBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { ...typography.body, color: colors.textMuted },
  dateGroup: { marginBottom: 8 },
  dateLabel: { ...typography.label, paddingHorizontal: 16, paddingVertical: 10, color: colors.textSecondary },
  eventCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    marginHorizontal: 16, marginVertical: 4, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: colors.border,
  },
  eventInfo: { flex: 1 },
  eventTitle: { ...typography.h4, marginBottom: 4 },
  eventTime: { ...typography.caption, marginBottom: 2 },
  meetingLink: { ...typography.caption, color: colors.primary },
  botBtn: {
    backgroundColor: 'rgba(124,58,237,0.15)', borderRadius: 20,
    paddingVertical: 8, paddingHorizontal: 14, marginLeft: 10, borderWidth: 1, borderColor: colors.primary,
  },
  botBtnText: { color: colors.primary, fontSize: 13, fontWeight: '700' },
});
