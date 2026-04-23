import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

interface TranscriptEntry {
  id: number;
  speakerName: string;
  content: string;
  timestampSeconds: number;
  createdAt: string;
}

interface Props {
  entry: TranscriptEntry;
  isCurrentUser?: boolean;
}

function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Generate a consistent color for each speaker
function speakerColor(name: string): string {
  const palette = [colors.primary, colors.secondary, '#F59E0B', '#EC4899', '#6366F1'];
  let hash = 0;
  for (const char of name) hash = char.charCodeAt(0) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}

export default function TranscriptBubble({ entry }: Props) {
  const color = speakerColor(entry.speakerName);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.speaker, { color }]}>{entry.speakerName}</Text>
        <Text style={styles.timestamp}>{formatTimestamp(entry.timestampSeconds)}</Text>
      </View>
      <View style={[styles.bubble, { borderLeftColor: color }]}>
        <Text style={styles.content}>{entry.content}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingVertical: 4 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  speaker: { fontSize: 13, fontWeight: '600' },
  timestamp: { fontSize: 11, color: colors.textMuted },
  bubble: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 8,
    borderLeftWidth: 3,
    padding: 12,
  },
  content: { color: colors.text, fontSize: 14, lineHeight: 20 },
});
