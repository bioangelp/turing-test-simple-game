import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors } from '../theme';

/** Limit indicator: animated bar + "n/max" counter. */
export default function ProgressBar({ current, max }) {
  const ratio = useSharedValue(0);

  useEffect(() => {
    ratio.value = withTiming(Math.min(current / max, 1), { duration: 300 });
  }, [current, max, ratio]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${ratio.value * 100}%` }));

  return (
    <View style={styles.container} accessibilityLabel={`${current} of ${max} messages sent`}>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      <Text style={styles.counter}>
        {current}/{max}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.accent, borderRadius: 4 },
  counter: { color: '#fff', fontWeight: '700', marginLeft: 10, minWidth: 30, textAlign: 'right' },
});
