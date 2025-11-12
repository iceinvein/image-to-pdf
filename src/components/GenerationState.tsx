import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useCallback, useEffect, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import type {
	BORDER_RADIUS,
	getGlassStyles,
	SPACING,
	ThemeColors,
} from "../config/theme";
import { useAppState } from "../contexts/AppStateContext";
import { useTheme } from "../contexts/ThemeContext";
import { useAppSettings } from "../hooks/useAppSettings";
import { generatePDF } from "../utils/pdfGenerator";

export default function GenerationState() {
	const {
		state,
		setGenerationProgress,
		setGeneratedPdfUri,
		setNewTabState,
		addRecentFile,
	} = useAppState();
	const { colors, spacing, borderRadius, glassStyles } = useTheme();
	const { settings: appSettings } = useAppSettings();
	const [filename] = useState(`PDF-${Date.now()}`);

	const generatePDFFile = useCallback(async () => {
		try {
			// Simulate progress updates
			let currentProgress = 0;
			const progressInterval = setInterval(() => {
				currentProgress += 10;
				if (currentProgress >= 90) {
					clearInterval(progressInterval);
					setGenerationProgress(90);
				} else {
					setGenerationProgress(currentProgress);
				}
			}, 200);

			const pdfUri = await generatePDF(
				state.images,
				state.pdfSettings,
				filename,
				appSettings.saveFolder || undefined,
			);

			clearInterval(progressInterval);
			setGenerationProgress(100);

			// Add to recent files
			addRecentFile({
				id: Date.now().toString(),
				name: `${filename}.pdf`,
				uri: pdfUri,
				createdAt: Date.now(),
				imageCount: state.images.length,
			});

			// Wait a bit to show 100% before transitioning
			setTimeout(() => {
				setGeneratedPdfUri(pdfUri);
			}, 500);
		} catch (error) {
			console.error("PDF generation error:", error);
			Alert.alert(
				"Generation Failed",
				"Failed to generate PDF. Please try again.",
				[
					{
						text: "OK",
						onPress: () => setNewTabState("editing"),
					},
				],
			);
		}
	}, [
		state.images,
		state.pdfSettings,
		filename,
		appSettings.saveFolder,
		setGenerationProgress,
		addRecentFile,
		setGeneratedPdfUri,
		setNewTabState,
	]);

	useEffect(() => {
		generatePDFFile();
	}, [generatePDFFile]);

	const styles = createStyles(colors, spacing, borderRadius, glassStyles);

	return (
		<View style={styles.container}>
			<BlurView intensity={20} tint="dark" style={styles.card}>
				{/* Progress Icon */}
				<View style={styles.iconContainer}>
					<Ionicons name="hourglass" size={80} color={colors.primary.start} />
				</View>

				{/* Progress Text */}
				<Text style={styles.title}>Generating PDF...</Text>
				<Text style={styles.subtitle}>
					Processing {state.images.length}{" "}
					{state.images.length === 1 ? "image" : "images"}
				</Text>

				{/* Progress Bar */}
				<View style={styles.progressBarContainer}>
					<View style={styles.progressBarBackground}>
						<View
							style={[
								styles.progressBarFill,
								{ width: `${state.generationProgress}%` },
							]}
						/>
					</View>
					<Text style={styles.progressText}>
						{Math.round(state.generationProgress)}%
					</Text>
				</View>

				{/* Status Message */}
				<Text style={styles.statusText}>
					{state.generationProgress < 30 && "Preparing images..."}
					{state.generationProgress >= 30 &&
						state.generationProgress < 60 &&
						"Creating PDF document..."}
					{state.generationProgress >= 60 &&
						state.generationProgress < 90 &&
						"Optimizing file..."}
					{state.generationProgress >= 90 && "Almost done..."}
				</Text>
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
		},
		iconContainer: {
			marginBottom: spacing.xl,
		},
		title: {
			fontSize: 24,
			fontWeight: "bold",
			color: colors.text.primary,
			marginBottom: spacing.sm,
		},
		subtitle: {
			fontSize: 15,
			color: colors.text.secondary,
			marginBottom: spacing.xl,
		},
		progressBarContainer: {
			width: "100%",
			marginBottom: spacing.lg,
		},
		progressBarBackground: {
			width: "100%",
			height: 8,
			backgroundColor: "rgba(255, 255, 255, 0.1)",
			borderRadius: borderRadius.sm,
			overflow: "hidden",
			marginBottom: spacing.sm,
		},
		progressBarFill: {
			height: "100%",
			backgroundColor: colors.primary.start,
			borderRadius: borderRadius.sm,
		},
		progressText: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.primary.start,
			textAlign: "center",
		},
		statusText: {
			fontSize: 13,
			color: colors.text.tertiary,
			textAlign: "center",
		},
	});
}
