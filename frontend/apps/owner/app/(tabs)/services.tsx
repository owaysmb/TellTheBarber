import { useRouter } from 'expo-router';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorView } from '../../components/ErrorView';
import { LoadingView } from '../../components/LoadingView';
import { ServiceCard } from '../../components/ServiceCard';
import { colors, fontSize, spacing } from '../../constants/theme';
import { useServices } from '../../hooks/useServices';
import {
  deleteService,
  setServiceActive,
} from '../../services/servicesService';
import { getErrorMessage } from '../../utils/format';

export default function ServicesScreen() {
  const router = useRouter();
  const { services, loading, error } = useServices();

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await setServiceActive(id, isActive);
    } catch (toggleError) {
      Alert.alert('Unable to update service', getErrorMessage(toggleError));
    }
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete service',
      `Delete "${name}" permanently? Existing appointments keep their recorded service details.`,
      [
        { text: 'Keep service', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteService(id);
            } catch (deleteError) {
              Alert.alert('Unable to delete service', getErrorMessage(deleteError));
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return <LoadingView message="Loading services..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <FlatList
        data={services}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="No services yet"
            message="Add your first service so customers can start booking."
            icon="cut-outline"
            actionLabel="Add service"
            onAction={() => router.push('/service-form')}
          />
        }
        renderItem={({ item }) => (
          <ServiceCard
            service={item}
            onEdit={() => router.push(`/service-form?id=${item.id}`)}
            onDelete={() => handleDelete(item.id, item.name)}
            onToggleActive={(isActive) => handleToggleActive(item.id, isActive)}
          />
        )}
        ListFooterComponent={
          error ? (
            <ErrorView message={error} />
          ) : (
            <Text style={styles.footer}>
              Inactive services stay in the list but customers cannot book them.
            </Text>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  intro: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },
  footer: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
