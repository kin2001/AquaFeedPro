import { createContext, useCallback, useContext, useState } from "react";
import {
  Animated as LegacyAnimated,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Radii, Spacing, themed } from "@/constants/theme";
import { useSkeletonPulse } from "./motion";
import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";
type SceneDescriptor = {
  route: { key: string; name: string };
  render: () => React.ReactNode;
};

export const TabSceneReadyContext = createContext<(() => void) | null>(null);

/** Presentation coordinates only; Router retains the real route/data identities. */
export const TabScrubContext = createContext<{
  position: SharedValue<number>;
  preview: number | null;
} | null>(null);

export function declaredTabs<T extends { key: string; name: string }>(state: {
  routeNames: string[];
  routes: T[];
  index: number;
}) {
  return {
    index: state.routeNames.indexOf(state.routes[state.index].name),
    routes: state.routeNames.map(
      (name) =>
        state.routes.find((route) => route.name === name) ?? {
          key: name,
          name,
        },
    ),
  };
}

export function scrubPosition(x: number, width: number, count = 4) {
  "worklet";
  return Math.max(
    0,
    Math.min(count - 1, (x / Math.max(1, width)) * count - 0.5),
  );
}

export function releaseTab(
  position: number,
  previous: number,
  count: number,
  commit: (index: number) => boolean,
) {
  const next = Math.max(0, Math.min(count - 1, Math.round(position)));
  return next === previous || !commit(next) ? previous : next;
}

/** Skeleton cover until the real scene signals mount. Same pulse as in-content
 * skeletons; announcement preserved through the accessible label. */
function Ph({ opacity, style }: { opacity: object; style: object }) {
  return <LegacyAnimated.View style={[style, { opacity }]} />;
}

function SceneSkeleton({ live, slot }: { live: boolean; slot: number }) {
  const styles = useStyles();
  const opacity = useSkeletonPulse();
  return (
    <View
      pointerEvents="none"
      accessible
      accessibilityLabel="Loading page"
      aria-busy
      accessibilityLiveRegion={live ? "polite" : "none"}
      style={[StyleSheet.absoluteFill, styles.skeletonCover]}
    >
      {slot === 0 ? (
        <>
          <Ph opacity={opacity} style={styles.skeletonTitle} />
          <Ph opacity={opacity} style={styles.skeletonHero} />
          <View style={styles.skeletonRow}>
            <Ph opacity={opacity} style={styles.skeletonHalf} />
            <Ph opacity={opacity} style={styles.skeletonHalf} />
          </View>
          <Ph opacity={opacity} style={styles.skeletonButton} />
        </>
      ) : slot === 2 ? (
        <>
          <Ph opacity={opacity} style={styles.skeletonTitle} />
          <View style={styles.skeletonRow}>
            <Ph opacity={opacity} style={styles.skeletonHalf} />
            <Ph opacity={opacity} style={styles.skeletonHalf} />
          </View>
          <Ph opacity={opacity} style={styles.skeletonRowItem} />
          <Ph opacity={opacity} style={styles.skeletonRowItem} />
        </>
      ) : (
        <>
          <Ph opacity={opacity} style={styles.skeletonTitle} />
          <Ph opacity={opacity} style={styles.skeletonCard} />
          <Ph opacity={opacity} style={styles.skeletonRowItem} />
          <Ph opacity={opacity} style={styles.skeletonRowItem} />
        </>
      )}
    </View>
  );
}

export function TabScene({
  descriptor,
  index,
  isFocused,
  loaded,
}: {
  descriptor: SceneDescriptor;
  index: number;
  isFocused: boolean;
  loaded: boolean;
}) {
  const scrub = useContext(TabScrubContext);
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => setReady(true), []);
  const { width } = useWindowDimensions();
  const previewed =
    scrub?.preview !== null &&
    scrub?.preview !== undefined &&
    (index === scrub.preview || index === scrub.preview + 1);
  const [retained, setRetained] = useState(loaded || isFocused || previewed);
  if (!retained && (loaded || isFocused || previewed)) setRetained(true);
  const style = useAnimatedStyle(() => {
    const offset = index - (scrub?.position.value ?? index);
    const away = Math.min(1, Math.abs(offset));
    return {
      transform: [{ translateX: offset * width }, { scale: 1 - 0.06 * away }],
      opacity: Math.abs(offset) <= 1.01 ? 1 - 0.5 * away : 0,
    };
  }, [scrub, index, width]);
  if (!retained && !loaded && !isFocused && !previewed) return null;
  return (
    <Animated.View
      pointerEvents={isFocused ? "auto" : "none"}
      aria-hidden={!isFocused}
      accessibilityElementsHidden={!isFocused}
      importantForAccessibility={isFocused ? "auto" : "no-hide-descendants"}
      style={[StyleSheet.absoluteFill, style]}
    >
      <TabSceneReadyContext.Provider value={markReady}>
        {descriptor.render()}
      </TabSceneReadyContext.Provider>
      {!ready ? <SceneSkeleton live={isFocused} slot={index} /> : null}
    </Animated.View>
  );
}

const useStyles = themed(({ Colors }) =>
  StyleSheet.create({
    skeletonCover: {
      backgroundColor: Colors.background,
      paddingHorizontal: Spacing.page,
      paddingTop: Spacing.four,
      gap: Spacing.cardGap,
    },
    skeletonTitle: {
      width: "40%",
      height: 32,
      marginBottom: Spacing.three,
      borderRadius: Radii.segment,
      backgroundColor: Colors.border,
    },
    skeletonHero: {
      height: 356,
      borderRadius: Radii.card,
      backgroundColor: Colors.border,
    },
    skeletonCard: {
      height: 172,
      borderRadius: Radii.card,
      backgroundColor: Colors.border,
    },
    skeletonButton: {
      height: 52,
      borderRadius: Radii.pill,
      backgroundColor: Colors.border,
    },
    skeletonRow: {
      flexDirection: "row",
      gap: Spacing.cardGap,
    },
    skeletonHalf: {
      flex: 1,
      height: 148,
      borderRadius: Radii.card,
      backgroundColor: Colors.border,
    },
    skeletonRowItem: {
      height: 104,
      borderRadius: Radii.card,
      backgroundColor: Colors.border,
    },
  }),
);
