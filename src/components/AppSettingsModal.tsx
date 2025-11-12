import AsyncStorage from "@react-native-async-storage/async-storage";
import { StorageAccessFramework } from "expo-file-system/legacy";
import { Directory } from "expo-file-system/next";
import {
	Alert,
	Modal,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { APP_CONFIG, STORAGE_KEYS } from "../config/constants";
import { useAppSettings } from "../hooks/useAppSettings";

interface AppSettingsModalProps {
	visible: boolean;
	onClose: () => void;
}

export default function AppSettingsModal({
	visible,
	onClose,
}: AppSettingsModalProps) {
	const { settings, updateSaveFolder } = useAppSettings();

	const handleSelectFolder = async () => {
		if (Platform.OS !== "android") {
			Alert.alert(
				"Not Available",
				"Folder selection is only available on Android.",
			);
			return;
		}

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
		}
	};

	const handleResetOnboarding = async () => {
		Alert.alert(
			"Reset Onboarding",
			"This will clear the onboarding flag. Close and reopen the app to see onboarding again.",
			[
				{ text: "Cancel", style: "cancel" },
				{
					text: "Reset",
					style: "destructive",
					onPress: async () => {
						try {
							await AsyncStorage.removeItem(STORAGE_KEYS.ONBOARDING_COMPLETE);
							Alert.alert(
								"Success",
								"Onboarding reset. Please close and reopen the app.",
							);
						} catch (error) {
							console.error("Failed to reset onboarding:", error);
							Alert.alert("Error", "Failed to reset onboarding.");
						}
					},
				},
			],
		);
	};

	return (
		<Modal
			visible={visible}
			animationType="slide"
			presentationStyle="pageSheet"
			onRequestClose={onClose}
		>
			<SafeAreaView style={styles.container}>
				<View style={styles.header}>
					<View style={{ width: 60 }} />
					<Text style={styles.title}>App Settings</Text>
					<TouchableOpacity onPress={onClose}>
						<Text style={styles.doneText}>Done</Text>
					</TouchableOpacity>
				</View>

				<ScrollView style={styles.content}>
					{/* App Info Section */}
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>App Information</Text>
						<View style={styles.infoRow}>
							<Text style={styles.infoLabel}>Name</Text>
							<Text style={styles.infoValue}>{APP_CONFIG.DISPLAY_NAME}</Text>
						</View>
						<View style={styles.infoRow}>
							<Text style={styles.infoLabel}>Version</Text>
							<Text style={styles.infoValue}>{APP_CONFIG.VERSION}</Text>
						</View>
					</View>

					{/* Save Location Section */}
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>Save Location</Text>
						<Text style={styles.sectionDescription}>
							PDFs are saved to the following folder:
						</Text>
						<View style={styles.pathContainer}>
							<Text style={styles.pathText} numberOfLines={2}>
								📁 {settings.saveFolderDisplayName}
							</Text>
						</View>

						{Platform.OS === "android" && (
							<>
								<TouchableOpacity
									style={styles.selectFolderButton}
									onPress={handleSelectFolder}
								>
									<Text style={styles.selectFolderButtonText}>
										📁 Change Save Folder
									</Text>
								</TouchableOpacity>

								<Text style={styles.helperText}>
									Select a different folder to save your PDFs
								</Text>
							</>
						)}
					</View>

					{/* Info Section */}
					<View style={styles.infoSection}>
						<Text style={styles.infoTitle}>💡 About Save Location</Text>
						<Text style={styles.infoText}>
							• PDFs are saved to your selected folder
						</Text>
						<Text style={styles.infoText}>
							• Files are accessible through any file manager app
						</Text>
						<Text style={styles.infoText}>
							• You can change the save location anytime using the button above
						</Text>
					</View>

					{/* Debug Section */}
					{__DEV__ && (
						<View style={styles.debugSection}>
							<Text style={styles.debugTitle}>🐛 Debug Tools</Text>
							<TouchableOpacity
								style={styles.debugButton}
								onPress={handleResetOnboarding}
							>
								<Text style={styles.debugButtonText}>Reset Onboarding</Text>
							</TouchableOpacity>
							<Text style={styles.debugHelperText}>
								Clear onboarding flag to test the onboarding flow again
							</Text>
						</View>
					)}
				</ScrollView>
			</SafeAreaView>
		</Modal>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#f5f5f5",
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		padding: 16,
		backgroundColor: "#fff",
		borderBottomWidth: 1,
		borderBottomColor: "#e0e0e0",
	},
	title: {
		fontSize: 18,
		fontWeight: "600",
		color: "#333",
	},
	doneText: {
		color: "#007AFF",
		fontSize: 16,
		fontWeight: "600",
	},
	content: {
		flex: 1,
	},
	section: {
		backgroundColor: "#fff",
		marginTop: 20,
		padding: 16,
	},
	sectionTitle: {
		fontSize: 16,
		fontWeight: "600",
		color: "#333",
		marginBottom: 12,
	},
	sectionDescription: {
		fontSize: 14,
		color: "#666",
		marginBottom: 12,
	},
	infoRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: 8,
		borderBottomWidth: 1,
		borderBottomColor: "#f0f0f0",
	},
	infoLabel: {
		fontSize: 15,
		color: "#333",
	},
	infoValue: {
		fontSize: 15,
		color: "#666",
	},
	pathContainer: {
		backgroundColor: "#f8f8f8",
		padding: 12,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: "#e0e0e0",
		marginBottom: 12,
	},
	pathText: {
		fontSize: 13,
		color: "#333",
		fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
	},
	noteText: {
		fontSize: 12,
		color: "#666",
		marginTop: 8,
		fontStyle: "italic",
	},
	androidNotice: {
		marginTop: 12,
		marginBottom: 12,
	},
	downloadsButton: {
		backgroundColor: "#34C759",
		borderRadius: 8,
		padding: 14,
		alignItems: "center",
		marginTop: 12,
	},
	downloadsButtonText: {
		color: "#fff",
		fontSize: 15,
		fontWeight: "600",
	},
	helperText: {
		fontSize: 11,
		color: "#999",
		marginTop: 8,
		textAlign: "center",
	},
	successText: {
		fontSize: 13,
		color: "#34C759",
		marginTop: 8,
		fontWeight: "500",
	},
	selectFolderButton: {
		backgroundColor: "#007AFF",
		borderRadius: 8,
		padding: 14,
		alignItems: "center",
		marginTop: 12,
	},
	selectFolderButtonText: {
		color: "#fff",
		fontSize: 15,
		fontWeight: "600",
	},
	resetButton: {
		backgroundColor: "#FF3B30",
		borderRadius: 8,
		padding: 12,
		alignItems: "center",
		marginTop: 12,
	},
	resetButtonText: {
		color: "#fff",
		fontSize: 15,
		fontWeight: "600",
	},
	infoSection: {
		backgroundColor: "#fff",
		marginTop: 20,
		marginBottom: 20,
		padding: 16,
	},
	infoTitle: {
		fontSize: 15,
		fontWeight: "600",
		color: "#333",
		marginBottom: 12,
	},
	infoText: {
		fontSize: 14,
		color: "#666",
		marginBottom: 8,
		lineHeight: 20,
	},
	debugSection: {
		backgroundColor: "#FFF3CD",
		marginTop: 20,
		marginBottom: 20,
		padding: 16,
		borderWidth: 1,
		borderColor: "#FFC107",
	},
	debugTitle: {
		fontSize: 15,
		fontWeight: "600",
		color: "#856404",
		marginBottom: 12,
	},
	debugButton: {
		backgroundColor: "#FFC107",
		borderRadius: 8,
		padding: 12,
		alignItems: "center",
		marginTop: 8,
	},
	debugButtonText: {
		color: "#856404",
		fontSize: 15,
		fontWeight: "600",
	},
	debugHelperText: {
		fontSize: 11,
		color: "#856404",
		marginTop: 8,
		textAlign: "center",
	},
});
