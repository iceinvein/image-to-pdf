import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import { StorageAccessFramework } from "expo-file-system/legacy";
import { Directory } from "expo-file-system/next";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import {
	Alert,
	Platform,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { APP_CONFIG, STORAGE_KEYS } from "../config/constants";
import { useTheme } from "../contexts/ThemeContext";
import { useAppSettings } from "../hooks/useAppSettings";

interface OnboardingScreenProps {
	onComplete: () => void;
}

export default function OnboardingScreen({
	onComplete,
}: OnboardingScreenProps) {
	const { colors, spacing, borderRadius, glassStyles } = useTheme();
	const { updateSaveFolder } = useAppSettings();
	const [isSelecting, setIsSelecting] = useState(false);

	const handleSelectFolder = async () => {
		if (Platform.OS !== "android") {
			// iOS doesn't need folder selection, just use default
			await markOnboardingComplete();
			onComplete();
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
					// Mark onboarding complete and proceed
					await markOnboardingComplete();
					onComplete();
				} else {
					Alert.alert("Error", "Failed to set save folder. Please try again.");
				}
			}
		} catch (error) {
			console.error("Folder selection error:", error);
			Alert.alert("Error", "Failed to select folder. Please try again.");
		} finally {
			setIsSelecting(false);
		}
	};

	const markOnboardingComplete = async () => {
		try {
			await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, "true");
		} catch (error) {
			console.error("Failed to save onboarding status:", error);
		}
	};

	const styles = createStyles(colors, spacing, borderRadius, glassStyles);

	return (
		<LinearGradient
			colors={[
				colors.background.primary,
				colors.background.secondary,
				colors.background.tertiary,
			]}
			style={styles.container}
		>
			<SafeAreaView style={styles.safeArea}>
				<View style={styles.content}>
					{/* App Icon/Logo */}
					<BlurView intensity={30} tint="dark" style={styles.iconContainer}>
						<View style={[styles.iconCircle, glassStyles.medium]}>
							<Ionicons
								name="document-text"
								size={60}
								color={colors.primary.start}
							/>
						</View>
					</BlurView>

					{/* Welcome Message */}
					<Text style={styles.title}>Welcome to {APP_CONFIG.DISPLAY_NAME}</Text>
					<Text style={styles.subtitle}>
						Convert your images to PDF files easily
					</Text>

					{/* Folder Selection Explanation */}
					<BlurView intensity={20} tint="dark" style={styles.permissionSection}>
						<View style={[styles.permissionContent, glassStyles.medium]}>
							<View style={styles.sectionHeader}>
								<Ionicons
									name="folder-open"
									size={24}
									color={colors.primary.start}
								/>
								<Text style={styles.sectionTitle}>Choose Save Location</Text>
							</View>

							<Text style={styles.description}>
								Select where you'd like to save your PDF files. We recommend
								choosing your Downloads folder for easy access.
							</Text>

							<View
								style={[
									styles.benefitsBox,
									{ backgroundColor: colors.glass.dark },
								]}
							>
								<View style={styles.benefitsHeader}>
									<Ionicons name="sparkles" size={20} color={colors.success} />
									<Text style={styles.benefitsTitle}>Benefits:</Text>
								</View>
								<View style={styles.benefitItem}>
									<Ionicons
										name="checkmark-circle"
										size={16}
										color={colors.success}
									/>
									<Text style={styles.benefitText}>
										Save to Downloads, Documents, or SD card
									</Text>
								</View>
								<View style={styles.benefitItem}>
									<Ionicons
										name="checkmark-circle"
										size={16}
										color={colors.success}
									/>
									<Text style={styles.benefitText}>
										Easy access from any file manager
									</Text>
								</View>
								<View style={styles.benefitItem}>
									<Ionicons
										name="checkmark-circle"
										size={16}
										color={colors.success}
									/>
									<Text style={styles.benefitText}>
										Change location anytime in Settings
									</Text>
								</View>
							</View>
						</View>
					</BlurView>

					{/* Action Buttons */}
					<View style={styles.buttonContainer}>
						<TouchableOpacity
							style={[
								styles.grantButton,
								isSelecting && styles.grantButtonDisabled,
							]}
							onPress={handleSelectFolder}
							disabled={isSelecting}
						>
							<Ionicons
								name={isSelecting ? "hourglass-outline" : "folder-open"}
								size={20}
								color="#fff"
							/>
							<Text style={styles.grantButtonText}>
								{isSelecting ? "Selecting..." : "Select Save Folder"}
							</Text>
						</TouchableOpacity>
					</View>

					{/* Privacy Note */}
					<View style={styles.privacyNote}>
						<Ionicons
							name="lock-closed"
							size={14}
							color={colors.text.tertiary}
						/>
						<Text style={styles.privacyText}>
							You can change the save location anytime in Settings
						</Text>
					</View>
				</View>
			</SafeAreaView>
		</LinearGradient>
	);
}

const createStyles = (
	colors: ReturnType<typeof useTheme>["colors"],
	spacing: ReturnType<typeof useTheme>["spacing"],
	borderRadius: ReturnType<typeof useTheme>["borderRadius"],
	_glassStyles: ReturnType<typeof useTheme>["glassStyles"],
) =>
	StyleSheet.create({
		container: {
			flex: 1,
		},
		safeArea: {
			flex: 1,
		},
		content: {
			flex: 1,
			padding: spacing.lg,
			justifyContent: "center",
		},
		iconContainer: {
			alignItems: "center",
			marginBottom: spacing.xl,
			borderRadius: borderRadius.xl,
			overflow: "hidden",
		},
		iconCircle: {
			width: 120,
			height: 120,
			borderRadius: borderRadius.full,
			justifyContent: "center",
			alignItems: "center",
			margin: spacing.md,
		},
		title: {
			fontSize: 28,
			fontWeight: "bold",
			color: colors.text.primary,
			textAlign: "center",
			marginBottom: spacing.xs,
		},
		subtitle: {
			fontSize: 16,
			color: colors.text.secondary,
			textAlign: "center",
			marginBottom: spacing.xl,
		},
		permissionSection: {
			borderRadius: borderRadius.xl,
			marginBottom: spacing.lg,
			overflow: "hidden",
		},
		permissionContent: {
			padding: spacing.lg,
			borderRadius: borderRadius.xl,
		},
		sectionHeader: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacing.sm,
			marginBottom: spacing.md,
		},
		sectionTitle: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text.primary,
		},
		description: {
			fontSize: 15,
			color: colors.text.secondary,
			lineHeight: 22,
			marginBottom: spacing.lg,
		},
		stepsList: {
			marginBottom: spacing.lg,
			gap: spacing.md,
		},
		step: {
			flexDirection: "row",
			alignItems: "flex-start",
			gap: spacing.sm,
		},
		stepNumberContainer: {
			width: 28,
			height: 28,
			borderRadius: borderRadius.full,
			backgroundColor: colors.primary.start,
			justifyContent: "center",
			alignItems: "center",
		},
		stepNumber: {
			color: "#fff",
			fontSize: 14,
			fontWeight: "600",
		},
		stepText: {
			flex: 1,
			fontSize: 14,
			color: colors.text.primary,
			lineHeight: 28,
		},
		benefitsBox: {
			borderRadius: borderRadius.md,
			padding: spacing.md,
			gap: spacing.sm,
		},
		benefitsHeader: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacing.xs,
		},
		benefitsTitle: {
			fontSize: 15,
			fontWeight: "600",
			color: colors.text.primary,
		},
		benefitItem: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacing.xs,
		},
		benefitText: {
			fontSize: 14,
			color: colors.text.secondary,
		},
		buttonContainer: {
			gap: spacing.md,
		},
		grantButton: {
			flexDirection: "row",
			gap: spacing.sm,
			backgroundColor: colors.primary.start,
			borderRadius: borderRadius.md,
			padding: spacing.md,
			alignItems: "center",
			justifyContent: "center",
		},
		grantButtonDisabled: {
			opacity: 0.6,
		},
		grantButtonText: {
			color: "#fff",
			fontSize: 17,
			fontWeight: "600",
		},
		requiredText: {
			fontSize: 13,
			color: colors.text.tertiary,
			textAlign: "center",
			fontStyle: "italic",
		},
		privacyNote: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: spacing.xs,
			marginTop: spacing.lg,
		},
		privacyText: {
			fontSize: 12,
			color: colors.text.tertiary,
			fontStyle: "italic",
		},
	});
