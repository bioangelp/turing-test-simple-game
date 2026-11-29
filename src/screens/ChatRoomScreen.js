import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import MessageBubble from '../components/MessageBubble';
import ProgressBar from '../components/ProgressBar';
import TypingIndicator from '../components/TypingIndicator';
import { MAX_MESSAGES, MAX_TYPING_DELAY_MS, TYPING_MS_PER_CHAR } from '../config';
import { fetchAIReply } from '../services/openRouter';
import { createId, fetchHumanReply } from '../services/mockBackend';
import { STICKERS } from '../utils/stickerParser';
import { colors } from '../theme';
import styles from './ChatRoomScreen.styles';

export default function ChatRoomScreen({ navigation, route }) {
  const opponentType = route.params?.opponentType === 'human' ? 'human' : 'ai';

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sentCount, setSentCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  const listRef = useRef(null);
  const timerRef = useRef(null);
  const abortRef = useRef(null);
  const mountedRef = useRef(true);

  const isLocked = sentCount >= MAX_MESSAGES;
  const canSend = !isLocked && !isTyping && input.trim().length > 0;
  // Guess button appears once the last reply (or error) has been delivered.
  const showGuess = isLocked && !isTyping;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(timerRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const scrollToEnd = useCallback(() => {
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  }, []);

  const pushMessage = useCallback(
    (sender, text) => {
      setMessages((prev) => [...prev, { id: createId('msg'), sender, text }]);
      scrollToEnd();
    },
    [scrollToEnd]
  );

  /** Gets the opponent reply (AI via OpenRouter or simulated human) and shows it after the latency. */
  const requestReply = useCallback(
    async (history) => {
      setIsTyping(true);
      scrollToEnd();

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const reply =
          opponentType === 'ai' ? await fetchAIReply(history, controller.signal) : await fetchHumanReply();
        if (!mountedRef.current) return;

        // Simulated latency: reply length * 50ms (typing indicator stays visible meanwhile).
        const delay = Math.min(reply.length * TYPING_MS_PER_CHAR, MAX_TYPING_DELAY_MS);
        timerRef.current = setTimeout(() => {
          if (!mountedRef.current) return;
          pushMessage('opponent', reply);
          setIsTyping(false);
        }, delay);
      } catch (error) {
        if (!mountedRef.current || error.name === 'AbortError') return;
        pushMessage('system', `Connection error: ${error.message}`);
        setIsTyping(false);
      }
    },
    [opponentType, pushMessage, scrollToEnd]
  );

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isLocked || isTyping) return;

    const nextMessages = [...messages, { id: createId('msg'), sender: 'me', text }];

    setMessages(nextMessages);
    setSentCount((n) => n + 1);
    setInput('');
    scrollToEnd();

    // Chat history for the model (system errors excluded).
    const history = nextMessages
      .filter((m) => m.sender !== 'system')
      .map((m) => ({ role: m.sender === 'me' ? 'user' : 'assistant', content: m.text }));

    requestReply(history);
  }, [input, isLocked, isTyping, messages, requestReply, scrollToEnd]);

  const goToResolution = () => navigation.replace('Resolution', { opponentType });

  const insertSticker = (tag) => setInput((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}[${tag}]`);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Anonymous stranger</Text>
        <Text style={styles.headerSub}>{isTyping ? 'typing...' : 'online'}</Text>
        <ProgressBar current={sentCount} max={MAX_MESSAGES} />
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          style={styles.flex}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          ListEmptyComponent={
            <Text style={styles.empty}>Say hi! You have {MAX_MESSAGES} messages to figure out who this is.</Text>
          }
          ListFooterComponent={isTyping ? <TypingIndicator /> : null}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={scrollToEnd}
          keyboardShouldPersistTaps="handled"
        />

        {showGuess ? (
          <View style={styles.lockedBar}>
            <Text style={styles.lockedText}>🔒 Chat locked — you used all {MAX_MESSAGES} messages.</Text>
            <Pressable style={styles.guessButton} onPress={goToResolution} accessibilityRole="button">
              <Text style={styles.guessText}>Make your guess</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.footer}>
            <View style={styles.stickerRow}>
              {Object.keys(STICKERS).map((tag) => (
                <Pressable
                  key={tag}
                  style={styles.stickerChip}
                  onPress={() => insertSticker(tag)}
                  disabled={isLocked || isTyping}
                  accessibilityLabel={`Insert ${tag} sticker`}
                >
                  <Text style={styles.stickerEmoji}>{STICKERS[tag].emoji}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={input}
                onChangeText={setInput}
                placeholder={isTyping ? 'Waiting for reply...' : 'Type a message'}
                placeholderTextColor={colors.muted}
                editable={!isLocked && !isTyping}
                multiline
                maxLength={280}
              />
              <Pressable
                style={[styles.sendButton, !canSend && styles.sendDisabled]}
                onPress={handleSend}
                disabled={!canSend}
                accessibilityRole="button"
                accessibilityLabel="Send message"
              >
                <Text style={styles.sendText}>➤</Text>
              </Pressable>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
