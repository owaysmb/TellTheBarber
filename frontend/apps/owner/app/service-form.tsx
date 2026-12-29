import type { Service } from '@tellthebarber/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { LoadingView } from '../components/LoadingView';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { colors, fontSize, spacing } from '../constants/theme';
import { useServices } from '../hooks/useServices';
import {
  createService,
  updateService,
  type ServiceInput,
} from '../services/servicesService';
import { getErrorMessage } from '../utils/format';

interface FormErrors {
  name?: string;
  price?: string;
  duration?: string;
}

export default function ServiceFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { services, loading } = useServices();
  const existingService = id ? services.find((service) => service.id === id) : undefined;

  if (id && loading) {
    return <LoadingView message="Loading service..." />;
  }

  if (id && !existingService) {
    return (
      <Screen>
        <EmptyState
          title="Service not found"
          message="This service may have been deleted."
          icon="cut-outline"
        />
      </Screen>
    );
  }

  return (
    <ServiceForm
      key={existingService?.id ?? 'new-service'}
      existingService={existingService}
    />
  );
}

function ServiceForm({ existingService }: { existingService?: Service }) {
  const router = useRouter();
  const [name, setName] = useState(existingService?.name ?? '');
  const [description, setDescription] = useState(existingService?.description ?? '');
  const [price, setPrice] = useState(existingService ? existingService.price.toFixed(2) : '');
  const [duration, setDuration] = useState(
    existingService ? String(existingService.durationMinutes) : '',
  );
  const [isActive, setIsActive] = useState(existingService?.isActive ?? true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const validate = (): ServiceInput | null => {
    const nextErrors: FormErrors = {};
    const parsedPrice = Number(price);
    const parsedDuration = Number(duration);

    if (!name.trim()) {
      nextErrors.name = 'Service name is required.';
    }

    if (!price.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      nextErrors.price = 'Enter a valid price of 0 or more.';
    }

    if (!duration.trim() || Number.isNaN(parsedDuration) || parsedDuration <= 0) {
      nextErrors.duration = 'Enter a duration in minutes greater than 0.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return null;
    }

    return {
      name: name.trim(),
      description: description.trim(),
      price: Math.round(parsedPrice * 100) / 100,
      durationMinutes: Math.round(parsedDuration),
      isActive,
    };
  };

  const handleSave = async () => {
    setSubmitError(null);
    const input = validate();

    if (!input) {
      return;
    }

    setSaving(true);

    try {
      if (existingService) {
        await updateService(existingService.id, input);
      } else {
        await createService(input);
      }

      router.back();
    } catch (saveError) {
      setSubmitError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Card style={styles.form}>
        <TextField
          label="Service name"
          value={name}
          onChangeText={setName}
          placeholder="Haircut"
          error={errors.name}
          maxLength={60}
        />
        <TextField
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Short description shown to customers"
          multiline
          maxLength={200}
        />
        <View style={styles.row}>
          <TextField
            label="Price (JD)"
            value={price}
            onChangeText={setPrice}
            placeholder="10.00"
            keyboardType="decimal-pad"
            error={errors.price}
            style={styles.half}
          />
          <TextField
            label="Duration (minutes)"
            value={duration}
            onChangeText={setDuration}
            placeholder="30"
            keyboardType="number-pad"
            error={errors.duration}
            style={styles.half}
          />
        </View>
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text style={styles.switchLabel}>Bookable</Text>
            <Text style={styles.switchHelper}>
              Inactive services are hidden from customer booking.
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: colors.border, true: colors.primarySoft }}
            thumbColor={isActive ? colors.primary : colors.white}
          />
        </View>

        {submitError ? <Text style={styles.error}>{submitError}</Text> : null}

        <Button
          label={existingService ? 'Save changes' : 'Create service'}
          onPress={handleSave}
          loading={saving}
        />
        <Button
          label="Cancel"
          variant="ghost"
          onPress={() => router.back()}
          disabled={saving}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  switchText: {
    flex: 1,
    gap: 2,
  },
  switchLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  switchHelper: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  error: {
    fontSize: fontSize.sm,
    color: colors.danger,
  },
});
