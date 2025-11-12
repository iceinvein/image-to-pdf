import Slider from "@react-native-community/slider";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import * as Sharing from "expo-sharing";
import { useState } from "react";
import {
	ActivityIndicator,
	Alert,
	Modal,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppSettings } from "../hooks/useAppSettings";
import {
	generatePDF,
	type ImageData,
	type PDFSettings,
} from "../utils/pdfGenerator";

const PAGE_SIZES = {
	A4: { width: 210, height: 297, label: "A4 (210 × 297 mm)" },
	Letter: { width: 216, height: 279, label: "Letter (8.5 × 11 in)" },
	Legal: { width: 216, height: 356, label: "Legal (8.5 × 14 in)" },
	Custom: { width: 210, height: 297, label: "Custom Size" },
} as const;

/**
 * Extract a friendly display name from a URI
 * Example: content://...documents/tree/primary%3ADownload%2FHaha/ → "Download/Haha"
 */
function getFriendlyPath(uri: string): string {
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
			// Return last 2-3 segments for better context
			return segments.slice(-3).join("/") || "Documents";
		}

		return "Custom Folder";
	} catch (error) {
		console.error("Failed to parse path:", error);
		return "Custom Folder";
	}
}

interface GeneratePDFModalProps {
	visible: boolean;
	images: ImageData[];
	onClose: () => void;
}

export default function GeneratePDFModal({
	visible,
	images,
	onClose,
}: GeneratePDFModalProps) {
	const { settings: appSettings } = useAppSettings();

	const [filename, setFilename] = useState("my-document");
	const [settings, setSettings] = useState<PDFSettings>({
		pageSize: "A4",
		customWidth: 210,
		customHeight: 297,
		compression: 0.8,
	});
	const [isGenerating, setIsGenerating] = useState(false);
	const [generatedPdfUri, setGeneratedPdfUri] = useState<string | null>(null);

	const handlePageSizeChange = (size: PDFSettings["pageSize"]) => {
		if (size !== "Custom") {
			setSettings({
				...settings,
				pageSize: size,
				customWidth: PAGE_SIZES[size].width,
				customHeight: PAGE_SIZES[size].height,
			});
		} else {
			setSettings({
				...settings,
				pageSize: size,
			});
		}
	};

	const handleGenerate = async () => {
		if (!filename.trim()) {
			Alert.alert("Filename Required", "Please enter a filename for your PDF.");
			return;
		}

		setIsGenerating(true);
		try {
			const pdfUri = await generatePDF(
				images,
				settings,
				filename.trim(),
				appSettings.saveFolder || undefined,
			);
			setGeneratedPdfUri(pdfUri);
		} catch (error) {
			console.error("PDF generation error:", error);
			Alert.alert("Error", "Failed to generate PDF. Please try again.");
			setIsGenerating(false);
		}
	};

	const handleSave = () => {
		if (generatedPdfUri && appSettings.saveFolder) {
			const folderName = getFriendlyPath(appSettings.saveFolder.uri);
			const locationMessage = `Your PDF has been saved successfully!\n\nLocation: ${folderName}`;

			Alert.alert("PDF Saved", locationMessage, [
				{ text: "OK", onPress: handleClose },
			]);
		}
	};

	const handleOpen = async () => {
		if (!generatedPdfUri) return;

		try {
			if (Platform.OS === "ios") {
				// On iOS, use Sharing to open the PDF
				await Sharing.shareAsync(generatedPdfUri, {
					mimeType: "application/pdf",
					UTI: "com.adobe.pdf",
				});
			} else {
				// On Android, use IntentLauncher to open the PDF
				let contentUri = generatedPdfUri;

				// Only convert to content URI if it's a file:// URI
				if (!generatedPdfUri.startsWith("content://")) {
					contentUri = await FileSystem.getContentUriAsync(generatedPdfUri);
				}

				// Use IntentLauncher to open the PDF with ACTION_VIEW
				await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
					data: contentUri,
					flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
					type: "application/pdf",
				});
			}
		} catch (error) {
			console.error("Open error:", error);
			Alert.alert(
				"Error",
				"Failed to open PDF. The file has been saved to your device.",
			);
		}
	};

	const handleShare = async () => {
		if (!generatedPdfUri) return;

		try {
			if (Platform.OS === "ios") {
				// On iOS, use Sharing API
				if (await Sharing.isAvailableAsync()) {
					await Sharing.shareAsync(generatedPdfUri, {
						mimeType: "application/pdf",
						dialogTitle: "Share PDF",
						UTI: "com.adobe.pdf",
					});
				} else {
					Alert.alert(
						"Sharing Not Available",
						"Sharing is not available on this device.",
					);
				}
			} else {
				// On Android, if it's a content:// URI, copy to cache first
				// expo-sharing works best with file:// URIs
				let shareUri = generatedPdfUri;

				if (generatedPdfUri.startsWith("content://")) {
					// Copy the file to cache directory for sharing
					const filename = `share-${Date.now()}.pdf`;
					const cacheUri = `${FileSystem.cacheDirectory}${filename}`;

					// Read the file from content URI and write to cache
					const base64 = await FileSystem.readAsStringAsync(generatedPdfUri, {
						encoding: FileSystem.EncodingType.Base64,
					});

					await FileSystem.writeAsStringAsync(cacheUri, base64, {
						encoding: FileSystem.EncodingType.Base64,
					});

					shareUri = cacheUri;
				}

				// Now use expo-sharing with the file:// URI
				if (await Sharing.isAvailableAsync()) {
					await Sharing.shareAsync(shareUri, {
						mimeType: "application/pdf",
						dialogTitle: "Share PDF",
						UTI: "com.adobe.pdf",
					});
				} else {
					Alert.alert(
						"Sharing Not Available",
						"Sharing is not available on this device.",
					);
				}
			}
		} catch (error) {
			console.error("Share error:", error);
			Alert.alert("Error", "Failed to share PDF. Please try again.");
		}
	};

	const handleClose = () => {
		setGeneratedPdfUri(null);
		setIsGenerating(false);
		setFilename("my-document");
		onClose();
	};

	const compressionPercentage = Math.round(settings.compression * 100);
	const estimatedQuality =
		settings.compression >= 0.9
			? "Highest"
			: settings.compression >= 0.7
				? "High"
				: settings.compression >= 0.5
					? "Medium"
					: settings.compression >= 0.3
						? "Low"
						: "Lowest";

	return (
		<Modal
			visible={visible}
			animationType="slide"
			presentationStyle="pageSheet"
			onRequestClose={handleClose}
		>
			<SafeAreaView style={styles.container}>
				<View style={styles.header}>
					<TouchableOpacity onPress={handleClose}>
						<Text style={styles.cancelText}>Cancel</Text>
					</TouchableOpacity>
					<Text style={styles.title}>Generate PDF</Text>
					<View style={{ width: 60 }} />
				</View>

				{!generatedPdfUri ? (
					<ScrollView style={styles.content}>
						{/* Filename Section */}
						<View style={styles.section}>
							<Text style={styles.sectionTitle}>Filename</Text>
							<TextInput
								style={styles.filenameInput}
								value={filename}
								onChangeText={setFilename}
								placeholder="Enter filename"
								autoCapitalize="none"
								autoCorrect={false}
							/>
							<Text style={styles.filenameHint}>
								{filename.trim() ? `${filename.trim()}.pdf` : "filename.pdf"}
							</Text>
						</View>

						{/* Page Size Section */}
						<View style={styles.section}>
							<Text style={styles.sectionTitle}>Page Size</Text>
							<View style={styles.optionsContainer}>
								{(
									Object.keys(PAGE_SIZES) as Array<keyof typeof PAGE_SIZES>
								).map((size) => (
									<TouchableOpacity
										key={size}
										style={[
											styles.option,
											settings.pageSize === size && styles.optionSelected,
										]}
										onPress={() => handlePageSizeChange(size)}
									>
										<View style={styles.optionContent}>
											<Text
												style={[
													styles.optionLabel,
													settings.pageSize === size &&
														styles.optionLabelSelected,
												]}
											>
												{PAGE_SIZES[size].label}
											</Text>
											{size !== "Custom" && (
												<Text
													style={[
														styles.optionSubtext,
														settings.pageSize === size &&
															styles.optionSubtextSelected,
													]}
												>
													{PAGE_SIZES[size].width} × {PAGE_SIZES[size].height}{" "}
													mm
												</Text>
											)}
										</View>
										{settings.pageSize === size && (
											<Text style={styles.checkmark}>✓</Text>
										)}
									</TouchableOpacity>
								))}
							</View>

							{/* Custom Size Inputs */}
							{settings.pageSize === "Custom" && (
								<View style={styles.customSizeContainer}>
									<View style={styles.inputGroup}>
										<Text style={styles.inputLabel}>Width (mm)</Text>
										<TextInput
											style={styles.input}
											value={String(settings.customWidth)}
											onChangeText={(text) =>
												setSettings({
													...settings,
													customWidth: parseFloat(text) || 210,
												})
											}
											keyboardType="numeric"
											placeholder="210"
										/>
									</View>
									<View style={styles.inputGroup}>
										<Text style={styles.inputLabel}>Height (mm)</Text>
										<TextInput
											style={styles.input}
											value={String(settings.customHeight)}
											onChangeText={(text) =>
												setSettings({
													...settings,
													customHeight: parseFloat(text) || 297,
												})
											}
											keyboardType="numeric"
											placeholder="297"
										/>
									</View>
								</View>
							)}
						</View>

						{/* Compression Section */}
						<View style={styles.section}>
							<Text style={styles.sectionTitle}>Image Quality</Text>
							<View style={styles.compressionInfo}>
								<Text style={styles.compressionLabel}>
									Quality: {estimatedQuality} ({compressionPercentage}%)
								</Text>
								<Text style={styles.compressionSubtext}>
									{settings.compression >= 0.7
										? "Larger file size, better quality"
										: "Smaller file size, lower quality"}
								</Text>
							</View>
							<Slider
								style={styles.slider}
								minimumValue={0.1}
								maximumValue={1.0}
								step={0.1}
								value={settings.compression}
								onValueChange={(value) =>
									setSettings({ ...settings, compression: value })
								}
								minimumTrackTintColor="#007AFF"
								maximumTrackTintColor="#ddd"
							/>
							<View style={styles.sliderLabels}>
								<Text style={styles.sliderLabel}>Smallest</Text>
								<Text style={styles.sliderLabel}>Largest</Text>
							</View>
						</View>

						{/* Summary Section */}
						<View style={styles.summarySection}>
							<Text style={styles.summaryTitle}>📄 Summary</Text>
							<Text style={styles.summaryText}>
								• {images.length} {images.length === 1 ? "image" : "images"}
							</Text>
							<Text style={styles.summaryText}>
								• Page size: {PAGE_SIZES[settings.pageSize].label}
							</Text>
							<Text style={styles.summaryText}>
								• Quality: {estimatedQuality}
							</Text>
						</View>
					</ScrollView>
				) : (
					<View style={styles.successContainer}>
						<Text style={styles.successIcon}>✅</Text>
						<Text style={styles.successTitle}>PDF Generated!</Text>
						<Text style={styles.successSubtitle}>{filename}.pdf</Text>
						{appSettings.saveFolder && (
							<View style={styles.locationContainer}>
								<Text style={styles.locationLabel}>Saved to:</Text>
								<Text style={styles.locationPath}>
									{getFriendlyPath(appSettings.saveFolder.uri)}
								</Text>
							</View>
						)}
					</View>
				)}

				<View style={styles.footer}>
					{!generatedPdfUri ? (
						<TouchableOpacity
							style={[
								styles.generateButton,
								isGenerating && styles.generateButtonDisabled,
							]}
							onPress={handleGenerate}
							disabled={isGenerating}
						>
							{isGenerating ? (
								<ActivityIndicator color="#fff" />
							) : (
								<Text style={styles.generateButtonText}>Generate PDF</Text>
							)}
						</TouchableOpacity>
					) : (
						<View style={styles.actionButtons}>
							<TouchableOpacity style={styles.openButton} onPress={handleOpen}>
								<Text style={styles.openButtonText}>Open PDF</Text>
							</TouchableOpacity>
							<TouchableOpacity
								style={styles.shareButton}
								onPress={handleShare}
							>
								<Text style={styles.shareButtonText}>Share</Text>
							</TouchableOpacity>
							<TouchableOpacity style={styles.doneButton} onPress={handleSave}>
								<Text style={styles.doneButtonText}>Done</Text>
							</TouchableOpacity>
						</View>
					)}
				</View>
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
	cancelText: {
		color: "#007AFF",
		fontSize: 16,
	},
	title: {
		fontSize: 18,
		fontWeight: "600",
		color: "#333",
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
	filenameInput: {
		backgroundColor: "#f5f5f5",
		padding: 12,
		borderRadius: 8,
		fontSize: 16,
		borderWidth: 1,
		borderColor: "#ddd",
	},
	filenameHint: {
		fontSize: 12,
		color: "#666",
		marginTop: 6,
	},
	optionsContainer: {
		gap: 8,
	},
	option: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		padding: 16,
		backgroundColor: "#f5f5f5",
		borderRadius: 8,
		borderWidth: 2,
		borderColor: "transparent",
	},
	optionSelected: {
		backgroundColor: "#e3f2fd",
		borderColor: "#007AFF",
	},
	optionContent: {
		flex: 1,
	},
	optionLabel: {
		fontSize: 16,
		fontWeight: "500",
		color: "#333",
	},
	optionLabelSelected: {
		color: "#007AFF",
		fontWeight: "600",
	},
	optionSubtext: {
		fontSize: 12,
		color: "#666",
		marginTop: 2,
	},
	optionSubtextSelected: {
		color: "#0066cc",
	},
	checkmark: {
		fontSize: 20,
		color: "#007AFF",
		fontWeight: "bold",
	},
	customSizeContainer: {
		flexDirection: "row",
		gap: 12,
		marginTop: 12,
	},
	inputGroup: {
		flex: 1,
	},
	inputLabel: {
		fontSize: 14,
		color: "#666",
		marginBottom: 6,
	},
	input: {
		backgroundColor: "#f5f5f5",
		padding: 12,
		borderRadius: 8,
		fontSize: 16,
		borderWidth: 1,
		borderColor: "#ddd",
	},
	compressionInfo: {
		marginBottom: 12,
	},
	compressionLabel: {
		fontSize: 16,
		fontWeight: "500",
		color: "#333",
	},
	compressionSubtext: {
		fontSize: 12,
		color: "#666",
		marginTop: 4,
	},
	slider: {
		width: "100%",
		height: 40,
	},
	sliderLabels: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginTop: 4,
	},
	sliderLabel: {
		fontSize: 12,
		color: "#666",
	},
	summarySection: {
		backgroundColor: "#fff",
		marginTop: 20,
		marginBottom: 20,
		padding: 16,
	},
	summaryTitle: {
		fontSize: 16,
		fontWeight: "600",
		color: "#333",
		marginBottom: 12,
	},
	summaryText: {
		fontSize: 14,
		color: "#666",
		marginBottom: 6,
		lineHeight: 20,
	},
	successContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: 40,
	},
	successIcon: {
		fontSize: 80,
		marginBottom: 20,
	},
	successTitle: {
		fontSize: 24,
		fontWeight: "bold",
		color: "#333",
		marginBottom: 8,
	},
	successSubtitle: {
		fontSize: 18,
		color: "#666",
		marginBottom: 24,
	},
	locationContainer: {
		backgroundColor: "#f5f5f5",
		borderRadius: 12,
		padding: 16,
		alignItems: "center",
		marginTop: 8,
	},
	locationLabel: {
		fontSize: 14,
		color: "#666",
		marginBottom: 4,
	},
	locationPath: {
		fontSize: 16,
		color: "#007AFF",
		fontWeight: "600",
		textAlign: "center",
	},
	footer: {
		backgroundColor: "#fff",
		padding: 16,
		borderTopWidth: 1,
		borderTopColor: "#e0e0e0",
	},
	generateButton: {
		backgroundColor: "#007AFF",
		borderRadius: 12,
		padding: 16,
		alignItems: "center",
	},
	generateButtonDisabled: {
		opacity: 0.6,
	},
	generateButtonText: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "600",
	},
	actionButtons: {
		flexDirection: "row",
		gap: 8,
	},
	openButton: {
		flex: 1,
		backgroundColor: "#007AFF",
		borderRadius: 12,
		padding: 16,
		alignItems: "center",
	},
	openButtonText: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "600",
	},
	shareButton: {
		flex: 1,
		backgroundColor: "#5856D6",
		borderRadius: 12,
		padding: 16,
		alignItems: "center",
	},
	shareButtonText: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "600",
	},
	doneButton: {
		flex: 1,
		backgroundColor: "#34C759",
		borderRadius: 12,
		padding: 16,
		alignItems: "center",
	},
	doneButtonText: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "600",
	},
});
