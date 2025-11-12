import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState } from "react";
import {
	Dimensions,
	FlatList,
	Image,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	type ViewToken,
} from "react-native";
import type { BORDER_RADIUS, SPACING, ThemeColors } from "../config/theme";
import { useAppState } from "../contexts/AppStateContext";
import { useTheme } from "../contexts/ThemeContext";
import type { ImageData } from "../utils/pdfGenerator";
import BottomToolbar from "./BottomToolbar";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function EditingState() {
	const { state, setImages, updateImage, deleteImage } = useAppState();
	const { colors, spacing, borderRadius } = useTheme();
	const [currentIndex, setCurrentIndex] = useState(0);
	const flatListRef = useRef<FlatList>(null);

	const handleViewableItemsChanged = useRef(
		({ viewableItems }: { viewableItems: ViewToken[] }) => {
			if (viewableItems.length > 0 && viewableItems[0].index !== null) {
				setCurrentIndex(viewableItems[0].index);
			}
		},
	).current;

	const viewabilityConfig = useRef({
		itemVisiblePercentThreshold: 50,
	}).current;

	const handleRotate = () => {
		const currentImage = state.images[currentIndex];
		if (currentImage) {
			const newRotation = ((currentImage.rotation || 0) + 90) % 360;
			updateImage(currentImage.id, { rotation: newRotation });
		}
	};

	const handleDelete = () => {
		const currentImage = state.images[currentIndex];
		if (currentImage) {
			deleteImage(currentImage.id);
			// Adjust current index if needed
			if (currentIndex >= state.images.length - 1 && currentIndex > 0) {
				setCurrentIndex(currentIndex - 1);
			}
		}
	};

	const handlePageUp = () => {
		if (currentIndex > 0) {
			const newImages = [...state.images];
			const temp = newImages[currentIndex];
			newImages[currentIndex] = newImages[currentIndex - 1];
			newImages[currentIndex - 1] = temp;
			setImages(newImages);
			setCurrentIndex(currentIndex - 1);
			setTimeout(() => {
				flatListRef.current?.scrollToIndex({
					index: currentIndex - 1,
					animated: true,
				});
			}, 100);
		}
	};

	const handlePageDown = () => {
		if (currentIndex < state.images.length - 1) {
			const newImages = [...state.images];
			const temp = newImages[currentIndex];
			newImages[currentIndex] = newImages[currentIndex + 1];
			newImages[currentIndex + 1] = temp;
			setImages(newImages);
			setCurrentIndex(currentIndex + 1);
			setTimeout(() => {
				flatListRef.current?.scrollToIndex({
					index: currentIndex + 1,
					animated: true,
				});
			}, 100);
		}
	};

	const handleAddMore = async () => {
		const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
		if (status !== "granted") return;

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
			setImages([...state.images, ...newImages]);
		}
	};

	const renderImage = ({ item }: { item: ImageData }) => (
		<View style={styles.imageContainer}>
			<Image
				source={{ uri: item.uri }}
				style={[
					styles.image,
					{
						transform: [{ rotate: `${item.rotation || 0}deg` }],
					},
				]}
				resizeMode="contain"
			/>
		</View>
	);

	const styles = createStyles(colors, spacing, borderRadius);

	return (
		<View style={styles.container}>
			{/* Image Viewer */}
			<View style={styles.viewerContainer}>
				<FlatList
					ref={flatListRef}
					data={state.images}
					renderItem={renderImage}
					keyExtractor={(item) => item.id.toString()}
					horizontal
					pagingEnabled
					showsHorizontalScrollIndicator={false}
					onViewableItemsChanged={handleViewableItemsChanged}
					viewabilityConfig={viewabilityConfig}
					getItemLayout={(_, index) => ({
						length: SCREEN_WIDTH,
						offset: SCREEN_WIDTH * index,
						index,
					})}
				/>

				{/* Page Indicator */}
				<BlurView intensity={30} tint="dark" style={styles.pageIndicator}>
					<Text style={styles.pageIndicatorText}>
						{currentIndex + 1} / {state.images.length}
					</Text>
				</BlurView>

				{/* Add More FAB */}
				<TouchableOpacity
					style={styles.addMoreFab}
					onPress={handleAddMore}
					activeOpacity={0.8}
				>
					<Ionicons name="add" size={24} color="#fff" />
				</TouchableOpacity>

				{/* Navigation Dots */}
				{state.images.length > 1 && (
					<View style={styles.dotsContainer}>
						{state.images.map((image, index) => (
							<View
								key={image.id}
								style={[styles.dot, index === currentIndex && styles.dotActive]}
							/>
						))}
					</View>
				)}
			</View>

			{/* Bottom Toolbar */}
			<BottomToolbar
				onRotate={handleRotate}
				onDelete={handleDelete}
				onPageUp={handlePageUp}
				onPageDown={handlePageDown}
				canPageUp={currentIndex > 0}
				canPageDown={currentIndex < state.images.length - 1}
			/>
		</View>
	);
}

function createStyles(
	colors: ThemeColors,
	spacing: typeof SPACING,
	borderRadius: typeof BORDER_RADIUS,
) {
	return StyleSheet.create({
		container: {
			flex: 1,
		},
		viewerContainer: {
			flex: 1,
		},
		imageContainer: {
			width: SCREEN_WIDTH,
			alignItems: "center",
			justifyContent: "center",
		},
		image: {
			width: SCREEN_WIDTH - spacing.xl * 2,
			height: "100%",
		},
		pageIndicator: {
			position: "absolute",
			top: spacing.md,
			alignSelf: "center",
			paddingHorizontal: spacing.md,
			paddingVertical: spacing.sm,
			borderRadius: borderRadius.full,
			overflow: "hidden",
		},
		pageIndicatorText: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.text.primary,
		},
		addMoreFab: {
			position: "absolute",
			top: spacing.md,
			right: spacing.md,
			width: 44,
			height: 44,
			borderRadius: 22,
			backgroundColor: colors.primary.start,
			alignItems: "center",
			justifyContent: "center",
			shadowColor: colors.primary.start,
			shadowOffset: { width: 0, height: 4 },
			shadowOpacity: 0.3,
			shadowRadius: 8,
			elevation: 8,
		},
		dotsContainer: {
			position: "absolute",
			bottom: spacing.lg,
			alignSelf: "center",
			flexDirection: "row",
			gap: spacing.xs,
		},
		dot: {
			width: 6,
			height: 6,
			borderRadius: 3,
			backgroundColor: "rgba(255, 255, 255, 0.3)",
		},
		dotActive: {
			backgroundColor: colors.primary.start,
			width: 20,
		},
	});
}
