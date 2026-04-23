import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ActionItem } from '../store/actionItemsSlice';
import { colors } from '../theme/colors';

interface Props {
  item: ActionItem;
  onToggle: (id: number) => void;
  onDelete?: (id: number) => void;
}

const PRIORITY_COLORS = {
  HIGH: colors.error,
  MEDIUM: colors.warning,
  LOW: colors.success,
};

export default function ActionItemCard({ item, onToggle, onDelete }: Props) {
  const priorityColor = PRIORITY_COLORS[item.priority];

  return (
    <View style={[styles.card, item.completed && styles.completed]}>
      <TouchableOpacity style={styles.checkbox} onPress={() => onToggle(item.id)}>
        <View style={[styles.check, item.completed && styles.checkDone]}>
          {item.completed && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, item.completed && styles.strikethrough]} numberOfLines={2}>
          {item.title}
        </Text>

        <View style={styles.meta}>
          <View style={[styles.priorityBadge, { borderColor: priorityColor }]}>
            <Text style={[styles.priority, { color: priorityColor }]}>{item.priority}</Text>
          </View>
          {item.assignee && <Text style={styles.assignee}>👤 {item.assignee}</Text>}
          {item.dueDate && <Text style={styles.due}>📅 {new Date(item.dueDate).toLocaleDateString()}</Text>}
        </View>
      </View>

      {onDelete && (
        <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  completed: { opacity: 0.6 },
  checkbox: { padding: 4, marginRight: 10, marginTop: 2 },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkmark: { color: colors.white, fontSize: 13, fontWeight: '700' },
  content: { flex: 1 },
  title: { color: colors.text, fontSize: 14, fontWeight: '500', marginBottom: 6, lineHeight: 20 },
  strikethrough: { textDecorationLine: 'line-through', color: colors.textMuted },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  priorityBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  priority: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  assignee: { fontSize: 11, color: colors.textSecondary },
  due: { fontSize: 11, color: colors.textSecondary },
  deleteBtn: { padding: 6 },
  deleteText: { color: colors.textMuted, fontSize: 14 },
});
