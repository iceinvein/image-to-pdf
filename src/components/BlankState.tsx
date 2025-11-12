import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as ImagePicker from "expo-image-picker";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type {
	BORDER_RADIUS,
	getGlassStyles,
	SPACING,
	ThemeColors,
} from "../config/theme";
import { useAppState } from "../contexts/AppStateContext";
import { useTheme } from "../contexts/ThemeContext";
import type { ImageData } from "../utils/pdfGenerator";

export default function BlankState() {
	const { setImages } = useAppState();
	const { colors, spacing, borderRadius, glassStyles } = useTheme();

	const pickImages = async () => {
		// Request permission
		const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
		if (status !== "granted") {
			Alert.alert(
				"Permission needed",
				"Please grant camera roll permissions to select images.",
			);
			return;
		}

		// Launch image picker
		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ["images"],
			allowsMultipleSelection: true,
			quality: 1,
		});

		if (!result.canceled && result.assets) {
			const newImages: ImageData[] = result.assets.map((asset, index) => ({
				id: Date.now() + index,
				uri: asset.uri,
				width: asset.width,
				height: asset.height,
				rotation: 0,
				cropData: null,
				annotations: [],
			}));
			setImages(newImages);
		}
	};

	const styles = createStyles(colors, spacing, borderRadius, glassStyles);

	return (
		<View style={styles.container}>
			{/* Blank PDF Preview */}
			<View style={styles.previewContainer}>
				<BlurView intensity={20} tint="dark" style={styles.previewCard}>
					<View style={styles.pdfIcon}>
						<Ionicons
							name="document-outline"
							size={120}
							color={colors.text.tertiary}
						/>
					</View>
					<Text style={styles.previewTitle}>New PDF</Text>
					<Text style={styles.previewSubtitle}>Add images to get started</Text>
				</BlurView>
			</View>

			{/* FAB - Add Images */}
			<TouchableOpacity
				style={styles.fab}
				onPress={pickImages}
				activeOpacity={0.8}
			>
				<Ionicons name="add" size={32} color="#fff" />
				<Text style={styles.fabText}>Add Images</Text>
			</TouchableOpacity>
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
		previewContainer: {
			width: "100%",
			maxWidth: 400,
			aspectRatio: Math.SQRT1_2, // A4 ratio
			marginBottom: spacing.xl * 2,
			// Slightly elevated/lifted appearance
			transform: [{ scale: 0.95 }],
		},
		previewCard: {
			...glassStyles.light,
			flex: 1,
			borderRadius: borderRadius.xl,
			alignItems: "center",
			justifyContent: "center",
			padding: spacing.xl,
			borderWidth: 2,
			borderColor: "rgba(255, 255, 255, 0.1)",
			borderStyle: "dashed",
			overflow: "hidden",
		},
		pdfIcon: {
			marginBottom: spacing.lg,
			opacity: 0.5,
		},
		previewTitle: {
			fontSize: 24,
			fontWeight: "bold",
			color: colors.text.primary,
			marginBottom: spacing.sm,
		},
		previewSubtitle: {
			fontSize: 15,
			color: colors.text.secondary,
			textAlign: "center",
		},
		fab: {
			backgroundColor: colors.primary.start,
			borderRadius: 60,
			paddingHorizontal: spacing.xl,
			paddingVertical: spacing.lg,
			flexDirection: "row",
			alignItems: "center",
			gap: spacing.sm,
			shadowColor: colors.primary.start,
			shadowOffset: { width: 0, height: 8 },
			shadowOpacity: 0.4,
			shadowRadius: 16,
			elevation: 12,
		},
		fabText: {
			fontSize: 18,
			fontWeight: "600",
			color: "#fff",
		},
	});
}
