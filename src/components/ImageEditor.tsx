import { useRef, useState } from "react";
import {
	Dimensions,
	Image,
	PanResponder,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ImageData } from "../utils/pdfGenerator";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface CropArea {
	x: number;
	y: number;
	width: number;
	height: number;
}

interface ImageEditorProps {
	imageUri: string;
	rotation: number;
	initialCropData: ImageData["cropData"];
	onComplete: (cropData: ImageData["cropData"]) => void;
	onCancel: () => void;
}

export default function ImageEditor({
	imageUri,
	rotation,
	initialCropData,
	onComplete,
	onCancel,
}: ImageEditorProps) {
	const [cropArea, setCropArea] = useState<CropArea>(
		initialCropData
			? {
					x: initialCropData.originX,
					y: initialCropData.originY,
					width: initialCropData.width,
					height: initialCropData.height,
				}
			: {
					x: 50,
					y: 100,
					width: SCREEN_WIDTH - 100,
					height: 300,
				},
	);
	const [imageSize, setImageSize] = useState({ width: 0, height: 0 });

	const panResponder = useRef(
		PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponder: () => true,
			onPanResponderMove: (_evt, gestureState) => {
				setCropArea((prev) => ({
					...prev,
					x: Math.max(
						0,
						Math.min(prev.x + gestureState.dx, SCREEN_WIDTH - prev.width),
					),
					y: Math.max(
						0,
						Math.min(
							prev.y + gestureState.dy,
							SCREEN_HEIGHT - prev.height - 200,
						),
					),
				}));
			},
		}),
	).current;

	const handleImageLoad = (event: {
		nativeEvent: { source: { width: number; height: number } };
	}) => {
		const { width, height } = event.nativeEvent.source;
		setImageSize({ width, height });
	};

	const handleCrop = async () => {
		try {
			// Calculate crop area relative to actual image dimensions
			const scaleX = imageSize.width / SCREEN_WIDTH;
			const scaleY = imageSize.height / (SCREEN_HEIGHT - 200);

			const cropData = {
				originX: Math.round(cropArea.x * scaleX),
				originY: Math.round(cropArea.y * scaleY),
				width: Math.round(cropArea.width * scaleX),
				height: Math.round(cropArea.height * scaleY),
			};

			onComplete(cropData);
		} catch (error) {
			console.error("Crop error:", error);
			alert("Failed to crop image");
		}
	};

	const handleReset = () => {
		setCropArea({
			x: 50,
			y: 100,
			width: SCREEN_WIDTH - 100,
			height: 300,
		});
	};

	const adjustCropSize = (dimension: "width" | "height", delta: number) => {
		setCropArea((prev) => {
			const newValue = Math.max(50, prev[dimension] + delta);
			if (dimension === "width") {
				return {
					...prev,
					width: Math.min(newValue, SCREEN_WIDTH - prev.x),
				};
			} else {
				return {
					...prev,
					height: Math.min(newValue, SCREEN_HEIGHT - prev.y - 200),
				};
			}
		});
	};

	return (
		<SafeAreaView style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={onCancel}>
					<Text style={styles.cancelText}>Cancel</Text>
				</TouchableOpacity>
				<Text style={styles.title}>Crop Image</Text>
				<TouchableOpacity onPress={handleCrop}>
					<Text style={styles.doneText}>Done</Text>
				</TouchableOpacity>
			</View>

			<View style={styles.imageContainer}>
				<Image
					source={{ uri: imageUri }}
					style={[
						styles.image,
						{
							transform: [{ rotate: `${rotation}deg` }],
						},
					]}
					resizeMode="contain"
					onLoad={handleImageLoad}
				/>

				{/* Crop overlay */}
				<View style={styles.overlay}>
					{/* Top dark area */}
					<View style={[styles.darkArea, { height: cropArea.y }]} />

					{/* Middle row with crop area */}
					<View style={{ flexDirection: "row", height: cropArea.height }}>
						<View style={[styles.darkArea, { width: cropArea.x }]} />
						<View
							style={[
								styles.cropBox,
								{
									width: cropArea.width,
									height: cropArea.height,
								},
							]}
							{...panResponder.panHandlers}
						>
							<View style={styles.cropBorder} />
							<View style={styles.dragHandle}>
								<Text style={styles.dragHandleText}>⋮⋮</Text>
							</View>
						</View>
						<View style={[styles.darkArea, { flex: 1 }]} />
					</View>

					{/* Bottom dark area */}
					<View style={[styles.darkArea, { flex: 1 }]} />
				</View>
			</View>

			<View style={styles.controls}>
				<Text style={styles.controlsTitle}>Adjust Crop Area</Text>

				<View style={styles.controlRow}>
					<Text style={styles.controlLabel}>Width:</Text>
					<TouchableOpacity
						style={styles.controlButton}
						onPress={() => adjustCropSize("width", -20)}
					>
						<Text style={styles.controlButtonText}>−</Text>
					</TouchableOpacity>
					<Text style={styles.controlValue}>{Math.round(cropArea.width)}</Text>
					<TouchableOpacity
						style={styles.controlButton}
						onPress={() => adjustCropSize("width", 20)}
					>
						<Text style={styles.controlButtonText}>+</Text>
					</TouchableOpacity>
				</View>

				<View style={styles.controlRow}>
					<Text style={styles.controlLabel}>Height:</Text>
					<TouchableOpacity
						style={styles.controlButton}
						onPress={() => adjustCropSize("height", -20)}
					>
						<Text style={styles.controlButtonText}>−</Text>
					</TouchableOpacity>
					<Text style={styles.controlValue}>{Math.round(cropArea.height)}</Text>
					<TouchableOpacity
						style={styles.controlButton}
						onPress={() => adjustCropSize("height", 20)}
					>
						<Text style={styles.controlButtonText}>+</Text>
					</TouchableOpacity>
				</View>

				<TouchableOpacity style={styles.resetButton} onPress={handleReset}>
					<Text style={styles.resetButtonText}>Reset Crop</Text>
				</TouchableOpacity>
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#000",
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		padding: 16,
		backgroundColor: "#1c1c1e",
	},
	cancelText: {
		color: "#fff",
		fontSize: 16,
	},
	title: {
		color: "#fff",
		fontSize: 18,
		fontWeight: "600",
	},
	doneText: {
		color: "#007AFF",
		fontSize: 16,
		fontWeight: "600",
	},
	imageContainer: {
		flex: 1,
		position: "relative",
	},
	image: {
		width: "100%",
		height: "100%",
	},
	overlay: {
		...StyleSheet.absoluteFillObject,
		pointerEvents: "box-none",
	},
	darkArea: {
		backgroundColor: "rgba(0, 0, 0, 0.5)",
	},
	cropBox: {
		borderWidth: 2,
		borderColor: "#fff",
		position: "relative",
	},
	cropBorder: {
		...StyleSheet.absoluteFillObject,
		borderWidth: 1,
		borderColor: "#fff",
		borderStyle: "dashed",
	},
	dragHandle: {
		position: "absolute",
		top: "50%",
		left: "50%",
		transform: [{ translateX: -15 }, { translateY: -15 }],
		width: 30,
		height: 30,
		backgroundColor: "rgba(255, 255, 255, 0.3)",
		borderRadius: 15,
		justifyContent: "center",
		alignItems: "center",
	},
	dragHandleText: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "bold",
	},
	controls: {
		backgroundColor: "#1c1c1e",
		padding: 16,
		gap: 12,
	},
	controlsTitle: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "600",
		marginBottom: 8,
	},
	controlRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	controlLabel: {
		color: "#fff",
		fontSize: 14,
		width: 60,
	},
	controlButton: {
		backgroundColor: "#2c2c2e",
		width: 40,
		height: 40,
		borderRadius: 20,
		justifyContent: "center",
		alignItems: "center",
	},
	controlButtonText: {
		color: "#fff",
		fontSize: 24,
		fontWeight: "bold",
	},
	controlValue: {
		color: "#fff",
		fontSize: 16,
		minWidth: 60,
		textAlign: "center",
	},
	resetButton: {
		backgroundColor: "#2c2c2e",
		padding: 12,
		borderRadius: 8,
		alignItems: "center",
		marginTop: 8,
	},
	resetButtonText: {
		color: "#007AFF",
		fontSize: 14,
		fontWeight: "600",
	},
});
