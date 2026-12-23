/** Stands in for constants/theme in checks that do not look at colour. */
const theme = { dark: false, Colors: {}, Typography: {} };

export const themeMock = {
  Spacing: {},
  Radii: {},
  IconSize: {},
  useTheme: () => theme,
  themed: (make) => {
    const made = make(theme);
    return () => made;
  },
};
