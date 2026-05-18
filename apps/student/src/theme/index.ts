import { DarkTheme, DefaultTheme } from "@react-navigation/native";
import { palette } from "@campus-shuttle/domain";

export interface AppTheme {
  isDark: boolean;
  colors: {
    background: string;
    surface: string;
    card: string;
    border: string;
    text: string;
    textMuted: string;
    primary: string;
    primarySoft: string;
    success: string;
    warning: string;
    danger: string;
  };
  navigationTheme: typeof DefaultTheme;
}

export const createTheme = (isDark: boolean): AppTheme => {
  const colors = isDark
    ? {
        background: "#020617",
        surface: "#0F172A",
        card: "#111C34",
        border: "#1E293B",
        text: "#F8FAFC",
        textMuted: "#94A3B8",
        primary: palette.blue,
        primarySoft: "#172554",
        success: palette.success,
        warning: palette.warning,
        danger: palette.danger,
      }
    : {
        background: palette.surface,
        surface: palette.white,
        card: palette.white,
        border: palette.border,
        text: palette.black,
        textMuted: palette.muted,
        primary: palette.blue,
        primarySoft: "#E8F0FF",
        success: palette.success,
        warning: palette.warning,
        danger: palette.danger,
      };

  return {
    isDark,
    colors,
    navigationTheme: {
      ...(isDark ? DarkTheme : DefaultTheme),
      colors: {
        ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
        background: colors.background,
        card: colors.surface,
        border: colors.border,
        text: colors.text,
        primary: colors.primary,
        notification: colors.primary,
      },
    },
  };
};
