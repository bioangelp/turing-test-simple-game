import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LottieView from 'lottie-react-native';
import { MATCHMAKING_TIMEOUT_MS } from '../config';
import { joinHumanQueue } from '../services/mockBackend';
import { colors } from '../theme';

// Cosmetic delay so the animation is visible when the AI is chosen instantly.
const AI_CONNECT_DELAY_MS = 1800;

export default function MatchmakingScreen({ navigation }) {
  const [status, setStatus] = useState('Searching for an opponent...');
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const finished = useRef(false);

  useEffect(() => {
    finished.current = false;
    setError(null);
    const timers = [];
    let queue = null;

    const goToChat = (opponentType) => {
      if (finished.current) return; // guards against timeout/queue race
      finished.current = true;
      // replace: the user must not navigate back into matchmaking.
      navigation.replace('ChatRoom', { opponentType });
    };

    try {
      // 50/50 coin flip: heads -> human queue, tails -> AI.
      const isHeads = Math.random() < 0.5;

      if (isHeads) {
        setStatus('Waiting in the queue...');
        queue = joinHumanQueue();
        // After MATCHMAKING_TIMEOUT_MS without a human, fall back to the AI.
        timers.push(setTimeout(() => goToChat('ai'), MATCHMAKING_TIMEOUT_MS));
        queue.promise.then(() => goToChat('human')).catch(() => {
          /* cancelled on unmount */
        });
      } else {
        timers.push(setTimeout(() => goToChat('ai'), AI_CONNECT_DELAY_MS));
      }
    } catch (e) {
      setError(e?.message || 'Could not join the matchmaking queue.');
    }

    return () => {
      finished.current = true;
      timers.forEach(clearTimeout);
      queue?.cancel();
    };
  }, [navigation, attempt]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <LottieView
          source={require('../../assets/animations/loading.json')}
          autoPlay
          loop
          style={styles.lottie}
        />
        <Text style={styles.title}>Finding your match</Text>
        <Text style={styles.status}>{error || status}</Text>
        {error && (
          <Pressable style={styles.button} onPress={() => setAttempt((n) => n + 1)}>
            <Text style={styles.buttonText}>Retry</Text>
          </Pressable>
        )}
      </View>
      <Pressable onPress={() => navigation.goBack()} style={styles.cancel} accessibilityRole="button">
        <Text style={styles.cancelText}>Cancel</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lottie: { width: 220, height: 220 },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginTop: 8 },
  status: { fontSize: 15, color: colors.muted, marginTop: 8, textAlign: 'center' },
  button: { marginTop: 16, backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  buttonText: { color: '#fff', fontWeight: '700' },
  cancel: { alignItems: 'center', padding: 12 },
  cancelText: { color: colors.danger, fontSize: 16, fontWeight: '600' },
});
