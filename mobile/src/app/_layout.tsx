import "@/lib/install-crypto";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  AppIcon,
  AppPage,
  Button,
  Notice,
  ScreenHeader,
} from "@/components/app-shell";
import { Spacing, themed, useTheme } from "@/constants/theme";
import { DeviceAccessProvider, useDeviceAccess } from "@/lib/device-access";
import { subscribeDeviceUpdates } from "@/lib/device-changes";
import {
  DeviceUpdatesProvider,
  type DeviceUpdateRecovery,
  type DeviceUpdateScope,
} from "@/lib/device-updates";
import { NotificationController } from "@/lib/notification-controller";
import { LaunchIntro, type LaunchStage } from "@/components/launch-intro";
import {
  Motion,
  MotionPause,
  MotionProvider,
  useReducedMotion,
} from "@/components/motion";

void SplashScreen.preventAutoHideAsync();

export const unstable_settings = { anchor: "(tabs)" };

const sheetOptions = {
  presentation: "transparentModal",
  animation: "none",
  contentStyle: { backgroundColor: "transparent" },
} as const;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <MotionProvider>
      <DeviceAccessProvider>
        <RootDeviceUpdates>
          <NotificationController />
          <SystemChrome />
          <Opening>
            <RootNavigator />
          </Opening>
        </RootDeviceUpdates>
      </DeviceAccessProvider>
    </MotionProvider>
  );
}

/** The parts around the app: status bar, window background and browser controls. */
function SystemChrome() {
  const { dark, Colors } = useTheme();
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(Colors.background);
    if (Platform.OS === "web") {
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
    }
  }, [dark, Colors]);
  return <StatusBar style={dark ? "light" : "dark"} />;
}

/** Plays the logo once per app start while the app loads underneath it. */
function Opening({ children }: { children: ReactNode }) {
  const { phase } = useDeviceAccess();
  const [stage, setStage] = useState<LaunchStage>("covered");
  return (
    <>
      <MotionPause paused={stage === "covered"}>{children}</MotionPause>
      {stage === "open" ? null : (
        <LaunchIntro ready={phase !== "loading"} onStage={setStage} />
      )}
    </>
  );
}

function RootDeviceUpdates({ children }: { children: ReactNode }) {
  const {
    phase,
    installationId,
    selectedDevice,
    scopeRevision,
    readDeviceResourceVersions,
    readSelectedContact,
    readSelectedProfile,
  } = useDeviceAccess();
  const selectedDeviceId = selectedDevice?.deviceId;
  const updatesScope = useMemo<DeviceUpdateScope | null>(
    () =>
      installationId && selectedDeviceId
        ? {
            installationId,
            deviceId: selectedDeviceId,
            scopeRevision,
          }
        : null,
    [installationId, scopeRevision, selectedDeviceId],
  );
  const recovery = useMemo<DeviceUpdateRecovery>(
    () => ({
      readRevisions: readDeviceResourceVersions,
      readContact: readSelectedContact,
      readProfile: readSelectedProfile,
    }),
    [readDeviceResourceVersions, readSelectedContact, readSelectedProfile],
  );
  return (
    <DeviceUpdatesProvider
      scope={updatesScope}
      active={phase === "ready" && updatesScope !== null}
      subscribe={subscribeDeviceUpdates}
      recovery={recovery}
    >
      {children}
    </DeviceUpdatesProvider>
  );
}

function RootNavigator() {
  const { Colors, Typography } = useTheme();
  const styles = useStyles();
  const reduced = useReducedMotion();
  const { phase, bootstrapError, retryBootstrap } = useDeviceAccess();
  if (phase === "loading") {
    return (
      <View style={styles.launch}>
        <AppIcon size={96} decorative />
        <Text accessibilityRole="header" style={styles.launchTitle}>
          AquaFeed Pro
        </Text>
        <View style={styles.launchStatus}>
          <ActivityIndicator size="small" color={Colors.ink} />
          <Text style={Typography.supporting}>
            Restoring this installation securely.
          </Text>
        </View>
      </View>
    );
  }
  if (phase === "error") {
    return (
      <AppPage>
        <ScreenHeader title="Installation unavailable" />
        <Notice tone="error">
          {bootstrapError ?? "Secure installation access is unavailable."}
        </Notice>
        <Button onPress={retryBootstrap} icon="rotate-ccw">
          Retry installation
        </Button>
      </AppPage>
    );
  }
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: reduced ? "none" : "slide_from_right",
        animationDuration: Motion.transition,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="dev/components" />
      <Stack.Screen name="devices/add" />
      <Stack.Screen name="devices/[deviceId]" />
      <Stack.Screen name="schedules/new" options={sheetOptions} />
      <Stack.Screen name="schedules/[scheduleId]" options={sheetOptions} />
      <Stack.Screen name="history/[runId]" />
      <Stack.Screen name="feed/confirm" options={sheetOptions} />
      <Stack.Screen name="settings/[field]" options={sheetOptions} />
      <Stack.Screen name="notifications" options={sheetOptions} />
    </Stack>
  );
}

const useStyles = themed(({ Colors, Typography }) =>
  StyleSheet.create({
    launch: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: Spacing.page,
      paddingBottom: 120,
      backgroundColor: Colors.background,
    },
    launchTitle: {
      ...Typography.title,
      marginTop: Spacing.four,
      textAlign: "center",
    },
    launchStatus: {
      marginTop: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.two,
    },
  }),
);
