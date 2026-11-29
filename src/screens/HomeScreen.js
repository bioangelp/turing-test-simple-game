import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { MAX_MESSAGES } from '../config';
import { colors } from '../theme';

const RULES = [
  `You will chat with a stranger. It is either a human student or an AI.`,
  `You can send exactly ${MAX_MESSAGES} messages. Make them count.`,
  `Stickers work too: [happy] [angry] [confused] [sad] [dog]`,
  `After message ${MAX_MESSAGES} the chat locks and you must guess: human or AI?`,
];

export default function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.emoji}>🤖 ↔ 🎓</Text>
        <Text style={styles.title}>The Turing Test</Text>
        <Text style={styles.subtitle}>Human or machine?</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Rules</Text>
        {RULES.map((rule, i) => (
          <View key={i} style={styles.ruleRow}>
            <Text style={styles.ruleIndex}>{i + 1}</Text>
            <Text style={styles.ruleText}>{rule}</Text>
          </View>
        ))}
      </View>

      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={() => navigation.navigate('Matchmaking')}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>Find Match</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary, padding: 20, justifyContent: 'space-between' },
  header: { alignItems: 'center', marginTop: 24 },
  emoji: { fontSize: 44, marginBottom: 8 },
  title: { fontSize: 32, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 20 },
  cardTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 12 },
  ruleRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  ruleIndex: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '700',
    marginRight: 12,
    overflow: 'hidden',
  },
  ruleText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22 },
  button: { backgroundColor: colors.accent, borderRadius: 28, paddingVertical: 16, alignItems: 'center', marginBottom: 8 },
  buttonPressed: { opacity: 0.8 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
