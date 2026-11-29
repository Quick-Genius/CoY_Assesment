import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { COLORS, FONTS, USE_NATIVE_DRIVER } from '../theme';
import type { MatchProfile } from '../types';
import { CoyBox } from './CoyBox';

interface MatchModalProps {
  match: MatchProfile | null;
  onClose: () => void;
  onViewMatches: () => void;
}

/**
 * Coy Play Store "It's a match!" screen: hot-pink card, overlapping circles
 * joined by a pink heart badge, bold headline, white pill CTA, and underlined dismiss.
 */
export function MatchModal({ match, onClose, onViewMatches }: MatchModalProps) {
  const { height: windowHeight } = useWindowDimensions();
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (match) {
      scaleAnim.setValue(0.88);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 80,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }
  }, [match, opacityAnim, scaleAnim]);

  if (!match) return null;

  const firstName = match.name.split(' ')[0];

  return (
    <Modal visible={Boolean(match)} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.backdrop, { opacity: opacityAnim }]}>
        <Animated.View
          style={[
            styles.modalWidth,
            { maxHeight: windowHeight * 0.88, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <CoyBox
            offset={5}
            borderRadius={24}
            backgroundColor={COLORS.pink}
            overflowHidden
          >
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.cardBody}
            >
              <View style={styles.sparkleRow}>
                <Ionicons name="heart" size={14} color="rgba(21,18,29,0.22)" />
                <Ionicons name="sparkles" size={16} color={COLORS.yellow} />
                <Ionicons name="heart" size={14} color="rgba(21,18,29,0.22)" />
              </View>

              <View style={styles.circlesWrap}>
                <View style={[styles.circleBase, styles.youCircle]}>
                  <Text maxFontSizeMultiplier={1.15} style={styles.youText}>
                    You
                  </Text>
                </View>

                <View style={[styles.circleBase, styles.matchCircle]}>
                  <Image source={{ uri: match.photo }} style={styles.avatar} />
                </View>

                <View style={styles.centerHeart}>
                  <Ionicons name="heart" size={15} color="#FFFFFF" />
                </View>
              </View>

              <Text maxFontSizeMultiplier={1.2} style={styles.title}>
                It’s a match!
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.subtitle}>
                You and {firstName} liked each other.
              </Text>

              <View style={styles.infoPill}>
                <Text maxFontSizeMultiplier={1.15} style={styles.infoPillText}>
                  {match.name}, {match.age} • {match.location}
                </Text>
              </View>

              <View style={styles.actions}>
                <Pressable
                  style={({ pressed }) => [styles.ctaWrap, pressed && styles.pressed]}
                  onPress={onViewMatches}
                >
                  <CoyBox
                    offset={3}
                    borderRadius={999}
                    backgroundColor={COLORS.surface}
                    contentStyle={styles.primaryBtnInner}
                  >
                    <Text maxFontSizeMultiplier={1.2} style={styles.primaryBtnText}>
                      View Matches
                    </Text>
                  </CoyBox>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [styles.dismissBtn, pressed && styles.pressed]}
                  onPress={onClose}
                >
                  <Text maxFontSizeMultiplier={1.2} style={styles.dismissText}>
                    Keep swiping
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </CoyBox>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(21, 18, 29, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalWidth: {
    width: '100%',
    maxWidth: 356,
  },
  cardBody: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 22,
    alignItems: 'center',
  },
  sparkleRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  circlesWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginTop: 4,
  },
  circleBase: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  youCircle: {
    backgroundColor: COLORS.peach,
    marginRight: -10,
    zIndex: 1,
  },
  matchCircle: {
    backgroundColor: COLORS.lavender,
    marginLeft: -10,
    zIndex: 1,
  },
  youText: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    color: COLORS.ink,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  centerHeart: {
    position: 'absolute',
    zIndex: 3,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.pink,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 16,
    fontFamily: FONTS.extraBold,
    fontSize: 30,
    color: COLORS.ink,
    letterSpacing: -0.6,
  },
  subtitle: {
    marginTop: 6,
    fontFamily: FONTS.semiBold,
    fontSize: 15,
    color: COLORS.ink,
    textAlign: 'center',
  },
  infoPill: {
    marginTop: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.36)',
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  infoPillText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.ink,
    textAlign: 'center',
  },
  actions: {
    marginTop: 22,
    width: '100%',
    alignItems: 'center',
    gap: 14,
  },
  ctaWrap: {
    width: '100%',
  },
  primaryBtnInner: {
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: FONTS.extraBold,
    color: COLORS.ink,
    fontSize: 15.5,
  },
  dismissBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  dismissText: {
    fontFamily: FONTS.bold,
    color: COLORS.ink,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ translateY: 1 }],
  },
});
