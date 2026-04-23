import React, { useState } from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { colors } from '../theme/colors';

interface Props {
  botActive: boolean;
  meetingId: number;
  onStart: () => Promise<void>;
  onStop: () => Promise<void>;
}

export default function BotControlButton({ botActive, onStart, onStop }: Props) {
  const [loading, setLoading] = useState(false);

  const handlePress = async () => {
    if (loading) return;

    if (botActive) {
      Alert.alert('Stop Transcription', 'Stop the AI bot from transcribing this meeting?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Stop Bot',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try { await onStop(); } finally { setLoading(false); }
          },
        },
      ]);
    } else {
      setLoading(true);
      try { await onStart(); } finally { setLoading(false); }
    }
  };

  return (
    <TouchableOpacity
      style={[styles.button, botActive ? styles.stopButton : styles.startButton]}
      onPress={handlePress}
      disabled={loading}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.white} />
      ) : (
        <Text style={styles.label}>
          {botActive ? '⏹ Stop Bot' : '🤖 Start Transcription'}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 140,
  },
  startButton: { backgroundColor: colors.primary },
  stopButton: { backgroundColor: colors.error },
  label: { color: colors.white, fontSize: 13, fontWeight: '700' },
});
