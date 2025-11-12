import AsyncStorage from "@react-native-async-storage/async-storage";
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from "react";
import { useColorScheme } from "react-native";
import {
	BLUR,
	BORDER_RADIUS,
	getColors,
	getGlassStyles,
	SHADOWS,
	SPACING,
	type ThemeColors,
	type ThemeMode,
} from "../config/theme";

const THEME_STORAGE_KEY = "@app_theme_mode";

interface ThemeContextType {
	mode: ThemeMode;
	colors: ThemeColors;
	blur: typeof BLUR;
	spacing: typeof SPACING;
	borderRadius: typeof BORDER_RADIUS;
	shadows: typeof SHADOWS;
	glassStyles: ReturnType<typeof getGlassStyles>;
	toggleTheme: () => void;
	setTheme: (mode: ThemeMode) => void;
	isSystemTheme: boolean;
	setSystemTheme: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
	children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
	const systemColorScheme = useColorScheme();
	const [mode, setMode] = useState<ThemeMode>(systemColorScheme || "dark");
	const [isSystemTheme, setIsSystemTheme] = useState(true);

	const loadThemePreference = useCallback(async () => {
		try {
			const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
			if (stored) {
				const { mode: storedMode, useSystem } = JSON.parse(stored);
				setIsSystemTheme(useSystem);
				if (!useSystem) {
					setMode(storedMode);
				} else if (systemColorScheme) {
					setMode(systemColorScheme);
				}
			} else if (systemColorScheme) {
				setMode(systemColorScheme);
			}
		} catch (error) {
			console.error("Failed to load theme preference:", error);
		}
	}, [systemColorScheme]);

	// Load theme preference on mount
	useEffect(() => {
		loadThemePreference();
	}, [loadThemePreference]);

	// Update theme when system theme changes (if system theme is enabled)
	useEffect(() => {
		if (isSystemTheme && systemColorScheme) {
			setMode(systemColorScheme);
		}
	}, [systemColorScheme, isSystemTheme]);

	const saveThemePreference = async (
		newMode: ThemeMode,
		useSystem: boolean,
	) => {
		try {
			await AsyncStorage.setItem(
				THEME_STORAGE_KEY,
				JSON.stringify({ mode: newMode, useSystem }),
			);
		} catch (error) {
			console.error("Failed to save theme preference:", error);
		}
	};

	const toggleTheme = () => {
		const newMode = mode === "dark" ? "light" : "dark";
		setMode(newMode);
		setIsSystemTheme(false);
		saveThemePreference(newMode, false);
	};

	const setTheme = (newMode: ThemeMode) => {
		setMode(newMode);
		setIsSystemTheme(false);
		saveThemePreference(newMode, false);
	};

	const setSystemTheme = (enabled: boolean) => {
		setIsSystemTheme(enabled);
		if (enabled && systemColorScheme) {
			setMode(systemColorScheme);
			saveThemePreference(systemColorScheme, true);
		} else {
			saveThemePreference(mode, false);
		}
	};

	const colors = getColors(mode);
	const glassStyles = getGlassStyles(colors);

	const value: ThemeContextType = {
		mode,
		colors,
		blur: BLUR,
		spacing: SPACING,
		borderRadius: BORDER_RADIUS,
		shadows: SHADOWS,
		glassStyles,
		toggleTheme,
		setTheme,
		isSystemTheme,
		setSystemTheme,
	};

	return (
		<ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
	);
}

export function useTheme() {
	const context = useContext(ThemeContext);
	if (context === undefined) {
		throw new Error("useTheme must be used within a ThemeProvider");
	}
	return context;
}
