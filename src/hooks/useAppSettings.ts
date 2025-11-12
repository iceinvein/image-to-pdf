import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory } from "expo-file-system/next";
import { useCallback, useEffect, useState } from "react";
import { STORAGE_KEYS } from "../config/constants";

export interface AppSettings {
	saveFolder: Directory | null;
	saveFolderDisplayName: string;
}

/**
 * Extract a friendly display name from a SAF URI
 * Example: content://...documents/tree/primary%3ADownload%2FHaha/ → "Download/Haha"
 */
function getFriendlyFolderName(uri: string): string {
	try {
		// For SAF URIs (content://)
		if (uri.startsWith("content://")) {
			// Extract the path segment after /tree/
			const match = uri.match(/\/tree\/([^/]+)/);
			if (match) {
				// Decode URI component (e.g., "primary%3ADownload%2FHaha" → "primary:Download/Haha")
				const decoded = decodeURIComponent(match[1]);

				// Remove the storage prefix (e.g., "primary:", "home:", etc.)
				const pathWithoutPrefix = decoded.replace(/^[^:]+:/, "");

				// Return the path or just the folder name
				return pathWithoutPrefix || "Selected Folder";
			}
		}

		// For file:// URIs, extract the last few path segments
		if (uri.startsWith("file://")) {
			const path = uri.replace("file://", "");
			const segments = path.split("/").filter(Boolean);
			// Return last 2 segments (e.g., "Documents/ImageToPdfConverter")
			return segments.slice(-2).join("/") || "Documents";
		}

		return "Custom Folder";
	} catch (error) {
		console.error("Failed to parse folder name:", error);
		return "Custom Folder";
	}
}

/**
 * Hook to manage app-wide settings including save folder location
 */
export function useAppSettings() {
	const [settings, setSettings] = useState<AppSettings>({
		saveFolder: null,
		saveFolderDisplayName: "No folder selected",
	});
	const [isLoading, setIsLoading] = useState(true);

	const loadSettings = useCallback(async () => {
		try {
			const savedSettings = await AsyncStorage.getItem(
				STORAGE_KEYS.SAVE_FOLDER,
			);
			if (savedSettings) {
				const parsed = JSON.parse(savedSettings);
				// Reconstruct Directory from saved path
				const dir = new Directory(parsed.saveFolderPath);
				const displayName =
					parsed.displayName || getFriendlyFolderName(parsed.saveFolderPath);
				setSettings({
					saveFolder: dir,
					saveFolderDisplayName: displayName,
				});
			}
			// If no saved settings, user needs to select a folder via onboarding
		} catch (error) {
			console.error("Failed to load settings:", error);
		} finally {
			setIsLoading(false);
		}
	}, []);

	// Load settings from storage on mount
	useEffect(() => {
		loadSettings();
	}, [loadSettings]);

	const updateSaveFolder = async (newFolder: Directory) => {
		try {
			console.log("📁 Updating save folder to:", newFolder.uri);

			// Ensure the folder exists
			await ensureFolderExists(newFolder);

			// Get friendly display name
			const displayName = getFriendlyFolderName(newFolder.uri);

			const newSettings = {
				saveFolder: newFolder,
				saveFolderDisplayName: displayName,
			};
			setSettings(newSettings);

			// Persist to storage (save the path and display name)
			await AsyncStorage.setItem(
				STORAGE_KEYS.SAVE_FOLDER,
				JSON.stringify({
					saveFolderPath: newFolder.uri,
					displayName,
				}),
			);

			console.log("✅ Save folder updated successfully:", displayName);
			return true;
		} catch (error) {
			console.error("❌ Failed to update save folder:", error);
			return false;
		}
	};

	const ensureFolderExists = async (directory: Directory) => {
		try {
			// SAF URIs (content://) already exist - skip creation
			const isSAFUri = directory.uri.startsWith("content://");

			if (isSAFUri) {
				console.log("Using SAF folder:", directory.uri);
				return;
			}

			// For file:// URIs, ensure the directory exists
			if (!directory.exists) {
				directory.create();
				console.log("Created folder:", directory.uri);
			}
		} catch (error) {
			console.error("Failed to create folder:", error);
			throw error;
		}
	};

	return {
		settings,
		isLoading,
		updateSaveFolder,
		ensureFolderExists,
	};
}
