import type { DailyWorkingHours, Weekday, WorkingHoursDocument } from '@tellthebarber/shared';
import { WEEKDAYS } from '@tellthebarber/shared';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ErrorView } from '../components/ErrorView';
import { LoadingView } from '../components/LoadingView';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { WEEKDAY_LABELS } from '../constants/app';
import { colors, fontSize, fontWeight, spacing } from '../constants/theme';
import { useWorkingHours } from '../hooks/useWorkingHours';
import { saveWorkingHours } from '../services/scheduleService';
import { getErrorMessage } from '../utils/format';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function cloneSchedule(source: Record<Weekday, DailyWorkingHours>) {
  return WEEKDAYS.reduce<Record<Weekday, DailyWorkingHours>>((schedule, day) => {
    schedule[day] = { ...source[day], breaks: [...source[day].breaks] };
    return schedule;
  }, {} as Record<Weekday, DailyWorkingHours>);
}

export default function WorkingHoursScreen() {
  const { workingHours, loading, error } = useWorkingHours();

  if (loading) {
    return <LoadingView message="Loading working hours..." />;
  }

  if (error) {
    return (
      <Screen>
        <ErrorView message={error} />
      </Screen>
    );
  }

  return <WorkingHoursForm workingHours={workingHours} />;
}

function WorkingHoursForm({ workingHours }: { workingHours: WorkingHoursDocument }) {
  const router = useRouter();
  const [schedule, setSchedule] = useState(() => cloneSchedule(workingHours.schedule));
  const [slotInterval, setSlotInterval] = useState(String(workingHours.slotIntervalMinutes));
  const [buffer, setBuffer] = useState(String(workingHours.bufferMinutes));
  const [bookingWindow, setBookingWindow] = useState(String(workingHours.bookingWindowDays));
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const updateDay = (day: Weekday, patch: Partial<DailyWorkingHours>) => {
    setSchedule((current) => ({
      ...current,
      [day]: { ...current[day], ...patch },
    }));
  };

  const validate = (): string | null => {
    for (const day of WEEKDAYS) {
      const dayHours = schedule[day];

      if (!dayHours.isWorking) {
        continue;
      }

      if (!TIME_PATTERN.test(dayHours.openTime) || !TIME_PATTERN.test(dayHours.closeTime)) {
        return `${WEEKDAY_LABELS[day]} must use 24-hour times in HH:mm format.`;
      }

      if (dayHours.openTime >= dayHours.closeTime) {
        return `${WEEKDAY_LABELS[day]} closing time must be after opening time.`;
      }
    }

    const intervalValue = Number(slotInterval);
    const bufferValue = Number(buffer);
    const windowValue = Number(bookingWindow);

    if (!Number.isInteger(intervalValue) || intervalValue <= 0) {
      return 'Slot interval must be a whole number of minutes greater than 0.';
    }

    if (!Number.isInteger(bufferValue) || bufferValue < 0) {
      return 'Cleaning buffer must be a whole number of minutes of 0 or more.';
    }

    if (!Number.isInteger(windowValue) || windowValue <= 0) {
      return 'Booking window must be a whole number of days greater than 0.';
    }

    return null;
  };

  const handleSave = async () => {
    const validationError = validate();
    setFormError(validationError);

    if (validationError) {
      return;
    }

    setSaving(true);

    try {
      await saveWorkingHours({
        schedule,
        slotIntervalMinutes: Number(slotInterval),
        bufferMinutes: Number(buffer),
        bookingWindowDays: Number(bookingWindow),
      });
      Alert.alert('Saved', 'Working hours updated successfully.');
      router.back();
    } catch (saveError) {
      setFormError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.intro}>
        Toggle the days the shop is open and set opening and closing times. Times use 24-hour
        HH:mm format.
      </Text>

      {WEEKDAYS.map((day) => {
        const dayHours = schedule[day];
        return (
          <Card key={day} style={styles.dayCard}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayName}>{WEEKDAY_LABELS[day]}</Text>
              <Switch
                value={dayHours.isWorking}
                onValueChange={(isWorking) => updateDay(day, { isWorking })}
                trackColor={{ false: colors.border, true: colors.primarySoft }}
                thumbColor={dayHours.isWorking ? colors.primary : colors.white}
              />
            </View>

            {dayHours.isWorking ? (
              <View style={styles.timeRow}>
                <TextField
                  label="Opens"
                  value={dayHours.openTime}
                  onChangeText={(openTime) => updateDay(day, { openTime })}
                  placeholder="09:00"
                  style={styles.timeField}
                  maxLength={5}
                />
                <TextField
                  label="Closes"
                  value={dayHours.closeTime}
                  onChangeText={(closeTime) => updateDay(day, { closeTime })}
                  placeholder="18:00"
                  style={styles.timeField}
                  maxLength={5}
                />
              </View>
            ) : (
              <Text style={styles.closedText}>Closed all day</Text>
            )}
          </Card>
        );
      })}

      <Card style={styles.settingsCard}>
        <Text style={styles.settingsTitle}>Booking settings</Text>
        <View style={styles.timeRow}>
          <TextField
            label="Slot interval (min)"
            value={slotInterval}
            onChangeText={setSlotInterval}
            keyboardType="number-pad"
            style={styles.timeField}
          />
          <TextField
            label="Buffer (min)"
            value={buffer}
            onChangeText={setBuffer}
            keyboardType="number-pad"
            style={styles.timeField}
          />
        </View>
        <TextField
          label="Booking window (days)"
          value={bookingWindow}
          onChangeText={setBookingWindow}
          keyboardType="number-pad"
          helperText="How far ahead customers may book."
        />
        <Text style={styles.breakNote}>
          Breaks are stored per weekday in Firestore and can be edited in a later iteration.
        </Text>
      </Card>

      {formError ? <Text style={styles.error}>{formError}</Text> : null}

      <Button label="Save working hours" onPress={handleSave} loading={saving} />
      <Button
        label="Cancel"
        variant="ghost"
        onPress={() => router.back()}
        disabled={saving}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },
  dayCard: {
    gap: spacing.md,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  timeRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  timeField: {
    flex: 1,
  },
  closedText: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  settingsCard: {
    gap: spacing.md,
  },
  settingsTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  breakNote: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    lineHeight: 18,
  },
  error: {
    fontSize: fontSize.sm,
    color: colors.danger,
  },
});
