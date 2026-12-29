import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors, fontSize, fontWeight } from '../constants/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: {
            fontSize: fontSize.md,
            fontWeight: fontWeight.semibold,
          },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="appointment/[id]" options={{ title: 'Appointment' }} />
        <Stack.Screen name="service-form" options={{ title: 'Service' }} />
        <Stack.Screen name="working-hours" options={{ title: 'Working hours' }} />
        <Stack.Screen name="closed-days" options={{ title: 'Closed days' }} />
      </Stack>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
