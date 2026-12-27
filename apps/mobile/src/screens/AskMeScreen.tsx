import React, { useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { breakpoints, colors, fonts, maxWidths, radii, spacing } from '../theme/tokens';
import { resolveImageSource } from '../data/assets';
import { useHopstay } from '../state/HopstayContext';
import { AskMeCard } from '../types/models';
import { HsText } from '../components/Primitives';

export function AskMeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const hasRail = width >= breakpoints.rail;
  const { askMessages, sendAskQuery, resetAskChat, pushRoute } = useHopstay();
  const [input, setInput] = useState('');
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const handleSend = (text?: string) => {
    const query = (text ?? input).trim();
    if (!query) return;
    sendAskQuery(query);
    if (!text) setInput('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  const handleCardPress = (card: AskMeCard) => {
    if (card.kind === 'STAY') pushRoute({ name: 'STAY_DETAIL', stayId: card.id });
    else if (card.kind === 'RIDE') pushRoute({ name: 'RIDE_BOOKING', preselectedVehicleId: card.id });
    else pushRoute({ name: 'DESTINATION', cityName: card.cityName });
  };

  return (
    <View style={styles.root}>
      {/* Calm Teal Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.narrow }]}>
          <View style={styles.iconCircle}>
            <Ionicons name="sparkles" size={18} color={colors.inkInverse} />
          </View>
          <View style={{ flex: 1 }}>
            <HsText variant="heading" color={colors.inkInverse}>
              Ask Me
            </HsText>
            <HsText variant="caption" color="rgba(255,255,255,0.8)">
              Strictly grounded in live Hopstay catalog
            </HsText>
          </View>
          <Pressable
            onPress={resetAskChat}
            accessibilityLabel="Reset chat"
            style={styles.resetBtn}
            hitSlop={8}
            testID="ask_reset_btn"
          >
            <Ionicons name="refresh-outline" size={18} color={colors.inkInverse} />
          </Pressable>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={hasRail ? 0 : 10}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.messagesWrap,
            { paddingBottom: 16 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ width: '100%', maxWidth: maxWidths.narrow, gap: 14 }}>
            {askMessages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.bubbleWrap,
                  msg.role === 'user' ? styles.userAlign : styles.botAlign,
                ]}
              >
                <View style={msg.role === 'user' ? styles.userBubble : styles.botBubble}>
                  <HsText
                    variant="body"
                    color={msg.role === 'user' ? colors.inkInverse : colors.ink}
                  >
                    {msg.text}
                  </HsText>
                </View>

                {msg.cards && msg.cards.length > 0 ? (
                  <View style={{ gap: 8, marginTop: 8, width: '100%' }}>
                    {msg.cards.map((card) => (
                      <Pressable
                        key={`${card.kind}_${card.id}`}
                        onPress={() => handleCardPress(card)}
                        style={styles.resultCard}
                      >
                        <Image
                          source={resolveImageSource(card.image)}
                          style={styles.cardThumb}
                          resizeMode="cover"
                        />
                        <View style={{ flex: 1, gap: 2 }}>
                          <HsText variant="caption" color={colors.ai} style={{ fontWeight: '700' }}>
                            {card.kind}
                          </HsText>
                          <HsText variant="label" numberOfLines={1}>
                            {card.title}
                          </HsText>
                          <HsText variant="caption" color={colors.muted} numberOfLines={1}>
                            {card.subtitle}
                          </HsText>
                          <HsText variant="monoBold" style={{ fontSize: 12 }}>
                            {card.priceLabel}
                          </HsText>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                      </Pressable>
                    ))}
                  </View>
                ) : null}

                {msg.followUps && msg.followUps.length > 0 ? (
                  <View style={styles.followUpWrap}>
                    {msg.followUps.map((f) => (
                      <Pressable
                        key={f}
                        onPress={() => handleSend(f)}
                        style={styles.followUpChip}
                      >
                        <HsText variant="caption" color={colors.ai}>
                          {f}
                        </HsText>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        </ScrollView>

        <View
          style={[
            styles.composerBar,
            { paddingBottom: hasRail ? Math.max(insets.bottom, 12) : Math.max(insets.bottom, 12) + 64 },
          ]}
        >
          <View style={[styles.composerInner, { maxWidth: maxWidths.narrow }]}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask for a stay, scooty, car, or local spot..."
              placeholderTextColor={colors.muted}
              style={styles.input}
              onSubmitEditing={() => handleSend()}
              returnKeyType="send"
              testID="ask_input"
            />
            <Pressable
              onPress={() => handleSend()}
              style={styles.sendBtn}
              accessibilityLabel="Send question"
              testID="ask_send_btn"
            >
              <Ionicons name="send" size={17} color={colors.inkInverse} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: {
    backgroundColor: colors.ai,
    paddingHorizontal: spacing.lg,
    paddingBottom: 14,
    alignItems: 'center',
  },
  headerInner: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesWrap: { padding: spacing.lg, alignItems: 'center' },
  bubbleWrap: { width: '100%' },
  userAlign: { alignItems: 'flex-end' },
  botAlign: { alignItems: 'flex-start' },
  userBubble: {
    maxWidth: '84%',
    backgroundColor: colors.ai,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    maxWidth: '90%',
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  cardThumb: { width: 64, height: 64, borderRadius: radii.md, backgroundColor: colors.surfaceLow },
  followUpWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  followUpChip: {
    backgroundColor: colors.aiSoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
  composerBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingHorizontal: spacing.lg,
    paddingTop: 10,
    alignItems: 'center',
  },
  composerInner: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: {
    flex: 1,
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 16,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.ink,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.ai,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
