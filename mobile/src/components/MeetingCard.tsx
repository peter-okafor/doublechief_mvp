import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Meeting } from '../store/meetingsSlice';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import LiveBadge from './LiveBadge';

interface Props {
  meeting: Meeting;
  onPress: () => void;
}

const PLATFORM_ICONS: Record<string, string> = {
  GOOGLE_MEET: '🎥',
  ZOOM: '🔵',
  MICROSOFT_TEAMS: '💼',
  IN_PERSON: '🏢',
  OTHER: '📞',
};

const STATUS_COLORS: Record<string, string> = {
  LIVE: colors.live,
  UPCOMING: colors.upcoming,
  COMPLETED: colors.completed,
  CANCELLED: colors.error,
};

export default function MeetingCard({ meeting, onPress }: Props) {
  const icon = PLATFORM_ICONS[meeting.platform ?? 'OTHER'] ?? '📞';
  const statusColor = STATUS_COLORS[meeting.status] ?? colors.textMuted;

  const formatTime = (iso?: string) => {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (iso?: string) => {
    if (!iso) return 'No date set';
    const d = new Date(iso);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    if (d.toDateString() === today.toDateString()) return `Today, ${formatTime(iso)}`;
    if (d.toDateString() === tomorrow.toDateString()) return `Tomorrow, ${formatTime(iso)}`;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + formatTime(iso);
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{meeting.title}</Text>
          <Text style={styles.time}>{formatDate(meeting.startTime)}</Text>
        </View>
        {meeting.status === 'LIVE' ? (
          <LiveBadge />
        ) : (
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.stat}>📝 {meeting.transcriptCount} segments</Text>
        <Text style={styles.stat}>✅ {meeting.actionItemCount} actions</Text>
        {meeting.botActive && <Text style={styles.botBadge}>🤖 Bot active</Text>}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  icon: { fontSize: 24, marginRight: 12 },
  info: { flex: 1 },
  title: { ...typography.h4, marginBottom: 2 },
  time: { ...typography.caption },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  footer: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  stat: { ...typography.caption, color: colors.textSecondary },
  botBadge: { ...typography.caption, color: colors.primary },
});
