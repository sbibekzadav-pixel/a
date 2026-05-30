import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#060813' }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor="#060813" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#060813' } }}>
          <Stack.Screen name="index" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
