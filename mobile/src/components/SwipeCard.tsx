import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Image,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { COLORS, FONTS, USE_NATIVE_DRIVER } from '../theme';
import type { Profile, SwipeDirection } from '../types';
import { CoyBox } from './CoyBox';

export interface SwipeCardHandle {
  swipe: (direction: SwipeDirection) => void;
}

interface SwipeCardProps {
  profile: Profile;
  isTop: boolean;
  disabled?: boolean;
  deckSize?: { width: number; height: number } | null;
  onSwiped: (profile: Profile, direction: SwipeDirection) => void;
}

export const SwipeCard = forwardRef<SwipeCardHandle, SwipeCardProps>(
  ({ profile, isTop, disabled = false, deckSize, onSwiped }, ref) => {
    const { width: windowWidth, height: windowHeight } = useWindowDimensions();
    const availableWidth = deckSize?.width ? deckSize.width - 36 : windowWidth - 36;
    const availableHeight = deckSize?.height ? deckSize.height - 14 : windowHeight - 256;
    const cardWidth = Math.max(260, Math.min(availableWidth, 404));
    const cardHeight = Math.max(260, Math.min(availableHeight, Math.round(cardWidth * 1.38)));
    const isCompactHeight = cardHeight < 430;
    const swipeThreshold = cardWidth * 0.27;

    const position = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
    const isAnimatingRef = useRef(false);
    const [imageError, setImageError] = useState(false);

    const onSwipedRef = useRef(onSwiped);
    onSwipedRef.current = onSwiped;

    const disabledRef = useRef(disabled);
    disabledRef.current = disabled;

    const isTopRef = useRef(isTop);
    isTopRef.current = isTop;

    const flyOff = (direction: SwipeDirection) => {
      if (isAnimatingRef.current || disabledRef.current) {
        return;
      }
      isAnimatingRef.current = true;
      const toX = direction === 'like' ? cardWidth * 1.45 : -cardWidth * 1.45;
      Animated.timing(position, {
        toValue: { x: toX, y: 28 },
        duration: 270,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start(({ finished }) => {
        if (finished) {
          onSwipedRef.current(profile, direction);
        }
      });
    };

    useImperativeHandle(ref, () => ({
      swipe: (direction: SwipeDirection) => {
        if (!isTopRef.current) return;
        flyOff(direction);
      },
    }));

    const panResponder = useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () =>
            isTopRef.current && !isAnimatingRef.current && !disabledRef.current,
          onMoveShouldSetPanResponder: (_evt, gesture) =>
            isTopRef.current &&
            !isAnimatingRef.current &&
            !disabledRef.current &&
            (Math.abs(gesture.dx) > 6 || Math.abs(gesture.dy) > 6),
          onPanResponderMove: (_evt, gesture) => {
            position.setValue({ x: gesture.dx, y: gesture.dy * 0.35 });
          },
          onPanResponderRelease: (_evt, gesture) => {
            if (isAnimatingRef.current || disabledRef.current) return;

            const passedRight =
              gesture.dx > swipeThreshold || (gesture.vx > 0.65 && gesture.dx > 40);
            const passedLeft =
              gesture.dx < -swipeThreshold || (gesture.vx < -0.65 && gesture.dx < -40);

            if (passedRight) {
              flyOff('like');
            } else if (passedLeft) {
              flyOff('pass');
            } else {
              Animated.spring(position, {
                toValue: { x: 0, y: 0 },
                friction: 6,
                tension: 80,
                useNativeDriver: USE_NATIVE_DRIVER,
              }).start();
            }
          },
          onPanResponderTerminate: () => {
            if (!isAnimatingRef.current) {
              Animated.spring(position, {
                toValue: { x: 0, y: 0 },
                friction: 6,
                useNativeDriver: USE_NATIVE_DRIVER,
              }).start();
            }
          },
        }),
      [cardWidth, swipeThreshold],
    );

    const rotate = position.x.interpolate({
      inputRange: [-cardWidth * 0.9, 0, cardWidth * 0.9],
      outputRange: ['-11deg', '0deg', '11deg'],
      extrapolate: 'clamp',
    });

    const likeOpacity = position.x.interpolate({
      inputRange: [18, swipeThreshold * 0.85],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });

    const passOpacity = position.x.interpolate({
      inputRange: [-swipeThreshold * 0.85, -18],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    const initials = profile.name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    const animatedCardStyle = isTop
      ? {
          transform: [
            { translateX: position.x },
            { translateY: position.y },
            { rotate },
          ],
        }
      : {
          transform: [{ scale: 0.96 }, { translateY: 10 }],
        };

    return (
      <Animated.View
        style={[
          styles.animatedContainer,
          { width: cardWidth, height: cardHeight },
          animatedCardStyle,
        ]}
        {...(isTop ? panResponder.panHandlers : {})}
      >
        <CoyBox
          offset={isTop ? 4 : 2}
          borderRadius={20}
          backgroundColor={COLORS.lavenderSoft}
          overflowHidden
          style={styles.coyFill}
          contentStyle={styles.coyFill}
        >
          <View style={styles.photoContainer}>
            <View pointerEvents="none" style={styles.photoLayer}>
              {!imageError ? (
                <Image
                  source={{ uri: profile.photo }}
                  style={styles.photo}
                  resizeMode="cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <View style={styles.photoFallback}>
                  <Text style={styles.photoFallbackText}>{initials}</Text>
                </View>
              )}
            </View>

            <LinearGradient
              colors={['rgba(21,18,29,0.0)', 'rgba(21,18,29,0.24)', 'rgba(21,18,29,0.92)']}
              locations={[0.36, 0.65, 1]}
              style={styles.gradient}
            />

            {isTop && (
              <>
                <Animated.View
                  pointerEvents="none"
                  style={[styles.stamp, styles.likeStamp, { opacity: likeOpacity }]}
                >
                  <Text maxFontSizeMultiplier={1.15} style={styles.likeStampText}>
                    LIKE
                  </Text>
                </Animated.View>

                <Animated.View
                  pointerEvents="none"
                  style={[styles.stamp, styles.passStamp, { opacity: passOpacity }]}
                >
                  <Text maxFontSizeMultiplier={1.15} style={styles.passStampText}>
                    PASS
                  </Text>
                </Animated.View>
              </>
            )}

            <View
              style={[
                styles.overlayContent,
                isCompactHeight && styles.overlayContentCompact,
              ]}
            >
              <View style={styles.nameRow}>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.nameText, isCompactHeight && styles.nameTextCompact]}
                  numberOfLines={1}
                >
                  {profile.name}
                </Text>
                <View style={styles.ageBadge}>
                  <Text maxFontSizeMultiplier={1.15} style={styles.ageText}>
                    {profile.age}
                  </Text>
                </View>
              </View>

              <View style={styles.locationRow}>
                <Ionicons name="location-sharp" size={13.5} color={COLORS.lavender} />
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={styles.locationText}
                  numberOfLines={1}
                >
                  {profile.location}
                </Text>
              </View>

              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.bioText, isCompactHeight && styles.bioTextCompact]}
                numberOfLines={isCompactHeight ? 2 : 3}
              >
                {profile.bio}
              </Text>

              <View style={styles.interestsRow}>
                {profile.interests.slice(0, 4).map((interest) => (
                  <View key={interest} style={styles.interestPill}>
                    <Text maxFontSizeMultiplier={1.15} style={styles.interestText}>
                      {interest}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </CoyBox>
      </Animated.View>
    );
  },
);

SwipeCard.displayName = 'SwipeCard';

const styles = StyleSheet.create({
  animatedContainer: {
    position: 'absolute',
    ...(Platform.OS === 'web' ? { userSelect: 'none' as const } : {}),
  },
  coyFill: {
    flex: 1,
  },
  photoContainer: {
    flex: 1,
    backgroundColor: COLORS.lavenderSoft,
  },
  photoLayer: {
    flex: 1,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lavender,
  },
  photoFallbackText: {
    fontFamily: FONTS.extraBold,
    fontSize: 48,
    color: COLORS.ink,
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  stamp: {
    position: 'absolute',
    top: 22,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
  },
  likeStamp: {
    left: 18,
    backgroundColor: COLORS.pink,
    transform: [{ rotate: '-10deg' }],
  },
  passStamp: {
    right: 18,
    backgroundColor: COLORS.surface,
    transform: [{ rotate: '10deg' }],
  },
  likeStampText: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    letterSpacing: 1.5,
    color: '#FFFFFF',
  },
  passStampText: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    letterSpacing: 1.5,
    color: COLORS.ink,
  },
  overlayContent: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingBottom: 18,
    paddingTop: 12,
  },
  overlayContentCompact: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameText: {
    fontFamily: FONTS.extraBold,
    fontSize: 25,
    color: '#FFFFFF',
    flexShrink: 1,
    letterSpacing: -0.4,
  },
  nameTextCompact: {
    fontSize: 22,
  },
  ageBadge: {
    backgroundColor: COLORS.lavender,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 999,
  },
  ageText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.ink,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13.5,
    color: 'rgba(255,255,255,0.92)',
  },
  bioText: {
    marginTop: 7,
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 19.5,
    color: 'rgba(255,255,255,0.94)',
  },
  bioTextCompact: {
    fontSize: 13,
    lineHeight: 17.5,
  },
  interestsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  interestPill: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: COLORS.ink,
    borderWidth: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  interestText: {
    fontFamily: FONTS.bold,
    color: COLORS.ink,
    fontSize: 12,
  },
});
