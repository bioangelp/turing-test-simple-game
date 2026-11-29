import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';

export default function ResolutionScreen({ navigation, route }) {
  const opponentType = route.params?.opponentType === 'human' ? 'human' : 'ai';
  const [guess, setGuess] = useState(null);

  const revealed = guess !== null;
  const correct = guess === opponentType;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        {!revealed ? (
          <>
            <Text style={styles.title}>Time to decide</Text>
            <Text style={styles.subtitle}>The chat is locked. Who were you talking to?</Text>
            <Pressable style={[styles.button, styles.human]} onPress={() => setGuess('human')} accessibilityRole="button">
              <Text style={styles.buttonText}>🎓 Was it a human?</Text>
            </Pressable>
            <Pressable style={[styles.button, styles.ai]} onPress={() => setGuess('ai')} accessibilityRole="button">
              <Text style={styles.buttonText}>🤖 Was it an AI?</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.bigEmoji}>{correct ? '🎉' : '😅'}</Text>
            <Text style={[styles.title, { color: correct ? colors.primary : colors.danger }]}>
              {correct ? 'Correct!' : 'Wrong!'}
            </Text>
            <Text style={styles.subtitle}>
              Your opponent was {opponentType === 'human' ? 'a human student 🎓' : 'an AI 🤖'}.
            </Text>
            <Pressable
              style={[styles.button, styles.human]}
              onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Home' }] })}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>Play again</Text>
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'stretch' },
  bigEmoji: { fontSize: 72, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 30, fontWeight: '800', color: colors.text, textAlign: 'center' },
  subtitle: { fontSize: 16, color: colors.muted, textAlign: 'center', marginTop: 8, marginBottom: 32 },
  button: { borderRadius: 28, paddingVertical: 16, alignItems: 'center', marginBottom: 14 },
  human: { backgroundColor: colors.primary },
  ai: { backgroundColor: '#5B4BC4' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
