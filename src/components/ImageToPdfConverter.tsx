import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useEffect, useState } from "react";
import {
	Alert,
	Platform,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { STORAGE_KEYS } from "../config/constants";
import { useTheme } from "../contexts/ThemeContext";
import { useAppSettings } from "../hooks/useAppSettings";
import { useUndoRedo } from "../hooks/useUndoRedo";
import type { ImageData, PDFSettings } from "../utils/pdfGenerator";
import type { ProjectData } from "../utils/projectManager";
import AppSettingsModal from "./AppSettingsModal";
import GeneratePDFModal from "./GeneratePDFModal";
import ImageViewer from "./ImageViewer";
import OnboardingScreen from "./OnboardingScreen";
import ProjectsModal from "./ProjectsModal";

export default function ImageToPdfConverter() {
	const { colors, spacing, borderRadius } = useTheme();
	const styles = createStyles(colors, spacing, borderRadius);

	const [showOnboarding, setShowOnboarding] = useState(false);
	const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);
	const {
		state: images,
		setState: setImages,
		undo,
		redo,
		canUndo,
		canRedo,
	} = useUndoRedo<ImageData[]>([]);

	const { settings: appSettings, ensureFolderExists } = useAppSettings();

	const [settings, setSettings] = useState<PDFSettings>({
		pageSize: "A4",
		customWidth: 210,
		customHeight: 297,
		compression: 0.8,
	});

	const [showProjects, setShowProjects] = useState(false);
	const [showGeneratePDF, setShowGeneratePDF] = useState(false);
	const [showSettings, setShowSettings] = useState(false);

	const checkOnboardingStatus = useCallback(async () => {
		try {
			// Only check onboarding on Android
			if (Platform.OS === "android") {
				const onboardingComplete = await AsyncStorage.getItem(
					STORAGE_KEYS.ONBOARDING_COMPLETE,
				);
				if (!onboardingComplete) {
					setShowOnboarding(true);
				}
			}
		} catch (error) {
			console.error("Failed to check onboarding status:", error);
		} finally {
			setIsCheckingOnboarding(false);
		}
	}, []);

	// Check if onboarding is needed on mount
	useEffect(() => {
		checkOnboardingStatus();
	}, [checkOnboardingStatus]);

	const handleOnboardingComplete = () => {
		setShowOnboarding(false);
	};

	// Ensure save folder exists on mount
	useEffect(() => {
		if (appSettings.saveFolder) {
			ensureFolderExists(appSettings.saveFolder).catch(console.error);
		}
	}, [appSettings.saveFolder, ensureFolderExists]);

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
			const newImages = result.assets.map((asset, index) => ({
				id: Date.now() + index,
				uri: asset.uri,
				width: asset.width,
				height: asset.height,
				rotation: 0,
				cropData: null,
				annotations: [], // Array of text annotations
			}));
			setImages([...images, ...newImages]);
		}
	};

	const updateImage = (id: number, updates: Partial<ImageData>) => {
		setImages(
			images.map((img) => (img.id === id ? { ...img, ...updates } : img)),
		);
	};

	const deleteImage = (id: number) => {
		setImages(images.filter((img) => img.id !== id));
	};

	const handleLoadProject = (project: ProjectData) => {
		setImages(project.images);
		setSettings(project.settings);
	};

	const handleGeneratePDF = () => {
		if (images.length === 0) {
			Alert.alert(
				"No images",
				"Please add at least one image to generate a PDF.",
			);
			return;
		}
		setShowGeneratePDF(true);
	};

	// Show onboarding screen if not completed (Android only)
	if (Platform.OS === "android" && showOnboarding && !isCheckingOnboarding) {
		return <OnboardingScreen onComplete={handleOnboardingComplete} />;
	}

	// Show loading state while checking onboarding
	if (isCheckingOnboarding) {
		return (
			<View style={styles.container}>
				<View style={styles.loadingContainer}>
					<Text>Loading...</Text>
				</View>
			</View>
		);
	}

	// Main app UI (only shown after onboarding is complete or on iOS)
	return (
		<LinearGradient
			colors={[
				colors.background.primary,
				colors.background.secondary,
				colors.background.tertiary,
			]}
			style={styles.container}
		>
			{/* Minimal Top Toolbar */}
			<BlurView intensity={30} tint="dark" style={styles.toolbar}>
				<View style={styles.toolbarContent}>
					<TouchableOpacity
						style={styles.toolbarButton}
						onPress={() => setShowProjects(true)}
					>
						<Ionicons
							name="folder-outline"
							size={24}
							color={colors.text.primary}
						/>
					</TouchableOpacity>

					<View style={styles.toolbarCenter}>
						<Text style={styles.imageCount}>{images.length}</Text>
					</View>

					<View style={styles.toolbarRight}>
						<TouchableOpacity
							style={[
								styles.toolbarButton,
								!canUndo && styles.toolbarButtonDisabled,
							]}
							onPress={undo}
							disabled={!canUndo}
						>
							<Ionicons
								name="arrow-undo-outline"
								size={24}
								color={canUndo ? colors.text.primary : colors.text.disabled}
							/>
						</TouchableOpacity>
						<TouchableOpacity
							style={[
								styles.toolbarButton,
								!canRedo && styles.toolbarButtonDisabled,
							]}
							onPress={redo}
							disabled={!canRedo}
						>
							<Ionicons
								name="arrow-redo-outline"
								size={24}
								color={canRedo ? colors.text.primary : colors.text.disabled}
							/>
						</TouchableOpacity>
						<TouchableOpacity
							style={styles.toolbarButton}
							onPress={() => setShowSettings(true)}
						>
							<Ionicons
								name="settings-outline"
								size={24}
								color={colors.text.primary}
							/>
						</TouchableOpacity>
					</View>
				</View>
			</BlurView>

			<ImageViewer
				images={images}
				onUpdateImage={updateImage}
				onDeleteImage={deleteImage}
			/>

			{/* FAB - Add Images */}
			<TouchableOpacity
				style={[styles.fab, styles.fabAdd]}
				onPress={pickImages}
				activeOpacity={0.8}
			>
				<Ionicons name="add" size={28} color="#fff" />
			</TouchableOpacity>

			{/* FAB - Generate PDF (only when images exist) */}
			{images.length > 0 && (
				<TouchableOpacity
					style={[styles.fab, styles.fabGenerate]}
					onPress={handleGeneratePDF}
					activeOpacity={0.8}
				>
					<Ionicons name="document-text" size={24} color="#fff" />
				</TouchableOpacity>
			)}

			<ProjectsModal
				visible={showProjects}
				onClose={() => setShowProjects(false)}
				currentImages={images}
				currentSettings={settings}
				onLoadProject={handleLoadProject}
			/>

			<GeneratePDFModal
				visible={showGeneratePDF}
				images={images}
				onClose={() => setShowGeneratePDF(false)}
			/>

			<AppSettingsModal
				visible={showSettings}
				onClose={() => setShowSettings(false)}
			/>
		</LinearGradient>
	);
}

const createStyles = (
	colors: ReturnType<typeof useTheme>["colors"],
	spacing: ReturnType<typeof useTheme>["spacing"],
	borderRadius: ReturnType<typeof useTheme>["borderRadius"],
) =>
	StyleSheet.create({
		container: {
			flex: 1,
		},
		// Minimal Toolbar
		toolbar: {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			zIndex: 10,
			paddingTop: Platform.OS === "ios" ? 50 : 10,
		},
		toolbarContent: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingHorizontal: spacing.md,
			paddingVertical: spacing.sm,
		},
		toolbarButton: {
			width: 44,
			height: 44,
			borderRadius: borderRadius.full,
			justifyContent: "center",
			alignItems: "center",
		},
		toolbarButtonDisabled: {
			opacity: 0.3,
		},
		toolbarCenter: {
			flex: 1,
			alignItems: "center",
		},
		toolbarRight: {
			flexDirection: "row",
			gap: spacing.xs,
		},
		imageCount: {
			fontSize: 18,
			fontWeight: "700",
			color: colors.text.primary,
			backgroundColor: colors.glass.medium,
			paddingHorizontal: spacing.md,
			paddingVertical: spacing.xs,
			borderRadius: borderRadius.full,
			overflow: "hidden",
		},
		// FABs
		fab: {
			position: "absolute",
			width: 56,
			height: 56,
			borderRadius: 28,
			justifyContent: "center",
			alignItems: "center",
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 4 },
			shadowOpacity: 0.3,
			shadowRadius: 8,
			elevation: 8,
		},
		fabAdd: {
			bottom: Platform.OS === "ios" ? 100 : 80,
			right: spacing.lg,
			backgroundColor: colors.primary.start,
		},
		fabGenerate: {
			bottom: Platform.OS === "ios" ? 30 : 20,
			right: spacing.lg,
			backgroundColor: colors.accent.start,
		},
		loadingContainer: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
		},
	});
