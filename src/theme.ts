import {
  Badge,
  Button,
  Card,
  createTheme,
  type CSSVariablesResolver,
  Input,
  Modal,
  Paper,
  Pagination,
  SegmentedControl,
  Table,
  type MantineColorsTuple,
  virtualColor,
} from "@mantine/core";

/** Greens-tinted charcoals for dark mode (Mantine's "dark" scale). */
const dark: MantineColorsTuple = [
  "#dfe7e1",
  "#b9c4bd",
  "#8e9c93",
  "#56645c",
  "#34413a",
  "#28332d",
  "#1d2621",
  "#141b17",
  "#0f1512",
  "#0a0f0c",
];

/** Deep forest green: the brand colour. */
const forest: MantineColorsTuple = [
  "#ecf6f0",
  "#d6eadf",
  "#aad4bd",
  "#7cbd99",
  "#55a87a",
  "#3c9a67",
  "#2c7d53",
  "#22613f",
  "#1a4b32",
  "#123626",
];

/** Warm tangerine: calls to action, highlights, price accents. */
const tangerine: MantineColorsTuple = [
  "#fff3e6",
  "#ffe4cc",
  "#ffc799",
  "#ffa661",
  "#fd8b34",
  "#f97b17",
  "#ef6f06",
  "#d45f00",
  "#bc5200",
  "#a24500",
];

/** Berry pink: small "only a few left" style accents. */
const berry: MantineColorsTuple = [
  "#ffeaf1",
  "#fbd3df",
  "#f3a5bd",
  "#ec7499",
  "#e64c7b",
  "#e33468",
  "#e2265e",
  "#c9194e",
  "#b41145",
  "#9e033a",
];

export const BRAND = {
  cream: "#FBF8F2",
  creamDeep: "#F3EDE1",
  ink: "#1C2321",
  forest: forest[8],
  forestDeep: forest[9],
  tangerine: tangerine[5],
};

export const theme = createTheme({
  colors: {
    forest,
    tangerine,
    berry,
    dark,
    // quiet text buttons: ink on light pages, light grey on dark ones
    ink: virtualColor({ name: "ink", light: "dark", dark: "gray" }),
  },
  primaryColor: "forest",
  primaryShade: { light: 7, dark: 5 },
  defaultRadius: "lg",
  black: BRAND.ink,
  fontFamily: "'Plus Jakarta Sans Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  headings: {
    fontFamily: "'Fraunces Variable', Georgia, 'Times New Roman', serif",
    fontWeight: "600",
    sizes: {
      h1: { fontSize: "clamp(2.4rem, 5vw, 4.2rem)", lineHeight: "1.02" },
      h2: { fontSize: "clamp(1.8rem, 3vw, 2.6rem)", lineHeight: "1.1" },
      h3: { fontSize: "1.5rem", lineHeight: "1.2" },
    },
  },
  shadows: {
    xs: "0 1px 2px rgba(28, 35, 33, 0.06)",
    sm: "0 2px 8px rgba(28, 35, 33, 0.06), 0 1px 2px rgba(28, 35, 33, 0.04)",
    md: "0 10px 30px -12px rgba(28, 35, 33, 0.18)",
    lg: "0 24px 60px -24px rgba(28, 35, 33, 0.28)",
    xl: "0 40px 90px -30px rgba(18, 54, 38, 0.45)",
  },
  components: {
    Button: Button.extend({ defaultProps: { radius: "xl" }, styles: { label: { fontWeight: 650 } } }),
    Card: Card.extend({ defaultProps: { radius: "xl" } }),
    Paper: Paper.extend({ defaultProps: { radius: "xl" } }),
    Badge: Badge.extend({ defaultProps: { radius: "xl" }, styles: { root: { textTransform: "none", fontWeight: 650 } } }),
    Input: Input.extend({ defaultProps: { radius: "md" } }),
    Modal: Modal.extend({ defaultProps: { radius: "xl", centered: true, overlayProps: { blur: 3 } } }),
    Pagination: Pagination.extend({ defaultProps: { radius: "xl" } }),
    SegmentedControl: SegmentedControl.extend({ defaultProps: { radius: "xl" } }),
    Table: Table.extend({ defaultProps: { verticalSpacing: "sm" } }),
  },
});

/** Warm cream page background instead of plain white. */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    "--mantine-color-body": BRAND.cream,
    "--mantine-color-default-border": "#E8E1D3",
    "--mantine-color-dimmed": "#6B6F66",
  },
  dark: {
    "--mantine-color-body": "#111714",
    "--mantine-color-default-border": "#2c3731",
    "--mantine-color-dimmed": "#98a69d",
  },
});
