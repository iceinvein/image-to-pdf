import { useState } from "react";
import {
	FlatList,
	type ListRenderItem,
	StyleSheet,
	Text,
	View,
} from "react-native";
import type { ImageData } from "../utils/pdfGenerator";
import ImageCard from "./ImageCard";

interface ImageListProps {
	images: ImageData[];
	onUpdateImage: (id: number, updates: Partial<ImageData>) => void;
	onDeleteImage: (id: number) => void;
	onReorder: (newImages: ImageData[]) => void;
}

export default function ImageList({
	images,
	onUpdateImage,
	onDeleteImage,
	onReorder,
}: ImageListProps) {
	const [draggingId, setDraggingId] = useState<number | null>(null);

	const handleDragStart = (id: number) => {
		setDraggingId(id);
	};

	const handleDragEnd = () => {
		setDraggingId(null);
	};

	const handleMove = (fromIndex: number, toIndex: number) => {
		if (fromIndex === toIndex) return;

		const newImages = [...images];
		const [movedItem] = newImages.splice(fromIndex, 1);
		newImages.splice(toIndex, 0, movedItem);
		onReorder(newImages);
	};

	const renderItem: ListRenderItem<ImageData> = ({ item, index }) => (
		<ImageCard
			image={item}
			index={index}
			onUpdate={(updates) => onUpdateImage(item.id, updates)}
			onDelete={() => onDeleteImage(item.id)}
			onDragStart={() => handleDragStart(item.id)}
			onDragEnd={handleDragEnd}
			onMove={handleMove}
			isDragging={draggingId === item.id}
			totalImages={images.length}
		/>
	);

	const renderEmptyState = () => (
		<View style={styles.emptyState}>
			<Text style={styles.emptyIcon}>📷</Text>
			<Text style={styles.emptyText}>No images selected</Text>
			<Text style={styles.emptySubtext}>
				Tap the button below to add images
			</Text>
		</View>
	);

	return (
		<FlatList
			data={images}
			renderItem={renderItem}
			keyExtractor={(item) => item.id.toString()}
			contentContainerStyle={styles.listContent}
			showsVerticalScrollIndicator={false}
			ListEmptyComponent={renderEmptyState}
		/>
	);
}

const styles = StyleSheet.create({
	listContent: {
		padding: 16,
		gap: 16,
		flexGrow: 1,
	},
	emptyState: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: 40,
		minHeight: 400,
	},
	emptyIcon: {
		fontSize: 64,
		marginBottom: 16,
	},
	emptyText: {
		fontSize: 20,
		fontWeight: "600",
		color: "#333",
		marginBottom: 8,
	},
	emptySubtext: {
		fontSize: 14,
		color: "#666",
		textAlign: "center",
	},
});
