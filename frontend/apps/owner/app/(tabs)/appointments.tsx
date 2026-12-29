import type { Appointment, AppointmentStatus } from '@tellthebarber/shared';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppointmentCard } from '../../components/AppointmentCard';
import { EmptyState } from '../../components/EmptyState';
import { ErrorView } from '../../components/ErrorView';
import { LoadingView } from '../../components/LoadingView';
import { APPOINTMENT_FILTERS } from '../../constants/app';
import { colors, fontSize, fontWeight, radius, spacing } from '../../constants/theme';
import { useAppointments } from '../../hooks/useAppointments';
import { todayKey } from '../../utils/date';

type AppointmentFilter = AppointmentStatus | 'all';

function sortAppointments(appointments: Appointment[], today: string): Appointment[] {
  const priority = (appointment: Appointment) => {
    if (appointment.status === 'pending') {
      return 0;
    }

    return appointment.date >= today ? 1 : 2;
  };

  return [...appointments].sort((first, second) => {
    const priorityDifference = priority(first) - priority(second);
    if (priorityDifference !== 0) {
      return priorityDifference;
    }

    if (priority(first) === 2) {
      return second.date.localeCompare(first.date);
    }

    return `${first.date} ${first.startTime}`.localeCompare(`${second.date} ${second.startTime}`);
  });
}

export default function AppointmentsScreen() {
  const router = useRouter();
  const { appointments, loading, error } = useAppointments();
  const [filter, setFilter] = useState<AppointmentFilter>('all');
  const today = todayKey();

  const filteredAppointments = useMemo(() => {
    const sorted = sortAppointments(appointments, today);

    if (filter === 'all') {
      return sorted;
    }

    return sorted.filter((appointment) => appointment.status === filter);
  }, [appointments, filter, today]);

  if (loading) {
    return <LoadingView message="Loading appointments..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <View style={styles.filtersWrapper}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={APPOINTMENT_FILTERS}
          keyExtractor={(item) => item.value}
          contentContainerStyle={styles.filters}
          renderItem={({ item }) => {
            const isSelected = item.value === filter;
            return (
              <Pressable
                accessibilityRole="button"
                onPress={() => setFilter(item.value)}
                style={[styles.chip, isSelected ? styles.chipSelected : null]}
              >
                <Text style={[styles.chipLabel, isSelected ? styles.chipLabelSelected : null]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {error ? (
        <ErrorView message={error} />
      ) : (
        <FlatList
          data={filteredAppointments}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              title="No appointments"
              message={
                filter === 'all'
                  ? 'New customer bookings will appear here.'
                  : 'No appointments match this filter.'
              }
              icon="calendar-outline"
            />
          }
          renderItem={({ item }) => (
            <AppointmentCard
              appointment={item}
              onPress={() => router.push(`/appointment/${item.id}`)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filtersWrapper: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filters: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  chipLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textMuted,
  },
  chipLabelSelected: {
    color: colors.white,
    fontWeight: fontWeight.semibold,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
});
