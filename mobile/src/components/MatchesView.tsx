import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { COLORS, FONTS } from '../theme';
import type { MatchProfile } from '../types';
import { CoyBox } from './CoyBox';

interface MatchesViewProps {
  matches: MatchProfile[];
  refreshing: boolean;
  onRefresh: () => void;
  onBackToSwipe: () => void;
}

const DOT_COLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function MatchesView({
  matches,
  refreshing,
  onRefresh,
  onBackToSwipe,
}: MatchesViewProps) {
  const [selectedMatch, setSelectedMatch] = useState<MatchProfile | null>(null);
  const { height: windowHeight } = useWindowDimensions();
  const detailPhotoHeight = Math.min(260, Math.round(windowHeight * 0.32));

  if (matches.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <CoyBox
          offset={4}
          borderRadius={22}
          backgroundColor={COLORS.peach}
          style={styles.emptyCardOuter}
          contentStyle={styles.emptyCardInner}
        >
          <View style={styles.emptyDashedBox}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="heart" size={24} color={COLORS.ink} />
            </View>
            <Text maxFontSizeMultiplier={1.2} style={styles.emptyTitle}>
              No mutual matches yet
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.emptyBody}>
              Coy never reveals who liked you unless you both like each other.
            </Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.ctaWrap, pressed && styles.pressed]}
            onPress={onBackToSwipe}
          >
            <CoyBox
              offset={3}
              borderRadius={999}
              backgroundColor={COLORS.pink}
              contentStyle={styles.ctaButtonInner}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.ctaText}>
                Back to Cards
              </Text>
            </CoyBox>
          </Pressable>
        </CoyBox>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.pink}
          />
        }
        ListHeaderComponent={
          <CoyBox
            offset={3}
            borderRadius={18}
            backgroundColor={COLORS.surface}
            overflowHidden
            style={styles.privacyOuter}
          >
            <View style={styles.dotMatrix}>
              {[0, 1].map((row) => (
                <View key={row} style={styles.dotRow}>
                  {DOT_COLS.map((col) => {
                    const isPinkPair = row === 0 && (col === 4 || col === 5);
                    return (
                      <View
                        key={col}
                        style={[
                          styles.matrixDot,
                          isPinkPair && styles.matrixDotActive,
                        ]}
                      />
                    );
                  })}
                </View>
              ))}
            </View>
            <View style={styles.privacyFooter}>
              <Ionicons name="lock-closed" size={14} color={COLORS.ink} />
              <Text maxFontSizeMultiplier={1.2} style={styles.privacyBannerText}>
                {matches.length} mutual {matches.length === 1 ? 'match' : 'matches'} •
                Non-mutual likes stay hidden
              </Text>
            </View>
          </CoyBox>
        }
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [pressed && styles.rowPressed]}
            onPress={() => setSelectedMatch(item)}
          >
            <CoyBox
              offset={3}
              borderRadius={18}
              backgroundColor={COLORS.surface}
              contentStyle={styles.matchRowInner}
            >
              <Image source={{ uri: item.photo }} style={styles.rowAvatar} />
              <View style={styles.rowBody}>
                <View style={styles.rowHeader}>
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={styles.rowName}
                    numberOfLines={1}
                  >
                    {item.name}, {item.age}
                  </Text>
                  <View style={styles.mutualPill}>
                    <Text maxFontSizeMultiplier={1.15} style={styles.mutualPillText}>
                      Matched
                    </Text>
                  </View>
                </View>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={styles.rowLocation}
                  numberOfLines={1}
                >
                  {item.location}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={styles.rowBio}
                  numberOfLines={2}
                >
                  {item.bio}
                </Text>
              </View>
            </CoyBox>
          </Pressable>
        )}
      />

      <Modal
        visible={Boolean(selectedMatch)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedMatch(null)}
      >
        {selectedMatch && (
          <Pressable
            style={styles.detailBackdrop}
            onPress={() => setSelectedMatch(null)}
          >
            <Pressable style={[styles.sheetCard, { maxHeight: windowHeight * 0.88 }]}>
              <View style={styles.sheetHandle} />
              <View style={styles.sheetTopRow}>
                <Text maxFontSizeMultiplier={1.2} style={styles.sheetTitle}>
                  {selectedMatch.name}, {selectedMatch.age}
                </Text>
                <Pressable
                  style={styles.sheetCloseIcon}
                  onPress={() => setSelectedMatch(null)}
                >
                  <Ionicons name="close" size={18} color={COLORS.ink} />
                </Pressable>
              </View>

              <ScrollView
                bounces={false}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Image
                  source={{ uri: selectedMatch.photo }}
                  style={[styles.detailPhoto, { height: detailPhotoHeight }]}
                />

                <View style={styles.detailLocationRow}>
                  <Ionicons name="location-sharp" size={14} color={COLORS.pink} />
                  <Text maxFontSizeMultiplier={1.2} style={styles.detailLocation}>
                    {selectedMatch.location}
                  </Text>
                </View>

                <Text maxFontSizeMultiplier={1.2} style={styles.detailBio}>
                  {selectedMatch.bio}
                </Text>

                <View style={styles.detailTags}>
                  {selectedMatch.interests.map((tag) => (
                    <View key={tag} style={styles.detailTag}>
                      <Text maxFontSizeMultiplier={1.15} style={styles.detailTagText}>
                        {tag}
                      </Text>
                    </View>
                  ))}
                </View>
              </ScrollView>

              <Pressable
                style={({ pressed }) => [styles.darkCloseBtn, pressed && styles.pressed]}
                onPress={() => setSelectedMatch(null)}
              >
                <Text maxFontSizeMultiplier={1.2} style={styles.darkCloseBtnText}>
                  Done
                </Text>
              </Pressable>
            </Pressable>
          </Pressable>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 11,
  },
  privacyOuter: {
    marginBottom: 4,
  },
  dotMatrix: {
    backgroundColor: COLORS.lavender,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.ink,
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 6,
    alignItems: 'center',
  },
  dotRow: {
    flexDirection: 'row',
    gap: 14,
  },
  matrixDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.lavenderDot,
  },
  matrixDotActive: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.pink,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    marginTop: -2,
  },
  privacyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  privacyBannerText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.ink,
    flexShrink: 1,
  },
  matchRowInner: {
    flexDirection: 'row',
    padding: 12,
    gap: 13,
  },
  rowPressed: {
    opacity: 0.88,
  },
  rowAvatar: {
    width: 72,
    height: 84,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.lavenderSoft,
  },
  rowBody: {
    flex: 1,
    justifyContent: 'center',
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowName: {
    fontFamily: FONTS.extraBold,
    fontSize: 16.5,
    color: COLORS.ink,
    flexShrink: 1,
  },
  mutualPill: {
    backgroundColor: COLORS.mint,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  mutualPillText: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    color: COLORS.ok,
  },
  rowLocation: {
    marginTop: 2,
    fontFamily: FONTS.semiBold,
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  rowBio: {
    marginTop: 4,
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.inkMuted,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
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
  emptyDashedBox: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.ink,
    padding: 20,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.pink,
    borderWidth: 2,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 19,
    color: COLORS.ink,
    textAlign: 'center',
  },
  emptyBody: {
    marginTop: 6,
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.inkMuted,
    textAlign: 'center',
  },
  ctaWrap: {
    width: '100%',
  },
  ctaButtonInner: {
    paddingVertical: 13,
    alignItems: 'center',
  },
  ctaText: {
    fontFamily: FONTS.extraBold,
    color: COLORS.ink,
    fontSize: 15,
  },
  pressed: {
    opacity: 0.88,
  },
  detailBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(21,18,29,0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheetCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: COLORS.ink,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 22,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderSubtle,
    marginBottom: 12,
  },
  sheetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sheetTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 21,
    color: COLORS.ink,
  },
  sheetCloseIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailPhoto: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.lavenderSoft,
  },
  detailLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
  },
  detailLocation: {
    fontFamily: FONTS.semiBold,
    fontSize: 13.5,
    color: COLORS.inkMuted,
  },
  detailBio: {
    marginTop: 8,
    fontFamily: FONTS.regular,
    fontSize: 14.5,
    lineHeight: 20,
    color: COLORS.ink,
  },
  detailTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 12,
  },
  detailTag: {
    backgroundColor: COLORS.lavender,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  detailTagText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.ink,
  },
  darkCloseBtn: {
    marginTop: 16,
    backgroundColor: COLORS.ink,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
  },
  darkCloseBtnText: {
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    fontSize: 15,
  },
});
