import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppointmentCard } from '../../components/AppointmentCard';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorView } from '../../components/ErrorView';
import { LoadingView } from '../../components/LoadingView';
import { Screen } from '../../components/Screen';
import { SectionHeader } from '../../components/SectionHeader';
import { StatCard } from '../../components/StatCard';
import { ownerDisplayName } from '../../constants/ownerProfile';
import { colors, fontSize, fontWeight, spacing } from '../../constants/theme';
import { useAppointments } from '../../hooks/useAppointments';
import { formatDateKeyLong, todayKey } from '../../utils/date';
import { formatPrice } from '../../utils/format';

export default function DashboardScreen() {
  const router = useRouter();
  const { appointments, loading, error } = useAppointments();
  const today = todayKey();

  const stats = useMemo(() => {
    const activeToday = appointments.filter(
      (appointment) => appointment.date === today && appointment.status !== 'cancelled',
    );
    const pending = appointments.filter((appointment) => appointment.status === 'pending');
    const upcoming = appointments.filter(
      (appointment) =>
        appointment.date >= today &&
        (appointment.status === 'pending' || appointment.status === 'confirmed'),
    );
    const revenue = activeToday
      .filter(
        (appointment) =>
          appointment.status === 'confirmed' || appointment.status === 'completed',
      )
      .reduce((total, appointment) => total + appointment.totalPrice, 0);

    return {
      todayCount: activeToday.length,
      pendingCount: pending.length,
      upcomingCount: upcoming.length,
      revenue,
      todayAppointments: activeToday,
      pendingAppointments: pending.slice(0, 3),
    };
  }, [appointments, today]);

  if (loading) {
    return <LoadingView message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <Screen>
        <ErrorView message={error} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View>
        <Text style={styles.greeting}>Welcome back, {ownerDisplayName}</Text>
        <Text style={styles.date}>{formatDateKeyLong(today)}</Text>
      </View>

      <View style={styles.stats}>
        <StatCard label="Today" value={String(stats.todayCount)} helper="appointments" />
        <StatCard
          label="Pending"
          value={String(stats.pendingCount)}
          helper="awaiting confirmation"
          accentColor={colors.warning}
        />
        <StatCard
          label="Upcoming"
          value={String(stats.upcomingCount)}
          helper="this week and later"
          accentColor={colors.info}
        />
        <StatCard
          label="Today revenue"
          value={formatPrice(stats.revenue)}
          helper="confirmed and completed"
          accentColor={colors.success}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <SectionHeader title="Needs confirmation" />
          {stats.pendingAppointments.length > 0 ? (
            <Pressable onPress={() => router.push('/appointments')}>
              <Text style={styles.link}>View all</Text>
            </Pressable>
          ) : null}
        </View>
        {stats.pendingAppointments.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No pending requests right now.</Text>
          </Card>
        ) : (
          stats.pendingAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onPress={() => router.push(`/appointment/${appointment.id}`)}
            />
          ))
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Today's schedule" subtitle="Appointments booked for today" />
        {stats.todayAppointments.length === 0 ? (
          <EmptyState
            title="No appointments today"
            message="Once customers book, today's schedule will appear here."
            icon="calendar-outline"
          />
        ) : (
          stats.todayAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onPress={() => router.push(`/appointment/${appointment.id}`)}
            />
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  greeting: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  date: {
    marginTop: spacing.xs,
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  link: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
});
