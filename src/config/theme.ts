// Glassmorphism Theme Configuration

export type ThemeMode = "light" | "dark";

export interface ThemeColors {
	primary: {
		start: string;
		end: string;
	};
	secondary: {
		start: string;
		end: string;
	};
	accent: {
		start: string;
		end: string;
	};
	glass: {
		light: string;
		medium: string;
		dark: string;
		border: string;
	};
	background: {
		primary: string;
		secondary: string;
		tertiary: string;
	};
	text: {
		primary: string;
		secondary: string;
		tertiary: string;
		disabled: string;
	};
	success: string;
	error: string;
	warning: string;
	info: string;
}

const DARK_COLORS: ThemeColors = {
	// Primary gradient colors - Modern blue-purple gradient
	primary: {
		start: "#6366f1", // Indigo-500
		end: "#8b5cf6", // Violet-500
	},
	secondary: {
		start: "#ec4899", // Pink-500
		end: "#f43f5e", // Rose-500
	},
	accent: {
		start: "#06b6d4", // Cyan-500
		end: "#0ea5e9", // Sky-500
	},

	// Glass colors - Enhanced for better depth
	glass: {
		light: "rgba(255, 255, 255, 0.08)",
		medium: "rgba(255, 255, 255, 0.12)",
		dark: "rgba(0, 0, 0, 0.2)",
		border: "rgba(255, 255, 255, 0.15)",
	},

	// Background - Deep, rich dark tones
	background: {
		primary: "#0a0a0f", // Very dark blue-black
		secondary: "#1a1a2e", // Dark navy
		tertiary: "#16213e", // Slightly lighter navy
	},

	// Text - High contrast for readability
	text: {
		primary: "#f8fafc", // Almost white
		secondary: "rgba(248, 250, 252, 0.85)", // Slightly dimmed
		tertiary: "rgba(248, 250, 252, 0.65)", // More dimmed
		disabled: "rgba(248, 250, 252, 0.4)", // Very dimmed
	},

	// Status colors - Vibrant and clear
	success: "#10b981", // Emerald-500
	error: "#ef4444", // Red-500
	warning: "#f59e0b", // Amber-500
	info: "#3b82f6", // Blue-500
};

const LIGHT_COLORS: ThemeColors = {
	// Primary gradient colors - Matching dark mode but adjusted for light
	primary: {
		start: "#6366f1", // Indigo-500
		end: "#8b5cf6", // Violet-500
	},
	secondary: {
		start: "#ec4899", // Pink-500
		end: "#f43f5e", // Rose-500
	},
	accent: {
		start: "#06b6d4", // Cyan-500
		end: "#0ea5e9", // Sky-500
	},

	// Glass colors - Subtle and elegant for light mode
	glass: {
		light: "rgba(255, 255, 255, 0.8)",
		medium: "rgba(255, 255, 255, 0.9)",
		dark: "rgba(0, 0, 0, 0.03)",
		border: "rgba(0, 0, 0, 0.08)",
	},

	// Background - Clean, soft whites and grays
	background: {
		primary: "#ffffff", // Pure white
		secondary: "#f8fafc", // Slate-50
		tertiary: "#f1f5f9", // Slate-100
	},

	// Text - High contrast for readability
	text: {
		primary: "#0f172a", // Slate-900
		secondary: "rgba(15, 23, 42, 0.8)", // Slightly dimmed
		tertiary: "rgba(15, 23, 42, 0.6)", // More dimmed
		disabled: "rgba(15, 23, 42, 0.4)", // Very dimmed
	},

	// Status colors - Same as dark mode for consistency
	success: "#10b981", // Emerald-500
	error: "#ef4444", // Red-500
	warning: "#f59e0b", // Amber-500
	info: "#3b82f6", // Blue-500
};

export const getColors = (mode: ThemeMode): ThemeColors => {
	return mode === "dark" ? DARK_COLORS : LIGHT_COLORS;
};

export const BLUR = {
	light: 10,
	medium: 20,
	heavy: 40,
};

export const SPACING = {
	xs: 4,
	sm: 8,
	md: 16,
	lg: 24,
	xl: 32,
	xxl: 48,
};

export const BORDER_RADIUS = {
	sm: 8,
	md: 12,
	lg: 16,
	xl: 24,
	full: 9999,
};

export const SHADOWS = {
	sm: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 2,
	},
	md: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.15,
		shadowRadius: 8,
		elevation: 4,
	},
	lg: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.2,
		shadowRadius: 16,
		elevation: 8,
	},
	glow: {
		shadowColor: "#667eea",
		shadowOffset: { width: 0, height: 0 },
		shadowOpacity: 0.5,
		shadowRadius: 20,
		elevation: 10,
	},
};

export const getGlassStyles = (colors: ThemeColors) => ({
	light: {
		backgroundColor: colors.glass.light,
		borderWidth: 1,
		borderColor: colors.glass.border,
	},
	medium: {
		backgroundColor: colors.glass.medium,
		borderWidth: 1,
		borderColor: colors.glass.border,
	},
	dark: {
		backgroundColor: colors.glass.dark,
		borderWidth: 1,
		borderColor: colors.glass.border,
	},
});
