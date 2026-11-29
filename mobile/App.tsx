import {
  BricolageGrotesque_400Regular,
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/bricolage-grotesque';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { COLORS, FONTS } from './src/theme';

type MainTab = 'home' | 'discover';

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('discover');
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  });

  if (!fontsLoaded && !fontError) {
    return <View style={styles.splashBlank} />;
  }

  return (
    <SafeAreaProvider>
      <View style={styles.viewport}>
        <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
          <StatusBar style="dark" />

          <View style={styles.content}>
            <View
              style={[
                styles.screenPane,
                activeTab !== 'home' && styles.screenPaneHidden,
              ]}
            >
              <HomeScreen />
            </View>
            <View
              style={[
                styles.screenPane,
                activeTab !== 'discover' && styles.screenPaneHidden,
              ]}
            >
              <DiscoverScreen />
            </View>
          </View>

          <View style={styles.tabBar}>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'home' }}
              style={styles.tabItem}
              onPress={() => setActiveTab('home')}
            >
              <View
                style={[
                  styles.iconPill,
                  activeTab === 'home' && styles.iconPillActive,
                ]}
              >
                <Ionicons
                  name={activeTab === 'home' ? 'home' : 'home-outline'}
                  size={20}
                  color={activeTab === 'home' ? COLORS.ink : COLORS.inkMuted}
                />
              </View>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[
                  styles.tabLabel,
                  activeTab === 'home' && styles.tabLabelActive,
                ]}
              >
                Home
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'discover' }}
              style={styles.tabItem}
              onPress={() => setActiveTab('discover')}
            >
              <View
                style={[
                  styles.iconPill,
                  activeTab === 'discover' && styles.iconPillActive,
                ]}
              >
                <Ionicons
                  name={activeTab === 'discover' ? 'sparkles' : 'sparkles-outline'}
                  size={20}
                  color={activeTab === 'discover' ? COLORS.ink : COLORS.inkMuted}
                />
              </View>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[
                  styles.tabLabel,
                  activeTab === 'discover' && styles.tabLabelActive,
                ]}
              >
                Discover
              </Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashBlank: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  viewport: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? COLORS.outerBackdrop : COLORS.background,
    alignItems: 'center',
  },
  root: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 460 : undefined,
    backgroundColor: COLORS.background,
    ...(Platform.OS === 'web'
      ? {
          borderLeftWidth: 1.5,
          borderRightWidth: 1.5,
          borderColor: COLORS.borderSubtle,
        }
      : {}),
  },
  content: {
    flex: 1,
  },
  screenPane: {
    flex: 1,
  },
  screenPaneHidden: {
    display: 'none',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1.5,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: 8,
    paddingBottom: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconPill: {
    paddingHorizontal: 18,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconPillActive: {
    backgroundColor: COLORS.pink,
    borderColor: COLORS.ink,
  },
  tabLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 11.5,
    color: COLORS.inkMuted,
  },
  tabLabelActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.ink,
  },
});
