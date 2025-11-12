import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as FileSystem from "expo-file-system/legacy";
import { File } from "expo-file-system/next";
import * as Sharing from "expo-sharing";
import {
	Alert,
	FlatList,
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

export default function HomePage() {
	const { state, deleteRecentFile } = useAppState();
	const { colors, spacing, borderRadius, glassStyles } = useTheme();

	const handleFilePress = (fileUri: string, fileName: string) => {
		Alert.alert(fileName, "What would you like to do?", [
			{
				text: "Share",
				onPress: () => handleShare(fileUri),
			},
			{
				text: "Delete",
				style: "destructive",
				onPress: () => handleDelete(fileUri, fileName),
			},
			{
				text: "Cancel",
				style: "cancel",
			},
		]);
	};

	const handleShare = async (fileUri: string) => {
		try {
			await Sharing.shareAsync(fileUri, {
				mimeType: "application/pdf",
				UTI: "com.adobe.pdf",
			});
		} catch (error) {
			console.error("Share error:", error);
			Alert.alert("Error", "Failed to share PDF");
		}
	};

	const handleDelete = async (fileUri: string, fileName: string) => {
		try {
			const file = new File(fileUri);
			if (file.exists) {
				await FileSystem.deleteAsync(fileUri);
			}

			// Find and delete from recent files
			const recentFile = state.recentFiles.find((f) => f.uri === fileUri);
			if (recentFile) {
				deleteRecentFile(recentFile.id);
			}

			Alert.alert("Success", `${fileName} has been deleted`);
		} catch (error) {
			console.error("Delete error:", error);
			Alert.alert("Error", "Failed to delete PDF");
		}
	};

	const formatDate = (timestamp: number) => {
		const date = new Date(timestamp);
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffMins = Math.floor(diffMs / 60000);
		const diffHours = Math.floor(diffMs / 3600000);
		const diffDays = Math.floor(diffMs / 86400000);

		if (diffMins < 1) return "Just now";
		if (diffMins < 60) return `${diffMins}m ago`;
		if (diffHours < 24) return `${diffHours}h ago`;
		if (diffDays < 7) return `${diffDays}d ago`;

		return date.toLocaleDateString();
	};

	const styles = createStyles(colors, spacing, borderRadius, glassStyles);

	if (state.recentFiles.length === 0) {
		return (
			<View style={styles.emptyContainer}>
				<BlurView intensity={20} style={styles.emptyCard}>
					<Ionicons
						name="document-text-outline"
						size={80}
						color={colors.text.tertiary}
					/>
					<Text style={styles.emptyTitle}>No PDFs yet</Text>
					<Text style={styles.emptySubtitle}>
						Create your first PDF by tapping the New tab
					</Text>
				</BlurView>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.headerTitle}>Recent PDFs</Text>
				<Text style={styles.headerSubtitle}>
					{state.recentFiles.length} files
				</Text>
			</View>

			<FlatList
				data={state.recentFiles}
				keyExtractor={(item) => item.id}
				contentContainerStyle={styles.listContent}
				renderItem={({ item }) => (
					<TouchableOpacity
						style={styles.fileCard}
						onPress={() => handleFilePress(item.uri, item.name)}
						activeOpacity={0.7}
					>
						<BlurView intensity={20} tint="dark" style={styles.fileCardBlur}>
							<View style={styles.fileIcon}>
								<Ionicons
									name="document-text"
									size={32}
									color={colors.primary.start}
								/>
							</View>

							<View style={styles.fileInfo}>
								<Text style={styles.fileName} numberOfLines={1}>
									{item.name}
								</Text>
								<Text style={styles.fileMeta}>
									{item.imageCount} {item.imageCount === 1 ? "image" : "images"}{" "}
									• {formatDate(item.createdAt)}
								</Text>
							</View>

							<TouchableOpacity
								style={styles.moreButton}
								onPress={() => handleFilePress(item.uri, item.name)}
							>
								<Ionicons
									name="ellipsis-horizontal"
									size={20}
									color={colors.text.secondary}
								/>
							</TouchableOpacity>
						</BlurView>
					</TouchableOpacity>
				)}
			/>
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
			marginBottom: 4,
		},
		headerSubtitle: {
			fontSize: 14,
			color: colors.text.secondary,
		},
		listContent: {
			paddingHorizontal: spacing.lg,
			paddingBottom: spacing.xl,
		},
		fileCard: {
			marginBottom: spacing.md,
			borderRadius: borderRadius.lg,
			overflow: "hidden",
		},
		fileCardBlur: {
			...glassStyles.light,
			flexDirection: "row",
			alignItems: "center",
			padding: spacing.md,
			borderRadius: borderRadius.lg,
		},
		fileIcon: {
			width: 56,
			height: 56,
			borderRadius: borderRadius.md,
			backgroundColor: "rgba(102, 126, 234, 0.1)",
			alignItems: "center",
			justifyContent: "center",
			marginRight: spacing.md,
		},
		fileInfo: {
			flex: 1,
		},
		fileName: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text.primary,
			marginBottom: 4,
		},
		fileMeta: {
			fontSize: 13,
			color: colors.text.secondary,
		},
		moreButton: {
			padding: spacing.sm,
		},
		emptyContainer: {
			flex: 1,
			alignItems: "center",
			justifyContent: "center",
			padding: spacing.xl,
		},
		emptyCard: {
			...glassStyles.light,
			padding: spacing.xl * 2,
			borderRadius: borderRadius.xl,
			alignItems: "center",
			maxWidth: 320,
			overflow: "hidden",
		},
		emptyTitle: {
			fontSize: 24,
			fontWeight: "bold",
			color: colors.text.primary,
			marginTop: spacing.lg,
			marginBottom: spacing.sm,
		},
		emptySubtitle: {
			fontSize: 15,
			color: colors.text.secondary,
			textAlign: "center",
			lineHeight: 22,
		},
	});
}
