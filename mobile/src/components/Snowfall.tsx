import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, useWindowDimensions, View } from "react-native";

type Flake = { x: number; size: number; duration: number; delay: number; drift: number; opacity: number; glyph: string };

// U+FE0E asks for the plain text glyph, so phones do not draw colour emoji.
const GLYPHS = ["❄\uFE0E", "❅\uFE0E", "•", "❆\uFE0E", "•"];

/** Same random look on every render, so flakes don't jump when the screen re-renders. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeFlakes(count: number, width: number): Flake[] {
  const rand = seeded(42);
  return Array.from({ length: count }, () => {
    const glyph = GLYPHS[Math.floor(rand() * GLYPHS.length)];
    const small = glyph === "•";
    return {
      x: rand() * width,
      size: small ? 7 + rand() * 6 : 12 + rand() * 12,
      duration: 9000 + rand() * 9000,
      delay: -rand() * 18000,
      drift: 15 + rand() * 30,
      opacity: 0.55 + rand() * 0.4,
      glyph,
    };
  });
}

function FallingFlake({ flake, height }: { flake: Flake; height: number }) {
  const fall = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start part-way through, so the screen is already full of snow when it opens.
    const start = (((-flake.delay) % flake.duration) / flake.duration);
    fall.setValue(start);
    const useNativeDriver = Platform.OS !== "web";
    let current: Animated.CompositeAnimation = Animated.timing(fall, {
      toValue: 1,
      duration: flake.duration * (1 - start),
      easing: Easing.linear,
      useNativeDriver,
    });
    let stopped = false;
    current.start(({ finished }) => {
      if (!finished || stopped) return;
      fall.setValue(0);
      current = Animated.loop(Animated.timing(fall, { toValue: 1, duration: flake.duration, easing: Easing.linear, useNativeDriver }));
      current.start();
    });
    return () => {
      stopped = true;
      current.stop();
    };
  }, [fall, flake]);

  const translateY = fall.interpolate({ inputRange: [0, 1], outputRange: [-30, height + 30] });
  const translateX = fall.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, flake.drift, 0, -flake.drift, 0],
  });
  const rotate = fall.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  return (
    <Animated.View style={[styles.flake, { left: flake.x, opacity: flake.opacity, transform: [{ translateY }, { translateX }, { rotate }] }]}>
      <Text style={[styles.glyph, { fontSize: flake.size, lineHeight: flake.size * 1.2 }]}>{flake.glyph}</Text>
    </Animated.View>
  );
}

/**
 * Gentle falling snow drawn over the whole app. It never catches taps
 * (pointerEvents "none") and stops when the phone asks for reduced motion.
 */
export function Snowfall({ count = 42 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const flakes = useMemo(() => makeFlakes(count, width), [count, width]);
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {flakes.map((f, i) => (
        <FallingFlake key={i} flake={f} height={height} />
      ))}
    </View>
  );
}

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.("reduceMotionChanged", setReduce);
    return () => sub?.remove();
  }, []);
  return reduce;
}

const styles = StyleSheet.create({
  flake: { position: "absolute", top: 0 },
  glyph: {
    color: "#FFFFFF",
    textShadowColor: "rgba(70, 110, 150, 0.8)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 2,
  },
});
