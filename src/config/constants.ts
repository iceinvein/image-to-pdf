import { Directory, Paths } from "expo-file-system/next";

// App configuration constants
export const APP_CONFIG = {
	// App name - used for folder names and display
	APP_NAME: "ImageToPdfConverter",

	// Display name for UI
	DISPLAY_NAME: "Image to PDF",

	// Version
	VERSION: "1.0.0",
} as const;

// File system paths
export const FILE_PATHS = {
	// Default save directory
	// iOS: Documents/ImageToPdfConverter (accessible via Files app)
	// Android: Documents/ImageToPdfConverter (in app storage, accessible via Share/Open)
	get DEFAULT_SAVE_DIR() {
		return new Directory(Paths.document, APP_CONFIG.APP_NAME);
	},

	// Cache directory for temporary files
	get CACHE_DIR() {
		return new Directory(Paths.cache);
	},

	// Get display path for UI
	get DISPLAY_PATH() {
		return `Documents/${APP_CONFIG.APP_NAME}`;
	},
} as const;

// PDF generation defaults
export const PDF_DEFAULTS = {
	PAGE_SIZE: "A4" as const,
	COMPRESSION: 0.8,
	CUSTOM_WIDTH: 210,
	CUSTOM_HEIGHT: 297,
} as const;

// Storage keys for AsyncStorage
export const STORAGE_KEYS = {
	SAVE_FOLDER: "@ImageToPdfConverter:saveFolder",
	PDF_SETTINGS: "@ImageToPdfConverter:pdfSettings",
	PROJECTS: "@ImageToPdfConverter:projects",
	ONBOARDING_COMPLETE: "@ImageToPdfConverter:onboardingComplete",
} as const;
