import React, { memo, useEffect, useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import { STICKERS, parseMessage } from '../utils/stickerParser';
import { colors } from '../theme';

/**
 * WhatsApp-style bubble. Incoming bubbles fade in and slide up on mount.
 * Sticker tags such as [happy] are replaced by <Image> components.
 */
function MessageBubble({ message }) {
  const isMine = message.sender === 'me';
  const isError = message.sender === 'system';
  const segments = useMemo(() => parseMessage(message.text), [message.text]);

  const opacity = useSharedValue(isMine || isError ? 1 : 0);
  const translateY = useSharedValue(isMine || isError ? 0 : 24);

  useEffect(() => {
    if (!isMine && !isError) {
      const config = { duration: 350, easing: Easing.out(Easing.cubic) };
      opacity.value = withTiming(1, config);
      translateY.value = withTiming(0, config);
    }
  }, [isMine, isError, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const onlyStickers = segments.length > 0 && segments.every((s) => s.type === 'sticker');

  return (
    <Animated.View
      style={[styles.row, isMine ? styles.rowMine : isError ? styles.rowSystem : styles.rowOpponent, animatedStyle]}
    >
      <View
        style={[
          styles.bubble,
          isMine ? styles.bubbleMine : isError ? styles.bubbleError : styles.bubbleOpponent,
          onlyStickers && styles.bubbleSticker,
        ]}
      >
        {segments.map((segment, index) =>
          segment.type === 'sticker' ? (
            <Image
              key={`${segment.value}-${index}`}
              source={STICKERS[segment.value].source}
              style={styles.sticker}
              resizeMode="contain"
              accessibilityLabel={`${segment.value} sticker`}
            />
          ) : (
            <Text key={`t-${index}`} style={[styles.text, isError && styles.textError]}>
              {segment.value.trim()}
            </Text>
          )
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 12, marginVertical: 4, flexDirection: 'row' },
  rowMine: { justifyContent: 'flex-end' },
  rowOpponent: { justifyContent: 'flex-start' },
  rowSystem: { justifyContent: 'center' },
  bubble: { maxWidth: '80%', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  bubbleMine: { backgroundColor: colors.bubbleMe, borderTopRightRadius: 2 },
  bubbleOpponent: { backgroundColor: colors.bubbleOpponent, borderTopLeftRadius: 2 },
  bubbleError: { backgroundColor: '#FDECEA' },
  bubbleSticker: { backgroundColor: 'transparent', paddingHorizontal: 0 },
  text: { fontSize: 16, color: colors.text, lineHeight: 22 },
  textError: { color: colors.danger, fontSize: 14, textAlign: 'center' },
  sticker: { width: 96, height: 96, marginVertical: 2 },
});

export default memo(MessageBubble);
