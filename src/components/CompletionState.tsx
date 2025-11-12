import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import * as Sharing from "expo-sharing";
import {
	Alert,
	Platform,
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
import { useAppState } from "../contexts/AppStateContext";
import { useTheme } from "../contexts/ThemeContext";
import { useAppSettings } from "../hooks/useAppSettings";

export default function CompletionState() {
	const { state, resetPdfState } = useAppState();
	const { colors, spacing, borderRadius, glassStyles } = useTheme();
	const { settings } = useAppSettings();

	const handleOpenPdf = async () => {
		if (!state.generatedPdfUri) return;

		try {
			if (Platform.OS === "ios") {
				// On iOS, use Sharing to open the PDF
				await Sharing.shareAsync(state.generatedPdfUri, {
					mimeType: "application/pdf",
					UTI: "com.adobe.pdf",
				});
			} else {
				// On Android, use IntentLauncher to open the PDF
				let contentUri = state.generatedPdfUri;

				// Only convert to content URI if it's a file:// URI
				if (!state.generatedPdfUri.startsWith("content://")) {
					contentUri = await FileSystem.getContentUriAsync(
						state.generatedPdfUri,
					);
				}

				// Use IntentLauncher to open the PDF with ACTION_VIEW
				await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
					data: contentUri,
					flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
					type: "application/pdf",
				});
			}
		} catch (error) {
			console.error("Open PDF error:", error);
			Alert.alert("Error", "Failed to open PDF");
		}
	};

	const handleShare = async () => {
		if (!state.generatedPdfUri) return;

		try {
			await Sharing.shareAsync(state.generatedPdfUri, {
				mimeType: "application/pdf",
				UTI: "com.adobe.pdf",
			});
		} catch (error) {
			console.error("Share error:", error);
			Alert.alert("Error", "Failed to share PDF");
		}
	};

	const handleDone = () => {
		resetPdfState();
	};

	const getSaveLocationText = () => {
		if (Platform.OS === "ios") {
			return "Saved to App Documents";
		}
		return `Saved to ${settings.saveFolderDisplayName}`;
	};

	const styles = createStyles(colors, spacing, borderRadius, glassStyles);

	return (
		<View style={styles.container}>
			<BlurView intensity={20} tint="dark" style={styles.card}>
				{/* Success Icon */}
				<View style={styles.iconContainer}>
					<View style={styles.successCircle}>
						<Ionicons name="checkmark" size={60} color="#fff" />
					</View>
				</View>

				{/* Success Message */}
				<Text style={styles.title}>PDF Created!</Text>
				<Text style={styles.subtitle}>
					Your PDF with {state.images.length}{" "}
					{state.images.length === 1 ? "image" : "images"} is ready
				</Text>

				{/* File Info */}
				<View style={styles.fileInfo}>
					<Ionicons name="folder-open" size={20} color={colors.primary.start} />
					<Text style={styles.fileInfoText} numberOfLines={2}>
						{getSaveLocationText()}
					</Text>
				</View>

				{/* Actions */}
				<View style={styles.actions}>
					{/* Open PDF Button */}
					<TouchableOpacity
						style={styles.openButton}
						onPress={handleOpenPdf}
						activeOpacity={0.8}
					>
						<Ionicons name="document-text-outline" size={24} color="#fff" />
						<Text style={styles.openButtonText}>Open PDF</Text>
					</TouchableOpacity>

					{/* Share Button */}
					<TouchableOpacity
						style={styles.shareButton}
						onPress={handleShare}
						activeOpacity={0.8}
					>
						<Ionicons name="share-outline" size={24} color="#fff" />
						<Text style={styles.shareButtonText}>Share PDF</Text>
					</TouchableOpacity>

					{/* Done Button */}
					<TouchableOpacity
						style={styles.doneButton}
						onPress={handleDone}
						activeOpacity={0.7}
					>
						<Text style={styles.doneButtonText}>Done</Text>
					</TouchableOpacity>
				</View>
			</BlurView>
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
			alignItems: "center",
			justifyContent: "center",
			padding: spacing.xl,
		},
		card: {
			...glassStyles.light,
			width: "100%",
			maxWidth: 400,
			padding: spacing.xl * 2,
			borderRadius: borderRadius.xl,
			alignItems: "center",
			overflow: "hidden",
		},
		iconContainer: {
			marginBottom: spacing.xl,
		},
		successCircle: {
			width: 120,
			height: 120,
			borderRadius: 60,
			backgroundColor: "#4ade80",
			alignItems: "center",
			justifyContent: "center",
			shadowColor: "#4ade80",
			shadowOffset: { width: 0, height: 8 },
			shadowOpacity: 0.4,
			shadowRadius: 16,
			elevation: 12,
		},
		title: {
			fontSize: 28,
			fontWeight: "bold",
			color: colors.text.primary,
			marginBottom: spacing.sm,
		},
		subtitle: {
			fontSize: 15,
			color: colors.text.secondary,
			textAlign: "center",
			marginBottom: spacing.xl,
		},
		fileInfo: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacing.sm,
			backgroundColor: "rgba(102, 126, 234, 0.1)",
			paddingHorizontal: spacing.lg,
			paddingVertical: spacing.md,
			borderRadius: borderRadius.md,
			marginBottom: spacing.xl,
			width: "100%",
		},
		fileInfoText: {
			fontSize: 13,
			color: colors.text.secondary,
			flex: 1,
			lineHeight: 18,
		},
		actions: {
			width: "100%",
			gap: spacing.md,
		},
		openButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: spacing.sm,
			backgroundColor: colors.primary.start,
			paddingVertical: spacing.lg,
			borderRadius: borderRadius.lg,
			shadowColor: colors.primary.start,
			shadowOffset: { width: 0, height: 4 },
			shadowOpacity: 0.3,
			shadowRadius: 8,
			elevation: 8,
		},
		openButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: "#fff",
		},
		shareButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: spacing.sm,
			backgroundColor: "rgba(102, 126, 234, 0.2)",
			borderWidth: 1,
			borderColor: colors.primary.start,
			paddingVertical: spacing.lg,
			borderRadius: borderRadius.lg,
		},
		shareButtonText: {
			fontSize: 17,
			fontWeight: "600",
			color: colors.primary.start,
		},
		doneButton: {
			alignItems: "center",
			justifyContent: "center",
			paddingVertical: spacing.md,
			borderRadius: borderRadius.lg,
		},
		doneButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text.secondary,
		},
	});
}
