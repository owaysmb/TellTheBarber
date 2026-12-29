import type { Appointment } from '@tellthebarber/shared';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { STATUS_LABELS, STATUS_TONES } from '../constants/app';
import { colors, fontSize, fontWeight, radius, spacing } from '../constants/theme';
import { formatDateKey, todayKey } from '../utils/date';
import { formatPhoneNumber, formatPrice, formatTime } from '../utils/format';
import { Badge } from './Badge';

interface AppointmentCardProps {
  appointment: Appointment;
  onPress?: () => void;
}

export function AppointmentCard({ appointment, onPress }: AppointmentCardProps) {
  const serviceNames = appointment.services.map((service) => service.name).join(', ');
  const isToday = appointment.date === todayKey();
  const timeLabel =
    appointment.startTime && appointment.endTime
      ? `${formatTime(appointment.startTime)} – ${formatTime(appointment.endTime)}`
      : formatTime(appointment.startTime);
  const hasDetails =
    appointment.totalPrice > 0 || appointment.totalDurationMinutes > 0;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.card, pressed && onPress ? styles.pressed : null]}
    >
      <View style={styles.header}>
        <View style={styles.dateBlock}>
          <Text style={styles.date}>{isToday ? 'Today' : formatDateKey(appointment.date)}</Text>
          {timeLabel ? <Text style={styles.time}>{timeLabel}</Text> : null}
        </View>
        <Badge
          label={STATUS_LABELS[appointment.status]}
          tone={STATUS_TONES[appointment.status]}
        />
      </View>

      <Text style={styles.customer}>{appointment.customerName || 'Customer'}</Text>
      <Text style={styles.contact}>
        {formatPhoneNumber(appointment.customerPhoneNumber)}
      </Text>
      <Text style={styles.services} numberOfLines={2}>
        {serviceNames || 'No services linked'}
      </Text>

      {hasDetails ? (
        <View style={styles.footer}>
          <Text style={styles.price}>{formatPrice(appointment.totalPrice)}</Text>
          <Text style={styles.duration}>{appointment.totalDurationMinutes} min</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  dateBlock: {
    gap: 2,
  },
  date: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  time: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  customer: {
    marginTop: spacing.sm,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.text,
  },
  contact: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  services: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  footer: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  duration: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
});
