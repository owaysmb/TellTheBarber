import type { Appointment, AppointmentStatus } from '@tellthebarber/shared';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorView } from '../../components/ErrorView';
import { LoadingView } from '../../components/LoadingView';
import { Screen } from '../../components/Screen';
import { STATUS_LABELS, STATUS_TONES } from '../../constants/app';
import { colors, fontSize, fontWeight, spacing } from '../../constants/theme';
import {
  subscribeToAppointment,
  updateAppointmentStatus,
} from '../../services/appointmentsService';
import { formatDateKeyLong } from '../../utils/date';
import { formatDuration, formatPhoneNumber, formatPrice, formatTime, getErrorMessage } from '../../utils/format';

interface ActionConfig {
  label: string;
  status: AppointmentStatus;
  variant: 'primary' | 'secondary' | 'danger';
}

function getActions(status: AppointmentStatus): ActionConfig[] {
  if (status === 'pending') {
    return [
      { label: 'Confirm appointment', status: 'confirmed', variant: 'primary' },
      { label: 'Cancel appointment', status: 'cancelled', variant: 'danger' },
    ];
  }

  if (status === 'confirmed') {
    return [
      { label: 'Mark as completed', status: 'completed', variant: 'primary' },
      { label: 'Cancel appointment', status: 'cancelled', variant: 'danger' },
    ];
  }

  return [];
}

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!id) {
      return;
    }

    const unsubscribe = subscribeToAppointment(
      id,
      (nextAppointment) => {
        setAppointment(nextAppointment);
        setError(null);
        setLoading(false);
      },
      (message) => {
        setError(message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [id]);

  const handleStatusChange = (status: AppointmentStatus) => {
    if (!appointment) {
      return;
    }

    Alert.alert(
      'Update appointment',
      `Mark this appointment as ${STATUS_LABELS[status].toLowerCase()}?`,
      [
        { text: 'Keep current', style: 'cancel' },
        {
          text: 'Update',
          onPress: async () => {
            setUpdating(true);
            setActionError(null);

            try {
              await updateAppointmentStatus(appointment.id, status);
            } catch (updateError) {
              setActionError(getErrorMessage(updateError));
            } finally {
              setUpdating(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return <LoadingView message="Loading appointment..." />;
  }

  if (error) {
    return (
      <Screen>
        <ErrorView message={error} />
      </Screen>
    );
  }

  if (!appointment) {
    return (
      <Screen>
        <EmptyState
          title="Appointment not found"
          message="This appointment may have been removed."
          icon="calendar-clear-outline"
        />
      </Screen>
    );
  }

  const actions = getActions(appointment.status);
  const timeLabel =
    appointment.startTime && appointment.endTime
      ? `${formatTime(appointment.startTime)} – ${formatTime(appointment.endTime)}`
      : formatTime(appointment.startTime);

  return (
    <Screen>
      <Card>
        <View style={styles.statusRow}>
          <Text style={styles.date}>{formatDateKeyLong(appointment.date)}</Text>
          <Badge
            label={STATUS_LABELS[appointment.status]}
            tone={STATUS_TONES[appointment.status]}
          />
        </View>
        {timeLabel ? <Text style={styles.time}>{timeLabel}</Text> : null}
        {appointment.totalDurationMinutes > 0 ? (
          <Text style={styles.duration}>
            {formatDuration(appointment.totalDurationMinutes)} total
          </Text>
        ) : null}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Customer</Text>
        <Text style={styles.customerName}>{appointment.customerName || 'Customer'}</Text>
        <Text style={styles.meta}>{formatPhoneNumber(appointment.customerPhoneNumber)}</Text>
        {appointment.notes ? <Text style={styles.notes}>{appointment.notes}</Text> : null}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Services</Text>
        {appointment.services.length === 0 ? (
          <Text style={styles.meta}>No services linked.</Text>
        ) : (
          appointment.services.map((service) => (
            <View key={`${appointment.id}-${service.serviceId}`} style={styles.serviceRow}>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.meta}>{formatDuration(service.durationMinutes)}</Text>
              </View>
              <Text style={styles.servicePrice}>{formatPrice(service.price)}</Text>
            </View>
          ))
        )}
        {appointment.services.length > 0 ? (
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatPrice(appointment.totalPrice)}</Text>
          </View>
        ) : null}
      </Card>

      {actionError ? <Text style={styles.actionError}>{actionError}</Text> : null}

      {actions.length > 0 ? (
        <View style={styles.actions}>
          {actions.map((action) => (
            <Button
              key={action.status}
              label={action.label}
              variant={action.variant}
              loading={updating}
              onPress={() => handleStatusChange(action.status)}
            />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  date: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  time: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  duration: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  cardTitle: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  customerName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  meta: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  notes: {
    marginTop: spacing.sm,
    fontSize: fontSize.sm,
    color: colors.text,
    lineHeight: 20,
  },
  serviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  serviceInfo: {
    flex: 1,
    gap: 2,
  },
  serviceName: {
    fontSize: fontSize.md,
    color: colors.text,
  },
  servicePrice: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  totalRow: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  totalValue: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  actions: {
    gap: spacing.md,
  },
  actionError: {
    fontSize: fontSize.sm,
    color: colors.danger,
    textAlign: 'center',
  },
});
