import { Stack, router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePalette } from '@/theme';
import { Button } from '@/ui/Button';
import { Txt } from '@/ui/Txt';

export default function NotFound() {
  const palette = usePalette();
  return (
    <SafeAreaView style={[styles.page, { backgroundColor: palette.ground }]}>
      <Stack.Screen options={{ title: 'Page not found' }} />
      <Txt variant="title" role="heading">There is no page here</Txt>
      <Txt>The link may be old. Every concept is on the map.</Txt>
      <Button label="Open the map" kind="main" onPress={() => router.replace('/')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 24, gap: 16, alignItems: 'flex-start', justifyContent: 'center' },
});
