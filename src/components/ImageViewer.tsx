import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useEffect, useRef, useState } from "react";
import {
	Animated,
	Dimensions,
	FlatList,
	Image,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	type ViewToken,
} from "react-native";
import { useTheme } from "../contexts/ThemeContext";
import type { ImageData } from "../utils/pdfGenerator";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface ImageViewerProps {
	images: ImageData[];
	onUpdateImage: (id: number, updates: Partial<ImageData>) => void;
	onDeleteImage: (id: number) => void;
	onReorder?: (fromIndex: number, toIndex: number) => void;
}

export default function ImageViewer({
	images,
	onUpdateImage,
	onDeleteImage,
}: ImageViewerProps) {
	const { colors, spacing, borderRadius, glassStyles } = useTheme();
	const [currentIndex, setCurrentIndex] = useState(0);
	const [showControls, setShowControls] = useState(true);
	const flatListRef = useRef<FlatList>(null);
	const controlsOpacity = useRef(new Animated.Value(1)).current;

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

	useEffect(() => {
		Animated.timing(controlsOpacity, {
			toValue: showControls ? 1 : 0,
			duration: 200,
			useNativeDriver: true,
		}).start();
	}, [showControls, controlsOpacity]);

	const toggleControls = () => {
		setShowControls(!showControls);
	};

	const handleRotate = () => {
		const currentImage = images[currentIndex];
		if (currentImage) {
			const newRotation = ((currentImage.rotation || 0) + 90) % 360;
			onUpdateImage(currentImage.id, { rotation: newRotation });
		}
	};

	const handleDelete = () => {
		const currentImage = images[currentIndex];
		if (currentImage) {
			onDeleteImage(currentImage.id);
			if (currentIndex > 0) {
				setCurrentIndex(currentIndex - 1);
			}
		}
	};

	const handlePrevious = () => {
		if (currentIndex > 0) {
			flatListRef.current?.scrollToIndex({
				index: currentIndex - 1,
				animated: true,
			});
		}
	};

	const handleNext = () => {
		if (currentIndex < images.length - 1) {
			flatListRef.current?.scrollToIndex({
				index: currentIndex + 1,
				animated: true,
			});
		}
	};

	const styles = createStyles(colors, spacing, borderRadius, glassStyles);

	if (images.length === 0) {
		return (
			<View style={styles.emptyContainer}>
				<BlurView intensity={20} style={styles.emptyCard}>
					<Ionicons
						name="images-outline"
						size={80}
						color={colors.text.tertiary}
					/>
					<Text style={styles.emptyTitle}>No images selected</Text>
					<Text style={styles.emptySubtitle}>
						Tap the button below to add images
					</Text>
				</BlurView>
			</View>
		);
	}

	const renderImage = ({ item }: { item: ImageData }) => (
		<TouchableOpacity
			style={styles.imageContainer}
			activeOpacity={1}
			onPress={toggleControls}
		>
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
		</TouchableOpacity>
	);

	return (
		<View style={styles.container}>
			{/* Image Viewer */}
			<FlatList
				ref={flatListRef}
				data={images}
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

			{/* Page Indicator - Always visible */}
			<Animated.View
				style={[styles.pageIndicatorContainer, { opacity: controlsOpacity }]}
			>
				<BlurView intensity={30} tint="dark" style={styles.pageIndicatorBlur}>
					<View style={[styles.pageIndicatorPill, glassStyles.medium]}>
						<Text style={styles.pageIndicatorText}>
							{currentIndex + 1} / {images.length}
						</Text>
					</View>
				</BlurView>
			</Animated.View>

			{/* Navigation Dots - Bottom center */}
			{images.length > 1 && (
				<Animated.View
					style={[styles.dotsContainer, { opacity: controlsOpacity }]}
				>
					{images.map((image, index) => (
						<View
							key={image.id}
							style={[styles.dot, index === currentIndex && styles.dotActive]}
						/>
					))}
				</Animated.View>
			)}

			{/* Action FABs - Right side */}
			<Animated.View style={{ opacity: controlsOpacity }}>
				<TouchableOpacity
					style={[styles.actionFab, styles.rotateFab]}
					onPress={handleRotate}
					activeOpacity={0.8}
				>
					<Ionicons name="sync" size={24} color="#fff" />
				</TouchableOpacity>

				<TouchableOpacity
					style={[styles.actionFab, styles.deleteFab]}
					onPress={handleDelete}
					activeOpacity={0.8}
				>
					<Ionicons name="trash" size={24} color="#fff" />
				</TouchableOpacity>
			</Animated.View>

			{/* Navigation Arrows */}
			{currentIndex > 0 && (
				<Animated.View style={{ opacity: controlsOpacity }}>
					<TouchableOpacity
						style={[styles.navArrow, styles.navArrowLeft]}
						onPress={handlePrevious}
						activeOpacity={0.8}
					>
						<Ionicons name="chevron-back" size={32} color="#fff" />
					</TouchableOpacity>
				</Animated.View>
			)}

			{currentIndex < images.length - 1 && (
				<Animated.View style={{ opacity: controlsOpacity }}>
					<TouchableOpacity
						style={[styles.navArrow, styles.navArrowRight]}
						onPress={handleNext}
						activeOpacity={0.8}
					>
						<Ionicons name="chevron-forward" size={32} color="#fff" />
					</TouchableOpacity>
				</Animated.View>
			)}
		</View>
	);
}

const createStyles = (
	colors: ReturnType<typeof useTheme>["colors"],
	spacing: ReturnType<typeof useTheme>["spacing"],
	borderRadius: ReturnType<typeof useTheme>["borderRadius"],
	glassStyles: ReturnType<typeof useTheme>["glassStyles"],
) =>
	StyleSheet.create({
		container: {
			flex: 1,
		},
		emptyContainer: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
			padding: spacing.xl,
		},
		emptyCard: {
			padding: spacing.xxl,
			borderRadius: borderRadius.xl,
			alignItems: "center",
			overflow: "hidden",
			...glassStyles.light,
		},
		emptyTitle: {
			fontSize: 24,
			fontWeight: "600",
			color: colors.text.primary,
			marginTop: spacing.md,
		},
		emptySubtitle: {
			fontSize: 14,
			color: colors.text.tertiary,
			marginTop: spacing.sm,
			textAlign: "center",
		},
		imageContainer: {
			width: SCREEN_WIDTH,
			height: SCREEN_HEIGHT,
			justifyContent: "center",
			alignItems: "center",
		},
		image: {
			width: SCREEN_WIDTH - spacing.xl * 2,
			height: "100%",
		},
		// Page Indicator
		pageIndicatorContainer: {
			position: "absolute",
			top: 80,
			left: 0,
			right: 0,
			alignItems: "center",
			pointerEvents: "none",
		},
		pageIndicatorBlur: {
			borderRadius: borderRadius.full,
			overflow: "hidden",
		},
		pageIndicatorPill: {
			paddingHorizontal: spacing.lg,
			paddingVertical: spacing.sm,
			borderRadius: borderRadius.full,
			overflow: "hidden",
		},
		pageIndicatorText: {
			fontSize: 14,
			fontWeight: "700",
			color: colors.text.primary,
		},
		// Navigation Dots
		dotsContainer: {
			position: "absolute",
			bottom: 30,
			left: 0,
			right: 0,
			flexDirection: "row",
			justifyContent: "center",
			gap: spacing.xs,
		},
		dot: {
			width: 6,
			height: 6,
			borderRadius: 3,
			backgroundColor: "rgba(255, 255, 255, 0.4)",
		},
		dotActive: {
			backgroundColor: "#fff",
			width: 24,
		},
		// Action FABs
		actionFab: {
			position: "absolute",
			width: 48,
			height: 48,
			borderRadius: 24,
			justifyContent: "center",
			alignItems: "center",
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.3,
			shadowRadius: 4,
			elevation: 6,
		},
		rotateFab: {
			right: spacing.lg,
			bottom: 100,
			backgroundColor: colors.primary.start,
		},
		deleteFab: {
			right: spacing.lg,
			bottom: 160,
			backgroundColor: colors.error,
		},
		// Navigation Arrows
		navArrow: {
			position: "absolute",
			top: "50%",
			marginTop: -28,
			width: 56,
			height: 56,
			borderRadius: 28,
			justifyContent: "center",
			alignItems: "center",
			backgroundColor: "rgba(0, 0, 0, 0.3)",
		},
		navArrowLeft: {
			left: spacing.md,
		},
		navArrowRight: {
			right: spacing.md,
		},
	});
