import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ErrorView } from '../components/ErrorView';
import { LoadingView } from '../components/LoadingView';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { TextField } from '../components/TextField';
import { colors, fontSize, fontWeight, spacing } from '../constants/theme';
import { useClosedDays } from '../hooks/useClosedDays';
import { addClosedDay, removeClosedDay } from '../services/scheduleService';
import { formatDateKeyLong, parseDateKey, todayKey } from '../utils/date';
import { getErrorMessage } from '../utils/format';

export default function ClosedDaysScreen() {
  const { closedDays, loading, error } = useClosedDays();
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    setFormError(null);
    const trimmedDate = date.trim();

    if (!parseDateKey(trimmedDate)) {
      setFormError('Enter a valid date in YYYY-MM-DD format.');
      return;
    }

    if (trimmedDate < todayKey()) {
      setFormError('Closed days must be today or later.');
      return;
    }

    if (closedDays.some((closedDay) => closedDay.date === trimmedDate)) {
      setFormError('This date is already marked as closed.');
      return;
    }

    setSaving(true);

    try {
      await addClosedDay(trimmedDate, reason);
      setDate('');
      setReason('');
    } catch (saveError) {
      setFormError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (closedDate: string) => {
    Alert.alert('Remove closed day', `Reopen the shop on ${formatDateKeyLong(closedDate)}?`, [
      { text: 'Keep closed', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeClosedDay(closedDate);
          } catch (deleteError) {
            Alert.alert('Unable to remove closed day', getErrorMessage(deleteError));
          }
        },
      },
    ]);
  };

  if (loading) {
    return <LoadingView message="Loading closed days..." />;
  }

  if (error) {
    return (
      <Screen>
        <ErrorView message={error} />
      </Screen>
    );
  }

  const upcomingClosedDays = closedDays.filter((closedDay) => closedDay.date >= todayKey());

  return (
    <Screen>
      <Text style={styles.intro}>
        Closed days override the weekly schedule. Customers cannot book any slot on these dates.
      </Text>

      <Card style={styles.form}>
        <TextField
          label="Date"
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          keyboardType="numbers-and-punctuation"
          maxLength={10}
          helperText={`Today is ${todayKey()}.`}
        />
        <TextField
          label="Reason (optional)"
          value={reason}
          onChangeText={setReason}
          placeholder="Public holiday"
          maxLength={120}
        />
        {formError ? <Text style={styles.error}>{formError}</Text> : null}
        <Button label="Add closed day" onPress={handleAdd} loading={saving} />
      </Card>

      <SectionHeader
        title="Upcoming closed days"
        subtitle={`${upcomingClosedDays.length} date(s) scheduled`}
      />

      {upcomingClosedDays.length === 0 ? (
        <EmptyState
          title="No upcoming closed days"
          message="Add a holiday or day off above."
          icon="moon-outline"
        />
      ) : (
        upcomingClosedDays.map((closedDay) => (
          <Card key={closedDay.date} style={styles.closedDayCard}>
            <View style={styles.closedDayInfo}>
              <Text style={styles.closedDayDate}>{formatDateKeyLong(closedDay.date)}</Text>
              <Text style={styles.closedDayReason}>{closedDay.reason || 'Closed'}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => handleDelete(closedDay.date)}
              style={({ pressed }) => (pressed ? styles.pressed : null)}
            >
              <Text style={styles.removeLabel}>Remove</Text>
            </Pressable>
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },
  form: {
    gap: spacing.md,
  },
  error: {
    fontSize: fontSize.sm,
    color: colors.danger,
  },
  closedDayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  closedDayInfo: {
    flex: 1,
    gap: 2,
  },
  closedDayDate: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  closedDayReason: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  removeLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.danger,
  },
  pressed: {
    opacity: 0.6,
  },
});
