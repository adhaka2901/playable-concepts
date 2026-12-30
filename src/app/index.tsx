import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TodayPanel } from '@/home/TodayPanel';
import { TrackMap } from '@/home/TrackMap';
import { WIDE, usePalette } from '@/theme';
import { Txt } from '@/ui/Txt';

export default function Home() {
  const palette = usePalette();
  const wide = useWindowDimensions().width >= WIDE;
  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: palette.ground }]}>
      <Stack.Screen options={{ title: 'Playable Concepts' }} />
      <ScrollView contentContainerStyle={[styles.page, wide && styles.widePage]}>
        <View style={wide ? styles.side : styles.top}>
          <Txt variant="display" role="heading" aria-level={1}>Playable Concepts</Txt>
          <Txt variant="lead">
            Learn deep learning by playing with it. Follow the track from the top. Each idea uses the ones before it.
          </Txt>
          <TodayPanel />
        </View>
        <View style={wide && styles.map}>
          <TrackMap />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { padding: 16, paddingTop: 28, paddingBottom: 48, gap: 28, width: '100%', maxWidth: 1120, alignSelf: 'center' },
  widePage: { flexDirection: 'row', gap: 64, paddingHorizontal: 32, paddingTop: 48 },
  top: { gap: 14 },
  side: { width: 380, gap: 18 },
  map: { flex: 1 },
});
