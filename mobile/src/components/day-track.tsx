import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { dayTrack, displayTime } from "./feed-status";
import { useEntryProgress } from "./motion";
import { themed, useTheme } from "@/constants/theme";
import type { Schedule } from "@/lib/schedules";

const hours = ["12 AM", "6 AM", "12 PM", "6 PM", "12 AM"];

/** Today on one line: enabled feeding times and how much of the day has passed.
 * A passed mark means the time has passed, not that feed was dispensed. */
export function DayTrack({
  schedules,
  timezone,
  scope,
  tone = "light",
}: {
  schedules: Schedule[];
  timezone: string;
  scope: string;
  tone?: "light" | "dark";
}) {
  const { Colors } = useTheme();
  const styles = useStyles();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const clock = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(clock);
  }, []);
  const dark = tone === "dark";
  const today = dayTrack(schedules, timezone, now);
  const progress = useEntryProgress(1, true, scope, 900);
  const live = dark ? Colors.accentOnInk : Colors.accent;
  const line = dark ? Colors.onInkLine : Colors.progressTrack;
  return (
    <View
      accessible
      accessibilityLabel={
        today.marks.length
          ? `Enabled feeding times today: ${today.marks.map((mark) => displayTime(mark.time)).join(", ")}`
          : "No enabled feeding times today"
      }
    >
      <View style={styles.rail}>
        <View style={[styles.line, { backgroundColor: line }]} />
        <View
          style={[
            styles.line,
            {
              right: undefined,
              width: `${today.now * progress * 100}%`,
              backgroundColor: live,
            },
          ]}
        />
        {today.marks.map((mark) => (
          <View
            key={mark.time}
            style={[
              styles.mark,
              {
                left: `${mark.at * 100}%`,
                borderColor: live,
                backgroundColor: mark.passed
                  ? live
                  : dark
                    ? Colors.panel
                    : Colors.surface,
              },
            ]}
          />
        ))}
      </View>
      {dark ? (
        <View style={styles.hours}>
          {hours.map((hour, index) => (
            <Text key={index} style={styles.hour}>
              {hour}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = themed(({ Colors, Typography }) =>
  StyleSheet.create({
    rail: { height: 14, justifyContent: "center" },
    line: {
      position: "absolute",
      left: 0,
      right: 0,
      height: 4,
      borderRadius: 2,
    },
    mark: {
      position: "absolute",
      width: 14,
      height: 14,
      marginLeft: -7,
      borderRadius: 7,
      borderWidth: 3,
    },
    hours: {
      marginTop: 8,
      flexDirection: "row",
      justifyContent: "space-between",
    },
    hour: { ...Typography.metadata, color: Colors.onInkSecondary },
  }),
);
