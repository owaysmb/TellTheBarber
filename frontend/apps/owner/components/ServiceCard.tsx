import type { Service } from '@tellthebarber/shared';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { colors, fontSize, fontWeight, radius, spacing } from '../constants/theme';
import { formatDuration, formatPrice } from '../utils/format';
import { Badge } from './Badge';

interface ServiceCardProps {
  service: Service;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: (isActive: boolean) => void;
}

export function ServiceCard({
  service,
  onEdit,
  onDelete,
  onToggleActive,
}: ServiceCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{service.name}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>{formatDuration(service.durationMinutes)}</Text>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.price}>{formatPrice(service.price)}</Text>
          </View>
        </View>
        <Badge
          label={service.isActive ? 'Active' : 'Inactive'}
          tone={service.isActive ? 'success' : 'neutral'}
        />
      </View>

      {service.description ? (
        <Text style={styles.description}>{service.description}</Text>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.toggleRow}>
          <Switch
            value={service.isActive}
            onValueChange={onToggleActive}
            trackColor={{ false: colors.border, true: colors.primarySoft }}
            thumbColor={service.isActive ? colors.primary : colors.white}
          />
          <Text style={styles.toggleLabel}>Bookable</Text>
        </View>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={onEdit}
            style={({ pressed }) => [styles.action, pressed ? styles.pressed : null]}
          >
            <Text style={styles.editLabel}>Edit</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onDelete}
            style={({ pressed }) => [styles.action, pressed ? styles.pressed : null]}
          >
            <Text style={styles.deleteLabel}>Delete</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  meta: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  dot: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  price: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },
  description: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },
  footer: {
    marginTop: spacing.xs,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  toggleLabel: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  action: {
    paddingVertical: spacing.xs,
  },
  pressed: {
    opacity: 0.6,
  },
  editLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },
  deleteLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.danger,
  },
});
