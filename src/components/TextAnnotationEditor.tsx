import Slider from "@react-native-community/slider";
import { useState } from "react";
import {
	Alert,
	Dimensions,
	Image,
	PanResponder,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { TextAnnotation } from "../utils/pdfGenerator";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const COLORS = [
	"#000000",
	"#FFFFFF",
	"#FF0000",
	"#00FF00",
	"#0000FF",
	"#FFFF00",
	"#FF00FF",
	"#00FFFF",
];
const FONT_SIZES = [12, 16, 20, 24, 32, 40, 48, 64];

interface TextAnnotationEditorProps {
	imageUri: string;
	rotation: number;
	annotations: TextAnnotation[];
	onComplete: (annotations: TextAnnotation[]) => void;
	onCancel: () => void;
}

export default function TextAnnotationEditor({
	imageUri,
	rotation,
	annotations,
	onComplete,
	onCancel,
}: TextAnnotationEditorProps) {
	const [textAnnotations, setTextAnnotations] =
		useState<TextAnnotation[]>(annotations);
	const [selectedAnnotation, setSelectedAnnotation] = useState<number | null>(
		null,
	);
	const [isAddingNew, setIsAddingNew] = useState(false);
	const [newText, setNewText] = useState("");

	const handleAddText = () => {
		if (!newText.trim()) {
			Alert.alert("Empty Text", "Please enter some text to add.");
			return;
		}

		const newAnnotation: TextAnnotation = {
			id: Date.now(),
			text: newText,
			x: SCREEN_WIDTH / 2 - 50,
			y: 200,
			fontSize: 24,
			color: "#000000",
			fontWeight: "normal" as const,
			fontStyle: "normal" as const,
		};

		setTextAnnotations([...textAnnotations, newAnnotation]);
		setNewText("");
		setIsAddingNew(false);
		setSelectedAnnotation(newAnnotation.id);
	};

	const handleDeleteAnnotation = (id: number) => {
		setTextAnnotations(textAnnotations.filter((ann) => ann.id !== id));
		if (selectedAnnotation === id) {
			setSelectedAnnotation(null);
		}
	};

	const handleUpdateAnnotation = (
		id: number,
		updates: Partial<TextAnnotation>,
	) => {
		setTextAnnotations(
			textAnnotations.map((ann) =>
				ann.id === id ? { ...ann, ...updates } : ann,
			),
		);
	};

	const createPanResponder = (annotationId: number) => {
		return PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponder: () => true,
			onPanResponderGrant: () => {
				setSelectedAnnotation(annotationId);
			},
			onPanResponderMove: (_evt, gestureState) => {
				const annotation = textAnnotations.find(
					(ann) => ann.id === annotationId,
				);
				if (annotation) {
					handleUpdateAnnotation(annotationId, {
						x: Math.max(
							0,
							Math.min(annotation.x + gestureState.dx, SCREEN_WIDTH - 100),
						),
						y: Math.max(
							0,
							Math.min(annotation.y + gestureState.dy, SCREEN_HEIGHT - 300),
						),
					});
				}
			},
		});
	};

	const selectedAnnotationData = textAnnotations.find(
		(ann) => ann.id === selectedAnnotation,
	);

	return (
		<SafeAreaView style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={onCancel}>
					<Text style={styles.cancelText}>Cancel</Text>
				</TouchableOpacity>
				<Text style={styles.title}>Add Text</Text>
				<TouchableOpacity onPress={() => onComplete(textAnnotations)}>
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
				/>

				{/* Render text annotations */}
				{textAnnotations.map((annotation) => {
					const panResponder = createPanResponder(annotation.id);
					const isSelected = selectedAnnotation === annotation.id;

					return (
						<View
							key={annotation.id}
							style={[
								styles.annotationWrapper,
								{
									position: "absolute",
									left: annotation.x,
									top: annotation.y,
								},
								isSelected && styles.annotationSelected,
							]}
							{...panResponder.panHandlers}
						>
							<Text
								style={{
									fontSize: annotation.fontSize,
									color: annotation.color,
									fontWeight: annotation.fontWeight,
									fontStyle: annotation.fontStyle,
								}}
							>
								{annotation.text}
							</Text>
						</View>
					);
				})}
			</View>

			<View style={styles.controls}>
				<ScrollView showsVerticalScrollIndicator={false}>
					{!isAddingNew && !selectedAnnotation && (
						<TouchableOpacity
							style={styles.addButton}
							onPress={() => setIsAddingNew(true)}
						>
							<Text style={styles.addButtonText}>+ Add New Text</Text>
						</TouchableOpacity>
					)}

					{isAddingNew && (
						<View style={styles.inputSection}>
							<TextInput
								style={styles.textInput}
								placeholder="Enter text..."
								placeholderTextColor="#666"
								value={newText}
								onChangeText={setNewText}
								multiline
								autoFocus
							/>
							<View style={styles.inputButtons}>
								<TouchableOpacity
									style={styles.inputButton}
									onPress={() => {
										setIsAddingNew(false);
										setNewText("");
									}}
								>
									<Text style={styles.inputButtonTextCancel}>Cancel</Text>
								</TouchableOpacity>
								<TouchableOpacity
									style={[styles.inputButton, styles.inputButtonPrimary]}
									onPress={handleAddText}
								>
									<Text style={styles.inputButtonText}>Add</Text>
								</TouchableOpacity>
							</View>
						</View>
					)}

					{selectedAnnotationData && (
						<View style={styles.editSection}>
							<View style={styles.editHeader}>
								<Text style={styles.editTitle}>Edit Text</Text>
								<TouchableOpacity
									onPress={() =>
										selectedAnnotation &&
										handleDeleteAnnotation(selectedAnnotation)
									}
								>
									<Text style={styles.deleteText}>Delete</Text>
								</TouchableOpacity>
							</View>

							<TextInput
								style={styles.textInput}
								value={selectedAnnotationData.text}
								onChangeText={(text) =>
									selectedAnnotation &&
									handleUpdateAnnotation(selectedAnnotation, { text })
								}
								multiline
							/>

							<Text style={styles.label}>
								Font Size: {selectedAnnotationData.fontSize}
							</Text>
							<Slider
								style={styles.slider}
								minimumValue={0}
								maximumValue={FONT_SIZES.length - 1}
								step={1}
								value={FONT_SIZES.indexOf(selectedAnnotationData.fontSize)}
								onValueChange={(value) =>
									selectedAnnotation &&
									handleUpdateAnnotation(selectedAnnotation, {
										fontSize: FONT_SIZES[value],
									})
								}
								minimumTrackTintColor="#007AFF"
								maximumTrackTintColor="#ddd"
							/>

							<Text style={styles.label}>Color</Text>
							<View style={styles.colorPicker}>
								{COLORS.map((color) => (
									<TouchableOpacity
										key={color}
										style={[
											styles.colorOption,
											{ backgroundColor: color },
											selectedAnnotationData.color === color &&
												styles.colorOptionSelected,
										]}
										onPress={() =>
											selectedAnnotation &&
											handleUpdateAnnotation(selectedAnnotation, { color })
										}
									/>
								))}
							</View>

							<View style={styles.styleButtons}>
								<TouchableOpacity
									style={[
										styles.styleButton,
										selectedAnnotationData.fontWeight === "bold" &&
											styles.styleButtonActive,
									]}
									onPress={() =>
										selectedAnnotation &&
										handleUpdateAnnotation(selectedAnnotation, {
											fontWeight:
												selectedAnnotationData.fontWeight === "bold"
													? "normal"
													: "bold",
										})
									}
								>
									<Text style={styles.styleButtonText}>B</Text>
								</TouchableOpacity>

								<TouchableOpacity
									style={[
										styles.styleButton,
										selectedAnnotationData.fontStyle === "italic" &&
											styles.styleButtonActive,
									]}
									onPress={() =>
										selectedAnnotation &&
										handleUpdateAnnotation(selectedAnnotation, {
											fontStyle:
												selectedAnnotationData.fontStyle === "italic"
													? "normal"
													: "italic",
										})
									}
								>
									<Text
										style={[styles.styleButtonText, { fontStyle: "italic" }]}
									>
										I
									</Text>
								</TouchableOpacity>
							</View>

							<TouchableOpacity
								style={styles.deselectButton}
								onPress={() => setSelectedAnnotation(null)}
							>
								<Text style={styles.deselectButtonText}>Deselect</Text>
							</TouchableOpacity>
						</View>
					)}

					{textAnnotations.length > 0 &&
						!selectedAnnotation &&
						!isAddingNew && (
							<View style={styles.annotationsList}>
								<Text style={styles.listTitle}>
									Text Annotations ({textAnnotations.length})
								</Text>
								{textAnnotations.map((ann) => (
									<TouchableOpacity
										key={ann.id}
										style={styles.annotationItem}
										onPress={() => setSelectedAnnotation(ann.id)}
									>
										<Text style={styles.annotationItemText} numberOfLines={1}>
											{ann.text}
										</Text>
										<TouchableOpacity
											onPress={() => handleDeleteAnnotation(ann.id)}
											hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
										>
											<Text style={styles.annotationItemDelete}>✕</Text>
										</TouchableOpacity>
									</TouchableOpacity>
								))}
							</View>
						)}
				</ScrollView>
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
	annotationWrapper: {
		padding: 4,
		borderWidth: 2,
		borderColor: "transparent",
	},
	annotationSelected: {
		borderColor: "#007AFF",
		backgroundColor: "rgba(0, 122, 255, 0.1)",
	},
	controls: {
		backgroundColor: "#1c1c1e",
		maxHeight: 400,
		paddingBottom: 16,
	},
	addButton: {
		backgroundColor: "#007AFF",
		padding: 16,
		margin: 16,
		borderRadius: 8,
		alignItems: "center",
	},
	addButtonText: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "600",
	},
	inputSection: {
		padding: 16,
		gap: 12,
	},
	textInput: {
		backgroundColor: "#2c2c2e",
		color: "#fff",
		padding: 12,
		borderRadius: 8,
		fontSize: 16,
		minHeight: 60,
	},
	inputButtons: {
		flexDirection: "row",
		gap: 12,
	},
	inputButton: {
		flex: 1,
		padding: 12,
		borderRadius: 8,
		alignItems: "center",
		backgroundColor: "#2c2c2e",
	},
	inputButtonPrimary: {
		backgroundColor: "#007AFF",
	},
	inputButtonText: {
		color: "#fff",
		fontSize: 14,
		fontWeight: "600",
	},
	inputButtonTextCancel: {
		color: "#fff",
		fontSize: 14,
	},
	editSection: {
		padding: 16,
		gap: 12,
	},
	editHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	editTitle: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "600",
	},
	deleteText: {
		color: "#ff3b30",
		fontSize: 14,
		fontWeight: "600",
	},
	label: {
		color: "#fff",
		fontSize: 14,
		marginTop: 8,
	},
	slider: {
		width: "100%",
		height: 40,
	},
	colorPicker: {
		flexDirection: "row",
		gap: 12,
		marginTop: 8,
	},
	colorOption: {
		width: 36,
		height: 36,
		borderRadius: 18,
		borderWidth: 2,
		borderColor: "#2c2c2e",
	},
	colorOptionSelected: {
		borderColor: "#007AFF",
		borderWidth: 3,
	},
	styleButtons: {
		flexDirection: "row",
		gap: 12,
		marginTop: 8,
	},
	styleButton: {
		width: 44,
		height: 44,
		borderRadius: 8,
		backgroundColor: "#2c2c2e",
		justifyContent: "center",
		alignItems: "center",
	},
	styleButtonActive: {
		backgroundColor: "#007AFF",
	},
	styleButtonText: {
		color: "#fff",
		fontSize: 20,
		fontWeight: "bold",
	},
	deselectButton: {
		backgroundColor: "#2c2c2e",
		padding: 12,
		borderRadius: 8,
		alignItems: "center",
		marginTop: 8,
	},
	deselectButtonText: {
		color: "#fff",
		fontSize: 14,
	},
	annotationsList: {
		padding: 16,
	},
	listTitle: {
		color: "#fff",
		fontSize: 14,
		fontWeight: "600",
		marginBottom: 12,
	},
	annotationItem: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		backgroundColor: "#2c2c2e",
		padding: 12,
		borderRadius: 8,
		marginBottom: 8,
	},
	annotationItemText: {
		color: "#fff",
		fontSize: 14,
		flex: 1,
	},
	annotationItemDelete: {
		color: "#ff3b30",
		fontSize: 18,
		fontWeight: "bold",
		marginLeft: 12,
	},
});
