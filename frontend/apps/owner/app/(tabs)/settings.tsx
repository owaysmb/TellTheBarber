import Constants from 'expo-constants';
import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { SectionHeader } from '../../components/SectionHeader';
import { ownerDisplayName } from '../../constants/ownerProfile';
import { colors, fontSize, fontWeight, spacing } from '../../constants/theme';
import { useWorkingHours } from '../../hooks/useWorkingHours';
import { isFirebaseConfigured } from '../../services/firebase';

export default function SettingsScreen() {
  const { workingHours } = useWorkingHours();

  return (
    <Screen>
      <SectionHeader title="Console" subtitle="Open access without sign-in" />
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{ownerDisplayName}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Access</Text>
          <Badge label="No sign-in required" tone="warning" />
        </View>
      </Card>

      <SectionHeader title="Shop configuration" subtitle="Shared with the customer app" />
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Booking window</Text>
          <Text style={styles.value}>{workingHours.bookingWindowDays} days</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Slot interval</Text>
          <Text style={styles.value}>{workingHours.slotIntervalMinutes} min</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Cleaning buffer</Text>
          <Text style={styles.value}>{workingHours.bufferMinutes} min</Text>
        </View>
      </Card>

      <SectionHeader title="Environment" />
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Firebase</Text>
          <Badge
            label={isFirebaseConfigured ? 'Configured' : 'Missing configuration'}
            tone={isFirebaseConfigured ? 'success' : 'danger'}
          />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>App version</Text>
          <Text style={styles.value}>{Constants.expoConfig?.version ?? '1.0.0'}</Text>
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  value: {
    flexShrink: 1,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.text,
    textAlign: 'right',
  },
});
