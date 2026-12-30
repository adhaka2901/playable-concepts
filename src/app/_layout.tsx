import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ProgressProvider } from '@/progress/ProgressProvider';
import { usePalette } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const palette = usePalette();
  const [loaded, error] = useFonts({
    AtkinsonHyperlegibleMono_400Regular: require('@/assets/fonts/AtkinsonHyperlegibleMono_400Regular.ttf'),
    AtkinsonHyperlegibleNext_400Regular: require('@/assets/fonts/AtkinsonHyperlegibleNext_400Regular.ttf'),
    AtkinsonHyperlegibleNext_700Bold: require('@/assets/fonts/AtkinsonHyperlegibleNext_700Bold.ttf'),
    Gabarito_700Bold: require('@/assets/fonts/Gabarito_700Bold.ttf'),
  });
  // If a font fails to load, carry on with the system font.
  const ready = loaded || error !== null;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.ground } }} />
      </ProgressProvider>
    </SafeAreaProvider>
  );
}
