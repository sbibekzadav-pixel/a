import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { View } from 'react-native';
import { AnimatedSplash } from './components/AnimatedSplash';
import AppRoot from './src/AppRoot';

export default function App() {
  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
  });
  const [splashDone, setSplashDone] = useState(false);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#060813' }}>
      <AppRoot />
      {!splashDone && (
        <AnimatedSplash onFinish={() => setSplashDone(true)} />
      )}
    </View>
  );
}
