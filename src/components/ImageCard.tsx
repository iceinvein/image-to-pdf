import { useState } from "react";
import {
	Image,
	Modal,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import type { ImageData } from "../utils/pdfGenerator";
import ImageEditor from "./ImageEditor";
import TextAnnotationEditor from "./TextAnnotationEditor";

const IMAGE_HEIGHT = 200;

interface ImageCardProps {
	image: ImageData;
	index: number;
	onUpdate: (updates: Partial<ImageData>) => void;
	onDelete: () => void;
	onMove: (fromIndex: number, toIndex: number) => void;
	onDragStart?: () => void;
	onDragEnd?: () => void;
	isDragging: boolean;
	totalImages: number;
}

export default function ImageCard({
	image,
	index,
	onUpdate,
	onDelete,
	onMove,
	isDragging,
	totalImages,
}: ImageCardProps) {
	const [showEditor, setShowEditor] = useState(false);
	const [showTextEditor, setShowTextEditor] = useState(false);

	const handleRotate = () => {
		const newRotation = (image.rotation + 90) % 360;
		onUpdate({ rotation: newRotation });
	};

	const handleMoveUp = () => {
		if (index > 0) {
			onMove(index, index - 1);
		}
	};

	const handleMoveDown = () => {
		if (index < totalImages - 1) {
			onMove(index, index + 1);
		}
	};

	const handleCropComplete = (cropData: ImageData["cropData"]) => {
		onUpdate({ cropData });
		setShowEditor(false);
	};

	const handleAnnotationsUpdate = (annotations: ImageData["annotations"]) => {
		onUpdate({ annotations });
		setShowTextEditor(false);
	};

	return (
		<>
			<View style={[styles.card, isDragging && styles.cardDragging]}>
				<View style={styles.header}>
					<View style={styles.orderBadge}>
						<Text style={styles.orderText}>{index + 1}</Text>
					</View>
					<View style={styles.reorderButtons}>
						<TouchableOpacity
							style={[
								styles.reorderButton,
								index === 0 && styles.reorderButtonDisabled,
							]}
							onPress={handleMoveUp}
							disabled={index === 0}
						>
							<Text style={styles.reorderButtonText}>↑</Text>
						</TouchableOpacity>
						<TouchableOpacity
							style={[
								styles.reorderButton,
								index === totalImages - 1 && styles.reorderButtonDisabled,
							]}
							onPress={handleMoveDown}
							disabled={index === totalImages - 1}
						>
							<Text style={styles.reorderButtonText}>↓</Text>
						</TouchableOpacity>
					</View>
					<TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
						<Text style={styles.deleteButtonText}>✕</Text>
					</TouchableOpacity>
				</View>

				<View style={styles.imageContainer}>
					<Image
						source={{ uri: image.uri }}
						style={[
							styles.image,
							{
								transform: [{ rotate: `${image.rotation}deg` }],
							},
						]}
						resizeMode="contain"
					/>
					{image.cropData && (
						<View style={styles.croppedBadge}>
							<Text style={styles.croppedBadgeText}>Cropped</Text>
						</View>
					)}
				</View>

				<View style={styles.controls}>
					<TouchableOpacity style={styles.controlButton} onPress={handleRotate}>
						<Text style={styles.controlIcon}>🔄</Text>
						<Text style={styles.controlText}>Rotate</Text>
					</TouchableOpacity>

					<TouchableOpacity
						style={styles.controlButton}
						onPress={() => setShowEditor(true)}
					>
						<Text style={styles.controlIcon}>✂️</Text>
						<Text style={styles.controlText}>Crop</Text>
					</TouchableOpacity>

					<TouchableOpacity
						style={styles.controlButton}
						onPress={() => setShowTextEditor(true)}
					>
						<Text style={styles.controlIcon}>📝</Text>
						<Text style={styles.controlText}>
							Text{" "}
							{image.annotations?.length > 0 && `(${image.annotations.length})`}
						</Text>
					</TouchableOpacity>
				</View>
			</View>

			<Modal
				visible={showEditor}
				animationType="slide"
				onRequestClose={() => setShowEditor(false)}
			>
				<ImageEditor
					imageUri={image.uri}
					rotation={image.rotation}
					initialCropData={image.cropData}
					onComplete={handleCropComplete}
					onCancel={() => setShowEditor(false)}
				/>
			</Modal>

			<Modal
				visible={showTextEditor}
				animationType="slide"
				onRequestClose={() => setShowTextEditor(false)}
			>
				<TextAnnotationEditor
					imageUri={image.uri}
					rotation={image.rotation}
					annotations={image.annotations || []}
					onComplete={handleAnnotationsUpdate}
					onCancel={() => setShowTextEditor(false)}
				/>
			</Modal>
		</>
	);
}

const styles = StyleSheet.create({
	card: {
		backgroundColor: "#fff",
		borderRadius: 12,
		padding: 12,
		marginBottom: 16,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 3,
	},
	cardDragging: {
		opacity: 0.5,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 12,
	},
	orderBadge: {
		backgroundColor: "#007AFF",
		borderRadius: 12,
		width: 24,
		height: 24,
		justifyContent: "center",
		alignItems: "center",
	},
	orderText: {
		color: "#fff",
		fontSize: 12,
		fontWeight: "bold",
	},
	reorderButtons: {
		flexDirection: "row",
		gap: 8,
		flex: 1,
		marginLeft: 12,
	},
	reorderButton: {
		backgroundColor: "#f0f0f0",
		borderRadius: 8,
		width: 32,
		height: 32,
		justifyContent: "center",
		alignItems: "center",
	},
	reorderButtonDisabled: {
		opacity: 0.3,
	},
	reorderButtonText: {
		fontSize: 16,
		fontWeight: "bold",
		color: "#333",
	},
	deleteButton: {
		backgroundColor: "#ff3b30",
		borderRadius: 8,
		width: 32,
		height: 32,
		justifyContent: "center",
		alignItems: "center",
	},
	deleteButtonText: {
		color: "#fff",
		fontSize: 18,
		fontWeight: "bold",
	},
	imageContainer: {
		height: IMAGE_HEIGHT,
		backgroundColor: "#f9f9f9",
		borderRadius: 8,
		overflow: "hidden",
		position: "relative",
	},
	image: {
		width: "100%",
		height: "100%",
	},
	croppedBadge: {
		position: "absolute",
		top: 8,
		right: 8,
		backgroundColor: "rgba(0, 122, 255, 0.9)",
		paddingHorizontal: 8,
		paddingVertical: 4,
		borderRadius: 4,
	},
	croppedBadgeText: {
		color: "#fff",
		fontSize: 10,
		fontWeight: "600",
	},
	controls: {
		flexDirection: "row",
		justifyContent: "space-around",
		marginTop: 12,
		paddingTop: 12,
		borderTopWidth: 1,
		borderTopColor: "#f0f0f0",
	},
	controlButton: {
		alignItems: "center",
		gap: 4,
	},
	controlIcon: {
		fontSize: 24,
	},
	controlText: {
		fontSize: 12,
		color: "#666",
	},
});
