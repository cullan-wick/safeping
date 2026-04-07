import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider } from '@/utils/storage';
import { Colors } from '@/constants/theme';
import 'react-native-reanimated';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.background },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="setup/threshold" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="setup/contacts" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="history/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="result/safe" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="result/alert" options={{ animation: 'fade', gestureEnabled: false }} />
        </Stack>
        <StatusBar style="light" />
      </AppProvider>
    </GestureHandlerRootView>
  );
}
