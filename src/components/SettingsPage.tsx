import { Ionicons } from "@expo/vector-icons";
import * as Application from "expo-application";
import { BlurView } from "expo-blur";
import { StorageAccessFramework } from "expo-file-system/legacy";
import { Directory } from "expo-file-system/next";
import { useState } from "react";
import {
	Alert,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import type {
	BORDER_RADIUS,
	getGlassStyles,
	SPACING,
	ThemeColors,
} from "../config/theme";
import { useTheme } from "../contexts/ThemeContext";
import { useAppSettings } from "../hooks/useAppSettings";

export default function SettingsPage() {
	const {
		colors,
		spacing,
		borderRadius,
		glassStyles,
		mode,
		toggleTheme,
		isSystemTheme,
		setSystemTheme,
	} = useTheme();
	const { settings, updateSaveFolder } = useAppSettings();
	const [isSelecting, setIsSelecting] = useState(false);

	const handleChangeSaveLocation = async () => {
		if (Platform.OS !== "android") {
			Alert.alert(
				"Not Available",
				"Folder selection is only available on Android.",
			);
			return;
		}

		setIsSelecting(true);
		try {
			// Request directory permissions using Storage Access Framework
			const permissions =
				await StorageAccessFramework.requestDirectoryPermissionsAsync();

			if (permissions.granted) {
				// Create a Directory object from the granted URI
				const selectedFolder = new Directory(permissions.directoryUri);

				// Update the save folder
				const success = await updateSaveFolder(selectedFolder);

				if (success) {
					Alert.alert(
						"Folder Updated",
						"PDFs will now be saved to the selected folder.",
					);
				} else {
					Alert.alert("Error", "Failed to update save folder.");
				}
			}
		} catch (error) {
			console.error("Folder selection error:", error);
			Alert.alert("Error", "Failed to select folder. Please try again.");
		} finally {
			setIsSelecting(false);
		}
	};

	const handleAbout = () => {
		const version = Application.nativeApplicationVersion || "1.0.0";
		const buildNumber = Application.nativeBuildVersion || "1";

		Alert.alert(
			"About",
			`Image to PDF Converter\n\nVersion: ${version} (${buildNumber})\n\nA simple and elegant app to convert images to PDF documents.`,
			[{ text: "OK" }],
		);
	};

	const styles = createStyles(colors, spacing, borderRadius, glassStyles);

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.headerTitle}>Settings</Text>
			</View>

			<ScrollView
				style={styles.scrollView}
				contentContainerStyle={styles.scrollContent}
			>
				{/* Save Location Section */}
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Storage</Text>

					<TouchableOpacity
						style={styles.settingCard}
						onPress={handleChangeSaveLocation}
						activeOpacity={0.7}
						disabled={isSelecting}
					>
						<BlurView intensity={20} tint="dark" style={styles.settingCardBlur}>
							<View style={styles.settingIcon}>
								<Ionicons
									name={isSelecting ? "hourglass" : "folder"}
									size={24}
									color={colors.primary.start}
								/>
							</View>

							<View style={styles.settingInfo}>
								<Text style={styles.settingTitle}>
									{isSelecting ? "Selecting Folder..." : "Save Location"}
								</Text>
								<Text style={styles.settingValue} numberOfLines={1}>
									{Platform.OS === "ios"
										? "App Documents (iOS default)"
										: settings.saveFolderDisplayName}
								</Text>
							</View>

							{Platform.OS === "android" && (
								<Ionicons
									name="chevron-forward"
									size={20}
									color={colors.text.tertiary}
								/>
							)}
						</BlurView>
					</TouchableOpacity>
				</View>

				{/* Appearance Section */}
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Appearance</Text>

					{/* System Theme Toggle */}
					<TouchableOpacity
						style={styles.settingCard}
						onPress={() => setSystemTheme(!isSystemTheme)}
						activeOpacity={0.7}
					>
						<BlurView intensity={20} tint="dark" style={styles.settingCardBlur}>
							<View style={styles.settingIcon}>
								<Ionicons
									name="phone-portrait"
									size={24}
									color={colors.primary.start}
								/>
							</View>

							<View style={styles.settingInfo}>
								<Text style={styles.settingTitle}>Use System Theme</Text>
								<Text style={styles.settingValue}>
									{isSystemTheme ? "Follows device settings" : "Manual control"}
								</Text>
							</View>

							<View
								style={[styles.toggle, isSystemTheme && styles.toggleActive]}
							>
								<View
									style={[
										styles.toggleThumb,
										isSystemTheme && styles.toggleThumbActive,
									]}
								/>
							</View>
						</BlurView>
					</TouchableOpacity>

					{/* Manual Theme Toggle */}
					{!isSystemTheme && (
						<TouchableOpacity
							style={styles.settingCard}
							onPress={toggleTheme}
							activeOpacity={0.7}
						>
							<BlurView
								intensity={20}
								tint="dark"
								style={styles.settingCardBlur}
							>
								<View style={styles.settingIcon}>
									<Ionicons
										name={mode === "dark" ? "moon" : "sunny"}
										size={24}
										color={colors.primary.start}
									/>
								</View>

								<View style={styles.settingInfo}>
									<Text style={styles.settingTitle}>Theme</Text>
									<Text style={styles.settingValue}>
										{mode === "dark" ? "Dark Mode" : "Light Mode"}
									</Text>
								</View>

								<Ionicons
									name="chevron-forward"
									size={20}
									color={colors.text.tertiary}
								/>
							</BlurView>
						</TouchableOpacity>
					)}
				</View>

				{/* About Section */}
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>About</Text>

					<TouchableOpacity
						style={styles.settingCard}
						onPress={handleAbout}
						activeOpacity={0.7}
					>
						<BlurView intensity={20} tint="dark" style={styles.settingCardBlur}>
							<View style={styles.settingIcon}>
								<Ionicons
									name="information-circle"
									size={24}
									color={colors.primary.start}
								/>
							</View>

							<View style={styles.settingInfo}>
								<Text style={styles.settingTitle}>App Information</Text>
								<Text style={styles.settingValue}>
									Version {Application.nativeApplicationVersion || "1.0.0"}
								</Text>
							</View>

							<Ionicons
								name="chevron-forward"
								size={20}
								color={colors.text.tertiary}
							/>
						</BlurView>
					</TouchableOpacity>
				</View>
			</ScrollView>
		</View>
	);
}

function createStyles(
	colors: ThemeColors,
	spacing: typeof SPACING,
	borderRadius: typeof BORDER_RADIUS,
	glassStyles: ReturnType<typeof getGlassStyles>,
) {
	return StyleSheet.create({
		container: {
			flex: 1,
		},
		header: {
			paddingHorizontal: spacing.lg,
			paddingTop: spacing.lg,
			paddingBottom: spacing.md,
		},
		headerTitle: {
			fontSize: 28,
			fontWeight: "bold",
			color: colors.text.primary,
		},
		scrollView: {
			flex: 1,
		},
		scrollContent: {
			paddingHorizontal: spacing.lg,
			paddingBottom: spacing.xl,
		},
		section: {
			marginBottom: spacing.xl,
		},
		sectionTitle: {
			fontSize: 13,
			fontWeight: "600",
			color: colors.text.secondary,
			textTransform: "uppercase",
			letterSpacing: 0.5,
			marginBottom: spacing.sm,
			paddingHorizontal: spacing.xs,
		},
		settingCard: {
			marginBottom: spacing.sm,
			borderRadius: borderRadius.lg,
			overflow: "hidden",
		},
		settingCardBlur: {
			...glassStyles.light,
			flexDirection: "row",
			alignItems: "center",
			padding: spacing.md,
			borderRadius: borderRadius.lg,
			overflow: "hidden",
		},
		settingIcon: {
			width: 44,
			height: 44,
			borderRadius: borderRadius.md,
			backgroundColor: "rgba(102, 126, 234, 0.1)",
			alignItems: "center",
			justifyContent: "center",
			marginRight: spacing.md,
		},
		settingInfo: {
			flex: 1,
		},
		settingTitle: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text.primary,
			marginBottom: 2,
		},
		settingValue: {
			fontSize: 13,
			color: colors.text.secondary,
		},
		badge: {
			backgroundColor: "rgba(102, 126, 234, 0.2)",
			paddingHorizontal: spacing.sm,
			paddingVertical: 4,
			borderRadius: borderRadius.sm,
		},
		badgeText: {
			fontSize: 12,
			fontWeight: "600",
			color: colors.primary.start,
		},
		toggle: {
			width: 50,
			height: 28,
			borderRadius: 14,
			backgroundColor: colors.glass.dark,
			borderWidth: 1,
			borderColor: colors.glass.border,
			padding: 2,
			justifyContent: "center",
		},
		toggleActive: {
			backgroundColor: colors.primary.start,
			borderColor: colors.primary.start,
		},
		toggleThumb: {
			width: 22,
			height: 22,
			borderRadius: 11,
			backgroundColor: colors.text.tertiary,
		},
		toggleThumbActive: {
			backgroundColor: "#ffffff",
			alignSelf: "flex-end",
		},
	});
}
