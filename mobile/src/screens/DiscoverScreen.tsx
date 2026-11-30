import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { fetchFeed, fetchMatches, resetLocalDemo, submitSwipe } from '../api';
import { CoyBox } from '../components/CoyBox';
import { MatchesView } from '../components/MatchesView';
import { MatchModal } from '../components/MatchModal';
import { SwipeCard, type SwipeCardHandle } from '../components/SwipeCard';
import { COLORS, FONTS } from '../theme';
import type { MatchProfile, Profile, SwipeDirection } from '../types';

type DiscoverSubTab = 'swipe' | 'matches';

function triggerHaptic(type: 'swipe' | 'match') {
  if (Platform.OS === 'web') return;
  if (type === 'match') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

export function DiscoverScreen() {
  const [subTab, setSubTab] = useState<DiscoverSubTab>('swipe');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshingMatches, setRefreshingMatches] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeMatchModal, setActiveMatchModal] = useState<MatchProfile | null>(null);
  const [deckSize, setDeckSize] = useState<{ width: number; height: number } | null>(null);

  const topCardRef = useRef<SwipeCardHandle | null>(null);
  const requestEpochRef = useRef(0);

  const loadInitialData = useCallback(async () => {
    const epoch = ++requestEpochRef.current;
    setLoading(true);
    setError(null);
    setSubmitting(false);
    try {
      const [feedData, matchesData] = await Promise.all([fetchFeed(), fetchMatches()]);
      if (epoch !== requestEpochRef.current) return;
      setProfiles(feedData);
      setMatches(matchesData);
    } catch (err) {
      if (epoch !== requestEpochRef.current) return;
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect to the Coy backend server.',
      );
    } finally {
      if (epoch === requestEpochRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleRefreshMatches = useCallback(async () => {
    setRefreshingMatches(true);
    try {
      const latest = await fetchMatches();
      setMatches(latest);
      setError(null);
    } catch {
      // Keep existing matches visible on transient refresh error
    } finally {
      setRefreshingMatches(false);
    }
  }, []);

  const handleSwiped = useCallback(
    async (swipedProfile: Profile, direction: SwipeDirection) => {
      const epoch = requestEpochRef.current;
      triggerHaptic('swipe');
      setSubmitting(true);
      setError(null);

      setProfiles((prev) => prev.filter((p) => p.id !== swipedProfile.id));

      try {
        const result = await submitSwipe(swipedProfile.id, direction);
        if (epoch !== requestEpochRef.current) return;
        if (result.matched && result.match) {
          triggerHaptic('match');
          setMatches((prev) => [
            result.match!,
            ...prev.filter((m) => m.id !== result.match!.id),
          ]);
          setActiveMatchModal(result.match);
        }
      } catch (err) {
        if (epoch !== requestEpochRef.current) return;
        const apiError = err as Error & { code?: string };
        if (apiError.code !== 'ALREADY_SWIPED') {
          setProfiles((prev) =>
            prev.some((p) => p.id === swipedProfile.id) ? prev : [swipedProfile, ...prev],
          );
          setError(apiError.message || 'Failed to save swipe. Please try again.');
        }
      } finally {
        if (epoch === requestEpochRef.current) {
          setSubmitting(false);
        }
      }
    },
    [],
  );

  const triggerButtonSwipe = (direction: SwipeDirection) => {
    if (submitting || profiles.length === 0) return;
    topCardRef.current?.swipe(direction);
  };

  const visibleCards = profiles.slice(0, 2);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Text maxFontSizeMultiplier={1.2} style={styles.brandTitle}>
            coy<Text style={styles.brandDot}>.</Text>
          </Text>
          <View style={styles.discoverBadge}>
            <Text maxFontSizeMultiplier={1.15} style={styles.discoverBadgeText}>
              Discover
            </Text>
          </View>
        </View>

        <View style={styles.segmented}>
          <Pressable
            style={[styles.segmentBtn, subTab === 'swipe' && styles.segmentBtnActive]}
            onPress={() => setSubTab('swipe')}
          >
            <Text
              maxFontSizeMultiplier={1.15}
              style={[
                styles.segmentText,
                subTab === 'swipe' && styles.segmentTextActive,
              ]}
            >
              Cards
            </Text>
          </Pressable>

          <Pressable
            style={[styles.segmentBtn, subTab === 'matches' && styles.segmentBtnActive]}
            onPress={() => setSubTab('matches')}
          >
            <Text
              maxFontSizeMultiplier={1.15}
              style={[
                styles.segmentText,
                subTab === 'matches' && styles.segmentTextActive,
              ]}
            >
              Matches
            </Text>
            {matches.length > 0 && (
              <View style={styles.countPill}>
                <Text maxFontSizeMultiplier={1.1} style={styles.countPillText}>
                  {matches.length}
                </Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={16} color={COLORS.pink} />
          <Text maxFontSizeMultiplier={1.2} style={styles.errorText} numberOfLines={2}>
            {error}
          </Text>
          <Pressable onPress={loadInitialData} style={styles.retryLink}>
            <Text maxFontSizeMultiplier={1.15} style={styles.retryLinkText}>
              Retry
            </Text>
          </Pressable>
        </View>
      )}

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.pink} />
          <Text maxFontSizeMultiplier={1.2} style={styles.loadingText}>
            Finding people nearby…
          </Text>
        </View>
      ) : subTab === 'matches' ? (
        <MatchesView
          matches={matches}
          refreshing={refreshingMatches}
          onRefresh={handleRefreshMatches}
          onBackToSwipe={() => setSubTab('swipe')}
        />
      ) : profiles.length === 0 ? (
        <View style={styles.centerState}>
          <CoyBox
            offset={4}
            borderRadius={22}
            backgroundColor={COLORS.peach}
            style={styles.emptyCardOuter}
            contentStyle={styles.emptyCardInner}
          >
            <View style={styles.emptyDashedInner}>
              <View style={styles.emptyCircle}>
                <Ionicons name="checkmark" size={28} color={COLORS.ink} />
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.emptyTitle}>
                You’ve seen everyone!
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.emptySubtitle}>
                No new profiles left right now. Check back later or browse your mutual
                matches.
              </Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.emptyCtaWrap, pressed && styles.pressed]}
              onPress={() => setSubTab('matches')}
            >
              <CoyBox
                offset={3}
                borderRadius={999}
                backgroundColor={COLORS.pink}
                contentStyle={styles.emptyCtaInner}
              >
                <Text maxFontSizeMultiplier={1.2} style={styles.emptyCtaText}>
                  View Matches ({matches.length})
                </Text>
              </CoyBox>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.resetLink, pressed && styles.pressed]}
              onPress={async () => {
                await resetLocalDemo();
                await loadInitialData();
              }}
            >
              <Text maxFontSizeMultiplier={1.15} style={styles.resetLinkText}>
                Reset deck
              </Text>
            </Pressable>
          </CoyBox>
        </View>
      ) : (
        <View style={styles.swipeContainer}>
          <View
            style={styles.deckArea}
            onLayout={(e) => {
              const { width, height } = e.nativeEvent.layout;
              setDeckSize((prev) =>
                prev && prev.width === width && prev.height === height
                  ? prev
                  : { width, height },
              );
            }}
          >
            {[...visibleCards].reverse().map((profile, reversedIdx) => {
              const isTop = reversedIdx === visibleCards.length - 1;
              return (
                <SwipeCard
                  key={profile.id}
                  ref={isTop ? topCardRef : undefined}
                  profile={profile}
                  isTop={isTop}
                  disabled={submitting}
                  deckSize={deckSize}
                  onSwiped={handleSwiped}
                />
              );
            })}
          </View>

          <View style={styles.controlsRow}>
            <Pressable
              accessibilityLabel="Pass profile"
              disabled={submitting}
              style={({ pressed }) => [
                pressed && styles.actionPressed,
                submitting && styles.actionDisabled,
              ]}
              onPress={() => triggerButtonSwipe('pass')}
            >
              <CoyBox
                offset={3}
                borderRadius={31}
                backgroundColor={COLORS.surface}
                contentStyle={styles.actionBtnInner}
              >
                <Ionicons name="close" size={30} color={COLORS.ink} />
              </CoyBox>
            </Pressable>

            <View style={styles.remainingPill}>
              <Text maxFontSizeMultiplier={1.15} style={styles.remainingText}>
                {profiles.length} left
              </Text>
            </View>

            <Pressable
              accessibilityLabel="Like profile"
              disabled={submitting}
              style={({ pressed }) => [
                pressed && styles.actionPressed,
                submitting && styles.actionDisabled,
              ]}
              onPress={() => triggerButtonSwipe('like')}
            >
              <CoyBox
                offset={3}
                borderRadius={31}
                backgroundColor={COLORS.pink}
                contentStyle={styles.actionBtnInner}
              >
                <Ionicons name="heart" size={28} color="#FFFFFF" />
              </CoyBox>
            </Pressable>
          </View>
        </View>
      )}

      <MatchModal
        match={activeMatchModal}
        onClose={() => setActiveMatchModal(null)}
        onViewMatches={() => {
          setActiveMatchModal(null);
          setSubTab('matches');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 28,
    color: COLORS.ink,
    letterSpacing: -1,
  },
  brandDot: {
    color: COLORS.pink,
  },
  discoverBadge: {
    backgroundColor: COLORS.lavender,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  discoverBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    color: COLORS.ink,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    padding: 3,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: COLORS.ink,
  },
  segmentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
  },
  segmentBtnActive: {
    backgroundColor: COLORS.lavender,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
  },
  segmentText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.inkMuted,
  },
  segmentTextActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.ink,
  },
  countPill: {
    backgroundColor: COLORS.pink,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPillText: {
    fontFamily: FONTS.extraBold,
    color: COLORS.ink,
    fontSize: 11,
  },
  errorBanner: {
    marginHorizontal: 18,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.pinkSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    fontFamily: FONTS.semiBold,
    flex: 1,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  retryLink: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  retryLinkText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12.5,
    color: COLORS.pink,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.inkMuted,
  },
  emptyCardOuter: {
    width: '100%',
    maxWidth: 356,
  },
  emptyCardInner: {
    padding: 18,
    alignItems: 'center',
    gap: 16,
  },
  emptyDashedInner: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.ink,
    padding: 20,
    alignItems: 'center',
  },
  emptyCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.lavender,
    borderWidth: 2,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    color: COLORS.ink,
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: 6,
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.inkMuted,
    textAlign: 'center',
  },
  emptyCtaWrap: {
    width: '100%',
  },
  emptyCtaInner: {
    paddingVertical: 13,
    alignItems: 'center',
  },
  emptyCtaText: {
    fontFamily: FONTS.extraBold,
    color: COLORS.ink,
    fontSize: 15,
  },
  resetLink: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  resetLinkText: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.ink,
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.88,
  },
  swipeContainer: {
    flex: 1,
    paddingBottom: 12,
  },
  deckArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    marginBottom: 14,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    paddingBottom: 2,
  },
  actionBtnInner: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPressed: {
    transform: [{ translateX: 1.5 }, { translateY: 1.5 }],
  },
  actionDisabled: {
    opacity: 0.55,
  },
  remainingPill: {
    backgroundColor: COLORS.peach,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  remainingText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.ink,
  },
});
