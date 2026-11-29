import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../theme';

/**
 * Placeholder Home tab kept intentionally blank per assignment specification.
 */
export function HomeScreen() {
  return <View style={styles.container} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
