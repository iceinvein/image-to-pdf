import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { getGlassStyles, SPACING, ThemeColors } from "../config/theme";
import { useAppState } from "../contexts/AppStateContext";
import { useTheme } from "../contexts/ThemeContext";

export default function Header() {
	const { state, resetPdfState, setNewTabState } = useAppState();
	const { colors, spacing, glassStyles } = useTheme();

	const handleCancel = () => {
		if (state.isGenerating) {
			Alert.alert(
				"Generation in Progress",
				"PDF generation is in progress. Please wait for it to complete.",
				[{ text: "OK" }],
			);
			return;
		}

		if (state.images.length > 0 && state.newTabState !== "complete") {
			Alert.alert(
				"Discard Changes?",
				"Are you sure you want to discard your current work?",
				[
					{ text: "Cancel", style: "cancel" },
					{ text: "Discard", style: "destructive", onPress: resetPdfState },
				],
			);
		} else {
			resetPdfState();
		}
	};

	const handleGenerate = () => {
		if (state.images.length === 0) {
			Alert.alert(
				"No Images",
				"Please add at least one image to generate a PDF.",
			);
			return;
		}
		setNewTabState("generating");
	};

	const canGenerate = state.images.length > 0 && !state.isGenerating;
	const isGenerating = state.isGenerating;

	const styles = createStyles(colors, spacing, glassStyles);

	return (
		<BlurView intensity={30} tint="dark" style={styles.container}>
			<View style={styles.content}>
				{/* Cancel Button */}
				<TouchableOpacity
					style={styles.button}
					onPress={handleCancel}
					disabled={isGenerating}
				>
					<Ionicons name="close" size={24} color={colors.text.primary} />
					<Text
						style={[
							styles.buttonText,
							isGenerating && styles.buttonTextDisabled,
						]}
					>
						Cancel
					</Text>
				</TouchableOpacity>

				{/* Title */}
				<Text style={styles.title}>
					{state.newTabState === "blank" && "New PDF"}
					{state.newTabState === "editing" &&
						`${state.images.length} ${state.images.length === 1 ? "Image" : "Images"}`}
					{state.newTabState === "generating" && "Generating..."}
					{state.newTabState === "complete" && "Complete"}
				</Text>

				{/* Generate Button */}
				<TouchableOpacity
					style={[
						styles.button,
						styles.generateButton,
						!canGenerate && styles.generateButtonDisabled,
					]}
					onPress={handleGenerate}
					disabled={!canGenerate}
				>
					<Text
						style={[
							styles.buttonText,
							styles.generateButtonText,
							!canGenerate && styles.generateButtonTextDisabled,
						]}
					>
						Generate
					</Text>
					<Ionicons
						name="document-text"
						size={20}
						color={canGenerate ? colors.primary.start : colors.text.tertiary}
					/>
				</TouchableOpacity>
			</View>
		</BlurView>
	);
}

function createStyles(
	colors: ThemeColors,
	spacing: typeof SPACING,
	glassStyles: ReturnType<typeof getGlassStyles>,
) {
	return StyleSheet.create({
		container: {
			...glassStyles.light,
			borderBottomWidth: 1,
			borderBottomColor: "rgba(255, 255, 255, 0.1)",
		},
		content: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingHorizontal: spacing.md,
			paddingVertical: spacing.md,
		},
		button: {
			flexDirection: "row",
			alignItems: "center",
			gap: 6,
			paddingHorizontal: spacing.sm,
			paddingVertical: spacing.xs,
		},
		buttonText: {
			fontSize: 16,
			color: colors.text.primary,
		},
		buttonTextDisabled: {
			color: colors.text.tertiary,
			opacity: 0.5,
		},
		title: {
			fontSize: 17,
			fontWeight: "600",
			color: colors.text.primary,
		},
		generateButton: {
			// Additional styling for generate button
		},
		generateButtonDisabled: {
			opacity: 0.5,
		},
		generateButtonText: {
			color: colors.primary.start,
			fontWeight: "600",
		},
		generateButtonTextDisabled: {
			color: colors.text.tertiary,
		},
	});
}
