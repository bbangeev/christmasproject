import { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, View, type ViewStyle } from "react-native";
import { colors } from "./ui";

const BULB_COLORS = ["#FFD54A", "#3FB06B", "#4FA3E0", "#FF6B6B", "#F7F1E3"];

/** One light bulb that softly blinks. */
function Bulb({ color, index }: { color: string; index: number }) {
  const glow = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const useNativeDriver = Platform.OS !== "web";
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay((index % 5) * 280),
        Animated.timing(glow, { toValue: 0.35, duration: 700, useNativeDriver }),
        Animated.timing(glow, { toValue: 1, duration: 700, useNativeDriver }),
        Animated.delay(1400 - (index % 5) * 280),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [glow, index]);

  return (
    <View style={[styles.bulbWrap, { marginTop: index % 2 === 0 ? 0 : 5 }]}>
      <View style={styles.cap} />
      <Animated.View
        style={[styles.bulb, { backgroundColor: color, opacity: glow, shadowColor: color }]}
      />
    </View>
  );
}

/** A string of Christmas lights, e.g. under the header or on top of a card. */
export function Garland({ count = 14, style }: { count?: number; style?: ViewStyle }) {
  return (
    <View pointerEvents="none" style={[styles.garland, style]}>
      <View style={styles.wire} />
      {Array.from({ length: count }, (_, i) => (
        <Bulb key={i} index={i} color={BULB_COLORS[i % BULB_COLORS.length]} />
      ))}
    </View>
  );
}

/** Background of every screen header: deep red with a gold edge and a string of lights. */
export function HeaderBackground() {
  return (
    <View style={styles.header}>
      <Garland count={18} style={styles.headerGarland} />
      <View style={styles.headerEdge} />
    </View>
  );
}

/** Red and white candy-cane stripes, used as a thin decorative band. */
export function CandyStripe({ height = 8, style }: { height?: number; style?: ViewStyle }) {
  return (
    <View pointerEvents="none" style={[{ height, overflow: "hidden", flexDirection: "row" }, style]}>
      {Array.from({ length: 60 }, (_, i) => (
        <View
          key={i}
          style={{
            width: 12,
            height: height * 3,
            marginTop: -height,
            backgroundColor: i % 2 === 0 ? colors.red : "#FFFFFF",
            transform: [{ skewX: "-35deg" }],
          }}
        />
      ))}
    </View>
  );
}

/** Little snowdrifts along the bottom edge of a coloured card. */
export function Snowdrift() {
  return (
    <View pointerEvents="none" style={styles.drift}>
      {[46, 30, 54, 36, 48, 28, 42].map((size, i) => (
        <View key={i} style={{ width: size * 1.6, height: size, borderRadius: size, backgroundColor: colors.snow, marginHorizontal: -10, marginBottom: -size / 2 }} />
      ))}
    </View>
  );
}

/** A simple drawn Christmas tree (three triangles and a trunk), used instead of an emoji. */
export function Tree({ color = "#F6E7B0", size = 60, style }: { color?: string; size?: number; style?: ViewStyle }) {
  const tier = (w: number, h: number, top: number) => (
    <View
      style={{
        width: 0,
        height: 0,
        marginTop: top,
        borderLeftWidth: w / 2,
        borderRightWidth: w / 2,
        borderBottomWidth: h,
        borderLeftColor: "transparent",
        borderRightColor: "transparent",
        borderBottomColor: color,
      }}
    />
  );
  return (
    <View style={[{ alignItems: "center", width: size }, style]} accessibilityElementsHidden importantForAccessibility="no">
      {tier(size * 0.5, size * 0.3, 0)}
      {tier(size * 0.75, size * 0.32, -size * 0.14)}
      {tier(size, size * 0.34, -size * 0.14)}
      <View style={{ width: size * 0.16, height: size * 0.14, backgroundColor: color }} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flex: 1, backgroundColor: colors.red, overflow: "hidden" },
  headerGarland: { position: "absolute", left: 0, right: 0, bottom: 4 },
  headerEdge: { position: "absolute", left: 0, right: 0, bottom: 0, height: 3, backgroundColor: colors.gold },
  garland: { flexDirection: "row", justifyContent: "space-around", alignItems: "flex-start", height: 18, paddingHorizontal: 6 },
  wire: { position: "absolute", left: 0, right: 0, top: 3, height: 1.5, backgroundColor: "rgba(20, 40, 25, 0.55)" },
  bulbWrap: { alignItems: "center" },
  cap: { width: 4, height: 3, backgroundColor: "#3B3B3B", borderRadius: 1 },
  bulb: {
    width: 7,
    height: 10,
    borderRadius: 4,
    shadowOpacity: 0.9,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
  drift: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", justifyContent: "center", alignItems: "flex-end" },
});
