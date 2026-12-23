import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function load(path, modules, globals = {}) {
  const { outputText } = ts.transpileModule(
    readFileSync(new URL(path, import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: "es2022" } },
  );
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    require: (name) => modules[name] ?? {},
    ...globals,
  });
  return exports;
}

/** One app start on a phone that is `phone`-themed, with whatever was saved before. */
function start({ phone, saved = new Map(), storage = true, override = true }) {
  let changed;
  const native = [];
  const redraws = [];
  const appearance = load(
    "../src/lib/appearance.ts",
    {
      react: {
        useSyncExternalStore: (subscribe, read) => {
          subscribe(() => redraws.push(read()));
          return read();
        },
      },
      "react-native": {
        Appearance: {
          getColorScheme: () => phone,
          addChangeListener: (listener) => (changed = listener),
          ...(override && { setColorScheme: (mode) => native.push(mode) }),
        },
      },
    },
    storage
      ? {
          localStorage: {
            getItem: (key) => saved.get(key) ?? null,
            setItem: (key, value) => saved.set(key, value),
          },
        }
      : {},
  );
  const setPhone = (next) => {
    phone = next;
    changed();
  };
  return { ...appearance, native, redraws, saved, setPhone };
}

// Default follows the phone, including while the app is open.
const fresh = start({ phone: "dark" });
assert.equal(fresh.useAppearance(), "system");
assert.equal(fresh.useScheme(), "dark");
fresh.redraws.length = 0;
fresh.setPhone("light");
assert.ok(fresh.redraws.includes("light"), "the open app follows the phone");
assert.equal(fresh.useScheme(), "light");
assert.deepEqual(fresh.native, [], "Default never overrides the phone");

// A choice wins over the phone, reaches native menus and survives a restart.
fresh.setAppearance("dark");
assert.equal(fresh.useScheme(), "dark");
assert.deepEqual(fresh.native, ["dark"]);
const restarted = start({ phone: "light", saved: fresh.saved });
assert.equal(restarted.useScheme(), "dark", "the first frame is already dark");
assert.deepEqual(restarted.native, ["dark"]);

// Default hands control back to the phone.
restarted.setAppearance("system");
assert.equal(restarted.useScheme(), "light");
assert.equal(restarted.native.at(-1), "auto");

// Bad or missing storage falls back to Default; the choice still applies until the app closes.
const junk = new Map([["aquafeed-appearance", "purple"]]);
assert.equal(start({ phone: "light", saved: junk }).useAppearance(), "system");
const bare = start({ phone: "light", storage: false, override: false });
assert.equal(bare.useAppearance(), "system");
bare.setAppearance("dark");
assert.equal(bare.useScheme(), "dark");

// Text and controls stay readable in both themes.
const { themes } = load("../src/constants/theme.ts", {
  "@/lib/appearance": {},
});
const luminance = (hex) =>
  [1, 3, 5]
    .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};
const pairs = [
  ...["ink", "textSecondary", "textTertiary"].flatMap((text) =>
    ["background", "surface", "surfaceMuted", "dock"].map((on) => [text, on]),
  ),
  ["onPrimary", "primary"],
  ["onInk", "panel"],
  ["onInkSecondary", "panel"],
  ["panel", "onInk"],
  ["good", "goodSoft"],
  ["warn", "warnSoft"],
  ["danger", "dangerSoft"],
  ["warn", "surface"],
  ["danger", "surface"],
  ["disabledText", "disabledBackground"],
  ["controlBorder", "surface", 3],
  ["controlBorder", "background", 3],
];
for (const [name, { Colors }] of Object.entries(themes)) {
  for (const [text, on, least = 4.5] of pairs) {
    const ratio = contrast(Colors[text], Colors[on]);
    assert.ok(
      ratio >= least,
      `${name}: ${text} on ${on} is ${ratio.toFixed(2)}, needs ${least}`,
    );
  }
}

console.log("appearance checks passed");
