import "expo-sqlite/localStorage/install";
import { useSyncExternalStore } from "react";
import { Appearance } from "react-native";

export type AppearanceMode = "system" | "light" | "dark";

const STORAGE_KEY = "aquafeed-appearance";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

function readMode(): AppearanceMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}

// Read before the first frame, so the app never opens in the wrong theme.
let mode = readMode();

/** Native menus, keyboards and date pickers follow the same choice. The web has no override. */
function applyToSystemUi() {
  Appearance.setColorScheme?.(mode === "system" ? "auto" : mode);
}

if (mode !== "system") applyToSystemUi();
Appearance.addChangeListener(notify);

const currentMode = () => mode;
const currentScheme = () =>
  mode === "system"
    ? Appearance.getColorScheme() === "dark"
      ? "dark"
      : "light"
    : mode;

export function setAppearance(next: AppearanceMode) {
  mode = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // The choice still applies until the app closes.
  }
  applyToSystemUi();
  notify();
}

export const useAppearance = () =>
  useSyncExternalStore(subscribe, currentMode, (): AppearanceMode => "system");

export const useScheme = () =>
  useSyncExternalStore(
    subscribe,
    currentScheme,
    (): "light" | "dark" => "light",
  );
