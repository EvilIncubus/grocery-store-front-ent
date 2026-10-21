import { createTheme } from "@mantine/core";

/** App-wide Mantine theme. Fresh, grocery-friendly green primary. */
export const theme = createTheme({
  primaryColor: "green",
  defaultRadius: "md",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  headings: {
    fontWeight: "600",
  },
});
