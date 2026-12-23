import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState, type Dispatch } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

import { useReducedMotion } from "./motion";
import { Spacing, themes, useTheme } from "@/constants/theme";

export type LaunchStage = "covered" | "revealing" | "open";

// The native splash is black in both themes, so the cover and the logo are too.
const splashInk = "#18181B";
const logoWhite = "#F4F4F5";

// Traced from assets/images/splash-icon.png on its 1024 grid. The native splash shows that
// picture 200 wide on the same black, so the first frame here matches it exactly.
const size = 200;
const unit = size / 1024;
const fish =
  "M644 394C640 416 631 439 624 460C639 455 655 446 670 440C668 529 593 594 512 614C472 623 431 619 394 639C353 661 326 697 302 735C305 665 303 640 273 576C265 561 255 546 250 529C284 519 329 543 356 563C369 537 381 511 399 488C456 417 555 376 644 394ZM590.3 451.6A27.6 27.6 0 1 0 535.1 451.6A27.6 27.6 0 1 0 590.3 451.6Z";
const wave =
  "M772 628C768 650 753 673 736 689C722 702 706 711 690 717C607 749 532 696 448 703C405 707 367 728 332 751C340 726 364 702 386 687C533 581 633 755 772 628Z";
// Black water in front of the fish; its surface runs through the gap between fish and wave.
const water =
  "M-512 620H284C299 660 298 705 299 744H316C340 706 365 680 392 663C440 633 520 628 600 640H1536V1536H-512Z";
const bigBubble = { x: 652, y: 308.5, r: 37.1 };
const smallBubble = { x: 707.6, y: 384.6, r: 25.7 };
const drops = [
  { x: 350, r: 14, across: -190, height: 330 },
  { x: 600, r: 12, across: 130, height: 400 },
  { x: 640, r: 17, across: 210, height: 250 },
];

const nativeDriver = Platform.OS !== "web";
const move = (
  value: Animated.Value,
  toValue: number,
  duration: number,
  easing: (value: number) => number,
  delay = 0,
) =>
  Animated.timing(value, {
    toValue,
    duration,
    delay,
    easing,
    useNativeDriver: nativeDriver,
    isInteraction: false,
  });

/** The logo comes alive once per app start: the fish dives, leaps out and settles, then its
 * bubble grows into the page. It covers the app only until the app is ready. */
export function LaunchIntro({
  ready,
  onStage,
}: {
  ready: boolean;
  onStage: Dispatch<LaunchStage>;
}) {
  const { dark, Colors } = useTheme();
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [played, setPlayed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // 1 is under water, 0 is the logo's own pose, -1 is the top of the leap.
  const [dive] = useState(() => new Animated.Value(0));
  const [splash] = useState(() => new Animated.Value(0));
  const [bubbles] = useState(() => [
    new Animated.Value(1),
    new Animated.Value(1),
  ]);
  const [name] = useState(() => new Animated.Value(0));
  const [flood] = useState(() => new Animated.Value(0));
  const [cover] = useState(() => new Animated.Value(1));
  const settled = reduced || played;

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    if (settled) {
      dive.setValue(0);
      splash.setValue(0);
      bubbles.forEach((bubble) => bubble.setValue(1));
      name.setValue(1);
      return;
    }
    const back = Easing.out(Easing.back(2));
    const intro = Animated.parallel([
      Animated.sequence([
        move(dive, 1, 220, Easing.in(Easing.quad), 120),
        move(dive, -1, 420, Easing.out(Easing.cubic)),
        move(dive, 0, 380, Easing.out(Easing.back(1.4))),
      ]),
      move(splash, 1, 620, Easing.linear, 370),
      ...bubbles.map((bubble, index) =>
        Animated.sequence([
          move(bubble, 0, 160, Easing.in(Easing.quad), 60 + 60 * index),
          move(bubble, 1, 380, back, 520 - 160 * index),
        ]),
      ),
      move(name, 1, 360, Easing.out(Easing.cubic), 700),
    ]);
    intro.start(({ finished }) => {
      if (finished) setPlayed(true);
    });
    return () => intro.stop();
  }, [settled, dive, splash, bubbles, name]);

  useEffect(() => {
    if (!settled || !ready) return;
    if (reduced) {
      onStage("open");
      return;
    }
    const grow = move(flood, 1, 380, Easing.in(Easing.quad), 100);
    const clear = move(cover, 0, 200, Easing.out(Easing.quad));
    grow.start(({ finished }) => {
      if (!finished) return;
      setLeaving(true);
      onStage("revealing");
      clear.start((result) => {
        if (result.finished) onStage("open");
      });
    });
    return () => {
      grow.stop();
      clear.stop();
    };
  }, [settled, ready, reduced, flood, cover, onStage]);

  const floodSize = 2 * Math.hypot(width / 2 + size, height / 2 + size);
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.cover, { opacity: cover }]}
    >
      <StatusBar style={leaving && !dark ? "dark" : "light"} />
      <Pressable
        accessible={false}
        onPress={() => setPlayed(true)}
        style={styles.stage}
      >
        <View
          aria-hidden
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.logo}
        >
          {drops.map((drop) => (
            <Animated.View
              key={drop.x}
              style={[
                circle(drop.x, 700, drop.r),
                {
                  transform: [
                    {
                      translateX: splash.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, drop.across * unit],
                      }),
                    },
                    {
                      // A thrown arc: up fast, slow at the top, back under the surface.
                      translateY: splash.interpolate({
                        inputRange: [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1],
                        outputRange: [0, 0.64, 0.91, 1, 0.91, 0.64, 0].map(
                          (rise) => -rise * drop.height * unit,
                        ),
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [
                  {
                    translateX: dive.interpolate({
                      inputRange: [-1, 0, 1],
                      outputRange: [24 * unit, 0, -110 * unit],
                    }),
                  },
                  {
                    translateY: dive.interpolate({
                      inputRange: [-1, 0, 1],
                      outputRange: [-170 * unit, 0, 440 * unit],
                    }),
                  },
                  {
                    rotate: dive.interpolate({
                      inputRange: [-1, 0, 1],
                      outputRange: ["14deg", "0deg", "-34deg"],
                    }),
                  },
                ],
              },
            ]}
          >
            <Svg width={size} height={size} viewBox="0 0 1024 1024">
              <Path d={fish} fill={logoWhite} fillRule="evenodd" />
            </Svg>
          </Animated.View>
          <Svg
            width={size * 2}
            height={size}
            viewBox="-512 512 2048 1024"
            style={styles.water}
          >
            <Path d={water} fill={splashInk} />
          </Svg>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [
                  {
                    // The surface swells as the fish breaks through it.
                    translateY: splash.interpolate({
                      inputRange: [0, 0.15, 0.45, 0.75, 1],
                      outputRange: [0, 5, -4, 2, 0],
                    }),
                  },
                  {
                    rotate: splash.interpolate({
                      inputRange: [0, 0.15, 0.45, 0.75, 1],
                      outputRange: ["0deg", "3deg", "-3deg", "1deg", "0deg"],
                    }),
                  },
                ],
              },
            ]}
          >
            <Svg width={size} height={size} viewBox="0 0 1024 1024">
              <Path d={wave} fill={logoWhite} />
            </Svg>
          </Animated.View>
          {[bigBubble, smallBubble].map((bubble, index) => (
            <Animated.View
              key={bubble.x}
              style={[
                circle(bubble.x, bubble.y, bubble.r),
                {
                  opacity: bubbles[index].interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, 1, 1],
                  }),
                  transform: [
                    {
                      translateY: bubbles[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: [110 * unit, 0],
                      }),
                    },
                    { scale: bubbles[index] },
                  ],
                },
              ]}
            />
          ))}
          {/* Full size and scaled down, so the edge stays sharp while it grows. */}
          <Animated.View
            style={[
              circle(bigBubble.x, bigBubble.y, floodSize / 2 / unit),
              {
                overflow: "hidden",
                backgroundColor: Colors.background,
                opacity: flood.interpolate({
                  inputRange: [0, 0.001, 1],
                  outputRange: [0, 1, 1],
                }),
                transform: [
                  {
                    scale: flood.interpolate({
                      inputRange: [0, 1],
                      outputRange: [(2 * bigBubble.r * unit) / floodSize, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            {/* The bubble leaves white and turns into the page colour on its way out. */}
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: logoWhite,
                  opacity: flood.interpolate({
                    inputRange: [0, 0.15, 0.6],
                    outputRange: [1, 1, 0],
                    extrapolate: "clamp",
                  }),
                },
              ]}
            />
          </Animated.View>
        </View>
        <Animated.View
          style={[
            styles.caption,
            {
              opacity: Animated.multiply(
                name,
                flood.interpolate({
                  inputRange: [0, 0.3, 1],
                  outputRange: [1, 0, 0],
                }),
              ),
              transform: [
                {
                  translateY: name.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text accessibilityRole="header" style={styles.name}>
            AquaFeed Pro
          </Text>
          {settled && !ready ? (
            <View style={styles.status}>
              <ActivityIndicator size="small" color={logoWhite} />
              <Text style={styles.statusText}>
                Restoring this installation securely.
              </Text>
            </View>
          ) : null}
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const circle = (x: number, y: number, radius: number) => ({
  position: "absolute" as const,
  left: (x - radius) * unit,
  top: (y - radius) * unit,
  width: 2 * radius * unit,
  height: 2 * radius * unit,
  borderRadius: radius * unit,
  backgroundColor: logoWhite,
});

const styles = StyleSheet.create({
  cover: { backgroundColor: splashInk, overflow: "hidden" },
  stage: { flex: 1, alignItems: "center", justifyContent: "center" },
  logo: { width: size, height: size },
  water: { position: "absolute", left: -size / 2, top: size / 2 },
  caption: {
    position: "absolute",
    top: "50%",
    left: Spacing.page,
    right: Spacing.page,
    marginTop: size * 0.42,
    alignItems: "center",
    gap: Spacing.three,
  },
  name: { ...themes.dark.Typography.title },
  status: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  statusText: {
    ...themes.dark.Typography.supporting,
    flexShrink: 1,
  },
});
