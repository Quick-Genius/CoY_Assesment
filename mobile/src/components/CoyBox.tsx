import React from 'react';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { COLORS } from '../theme';

interface CoyBoxProps {
  children: React.ReactNode;
  offset?: number;
  borderRadius?: number;
  backgroundColor?: string;
  overflowHidden?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Cross-platform Coy neo-brutalist card/button container.
 * Uses a real offset #15121D shadow layer instead of platform-divergent
 * iOS shadowOffset / Android elevation so iOS, Android, and Web render identically.
 */
export function CoyBox({
  children,
  offset = 3,
  borderRadius = 20,
  backgroundColor = COLORS.surface,
  overflowHidden = false,
  style,
  contentStyle,
}: CoyBoxProps) {
  return (
    <View style={[styles.wrapper, { marginRight: offset, marginBottom: offset }, style]}>
      <View
        pointerEvents="none"
        style={[
          styles.shadowLayer,
          {
            top: offset,
            left: offset,
            right: -offset,
            bottom: -offset,
            borderRadius,
          },
        ]}
      />
      <View
        style={[
          styles.surface,
          {
            borderRadius,
            backgroundColor,
            overflow: overflowHidden ? 'hidden' : 'visible',
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  shadowLayer: {
    position: 'absolute',
    backgroundColor: COLORS.ink,
  },
  surface: {
    borderWidth: 2,
    borderColor: COLORS.ink,
  },
});
