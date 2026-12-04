import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme';

const LOGO_MARK = require('../../assets/images/logo-mark.png');

interface AppLogoProps {
  size?: number;
  variant?: 'default' | 'onNavy';
  showWordmark?: boolean;
  wordmarkSize?: 'display' | 'titleMd';
}

/**
 * ClassConnect brand mark + optional wordmark.
 */
export function AppLogo({
  size = 48,
  variant = 'default',
  showWordmark = false,
  wordmarkSize = 'display',
}: AppLogoProps) {
  const isOnNavy = variant === 'onNavy';
  const boxStyle = isOnNavy
    ? {
        width: size,
        height: size,
        borderRadius: size >= 48 ? radius.card : radius.button,
        backgroundColor: colors.onNavySurface,
        borderWidth: 1,
        borderColor: colors.onNavyBorder,
      }
    : {
        width: size,
        height: size,
        borderRadius: size >= 48 ? radius.card : radius.button,
        backgroundColor: colors.navy900,
      };
  const glyphSize = Math.round(size * 0.8);
  const wordmarkColor = isOnNavy ? colors.white : colors.navy900;

  return (
    <View style={styles.container}>
      <View
        style={[styles.markBox, boxStyle]}
        accessibilityLabel="ClassConnect logo"
      >
        <Image
          source={LOGO_MARK}
          style={{ width: glyphSize, height: glyphSize }}
          resizeMode="contain"
        />
      </View>

      {showWordmark && (
        <Text
          style={[
            wordmarkSize === 'display' ? typography.display : typography.titleMd,
            styles.wordmark,
            { color: wordmarkColor },
          ]}
        >
          CLASSCONNECT
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  markBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    letterSpacing: 1,
  },
});
