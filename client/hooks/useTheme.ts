import { Colors } from "@/constants/theme";
import { useThemeMode } from "@/context/ThemeContext";

export function useTheme() {
  const { isDark, mode, setMode } = useThemeMode();
  const theme = Colors[isDark ? "dark" : "light"];

  return {
    theme,
    isDark,
    mode,
    setMode,
  };
}
