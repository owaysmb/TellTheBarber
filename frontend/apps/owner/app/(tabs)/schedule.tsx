import { WEEKDAYS } from '@tellthebarber/shared';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorView } from '../../components/ErrorView';
import { LoadingView } from '../../components/LoadingView';
import { Screen } from '../../components/Screen';
import { SectionHeader } from '../../components/SectionHeader';
import { WEEKDAY_LABELS } from '../../constants/app';
import { colors, fontSize, fontWeight, spacing } from '../../constants/theme';
import { useClosedDays } from '../../hooks/useClosedDays';
import { useWorkingHours } from '../../hooks/useWorkingHours';
import { formatDateKey } from '../../utils/date';
import { formatTime } from '../../utils/format';

export default function ScheduleScreen() {
  const router = useRouter();
  const { workingHours, loading: scheduleLoading, error: scheduleError } = useWorkingHours();
  const { closedDays, loading: closedDaysLoading, error: closedDaysError } = useClosedDays();

  if (scheduleLoading || closedDaysLoading) {
    return <LoadingView message="Loading schedule..." />;
  }

  if (scheduleError || closedDaysError) {
    return (
      <Screen>
        <ErrorView message={scheduleError ?? closedDaysError ?? 'Unable to load schedule.'} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.intro}>
        <Text style={styles.introText}>
          These hours control the slots customers can book. Closed dates override the weekly
          schedule.
        </Text>
        <Button label="Edit working hours" onPress={() => router.push('/working-hours')} />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Weekly hours" />
        <Card style={styles.dayList}>
          {WEEKDAYS.map((day) => {
            const dayHours = workingHours.schedule[day];
            return (
              <View key={day} style={styles.dayRow}>
                <Text style={styles.dayName}>{WEEKDAY_LABELS[day]}</Text>
                {dayHours.isWorking ? (
                  <Text style={styles.dayHours}>
                    {formatTime(dayHours.openTime)} – {formatTime(dayHours.closeTime)}
                  </Text>
                ) : (
                  <Badge label="Closed" tone="danger" />
                )}
              </View>
            );
          })}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Booking settings"
          subtitle="Used when generating available appointment slots"
        />
        <Card style={styles.settings}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Slot interval</Text>
            <Text style={styles.settingValue}>{workingHours.slotIntervalMinutes} min</Text>
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Cleaning buffer</Text>
            <Text style={styles.settingValue}>{workingHours.bufferMinutes} min</Text>
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Booking window</Text>
            <Text style={styles.settingValue}>{workingHours.bookingWindowDays} days</Text>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <SectionHeader title="Closed days" subtitle="Upcoming dates with no appointments" />
          <Button
            label="Manage"
            variant="secondary"
            onPress={() => router.push('/closed-days')}
            style={styles.manageButton}
          />
        </View>

        {closedDays.length === 0 ? (
          <EmptyState
            title="No closed days"
            message="Add holidays or days off so customers cannot book them."
            icon="moon-outline"
            actionLabel="Add closed day"
            onAction={() => router.push('/closed-days')}
          />
        ) : (
          <Card style={styles.settings}>
            {closedDays.slice(0, 5).map((closedDay) => (
              <View key={closedDay.date} style={styles.settingRow}>
                <Text style={styles.settingLabel}>{formatDateKey(closedDay.date)}</Text>
                <Text style={styles.settingValue}>{closedDay.reason || 'Closed'}</Text>
              </View>
            ))}
          </Card>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: spacing.md,
  },
  introText: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  manageButton: {
    paddingHorizontal: spacing.lg,
    minHeight: 40,
  },
  dayList: {
    gap: 0,
  },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dayName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.text,
  },
  dayHours: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  settings: {
    gap: spacing.sm,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  settingLabel: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  settingValue: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
});
