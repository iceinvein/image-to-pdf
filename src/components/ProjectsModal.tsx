import { useCallback, useEffect, useState } from "react";
import {
	ActivityIndicator,
	Alert,
	Modal,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ImageData, PDFSettings } from "../utils/pdfGenerator";
import {
	deleteProject,
	getAllProjects,
	loadProject,
	type ProjectData,
	type ProjectInfo,
	saveProject,
} from "../utils/projectManager";

interface ProjectsModalProps {
	visible: boolean;
	onClose: () => void;
	currentImages: ImageData[];
	currentSettings: PDFSettings;
	onLoadProject: (project: ProjectData) => void;
}

export default function ProjectsModal({
	visible,
	onClose,
	currentImages,
	currentSettings,
	onLoadProject,
}: ProjectsModalProps) {
	const [projects, setProjects] = useState<ProjectInfo[]>([]);
	const [loading, setLoading] = useState(false);
	const [showSaveDialog, setShowSaveDialog] = useState(false);
	const [projectName, setProjectName] = useState("");

	const loadProjects = useCallback(async () => {
		setLoading(true);
		try {
			const allProjects = await getAllProjects();
			setProjects(allProjects);
		} catch (_error) {
			Alert.alert("Error", "Failed to load projects");
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		if (visible) {
			loadProjects();
		}
	}, [visible, loadProjects]);

	const handleSaveProject = async () => {
		if (!projectName.trim()) {
			Alert.alert("Error", "Please enter a project name");
			return;
		}

		if (currentImages.length === 0) {
			Alert.alert("Error", "No images to save");
			return;
		}

		setLoading(true);
		try {
			await saveProject(projectName, currentImages, currentSettings);
			Alert.alert("Success", "Project saved successfully");
			setProjectName("");
			setShowSaveDialog(false);
			await loadProjects();
		} catch (_error) {
			Alert.alert("Error", "Failed to save project");
		} finally {
			setLoading(false);
		}
	};

	const handleLoadProject = async (projectId: string) => {
		setLoading(true);
		try {
			const project = await loadProject(projectId);
			onLoadProject(project);
			onClose();
			Alert.alert("Success", "Project loaded successfully");
		} catch (_error) {
			Alert.alert("Error", "Failed to load project");
		} finally {
			setLoading(false);
		}
	};

	const handleDeleteProject = async (
		projectId: string,
		projectName: string,
	) => {
		Alert.alert(
			"Delete Project",
			`Are you sure you want to delete "${projectName}"?`,
			[
				{ text: "Cancel", style: "cancel" },
				{
					text: "Delete",
					style: "destructive",
					onPress: async () => {
						setLoading(true);
						try {
							await deleteProject(projectId);
							await loadProjects();
							Alert.alert("Success", "Project deleted");
						} catch (_error) {
							Alert.alert("Error", "Failed to delete project");
						} finally {
							setLoading(false);
						}
					},
				},
			],
		);
	};

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
			hour: "2-digit",
			minute: "2-digit",
		})}`;
	};

	return (
		<Modal
			visible={visible}
			animationType="slide"
			presentationStyle="pageSheet"
			onRequestClose={onClose}
		>
			<SafeAreaView style={styles.container}>
				<View style={styles.header}>
					<TouchableOpacity onPress={onClose}>
						<Text style={styles.cancelText}>Close</Text>
					</TouchableOpacity>
					<Text style={styles.title}>Projects</Text>
					<TouchableOpacity onPress={() => setShowSaveDialog(true)}>
						<Text style={styles.saveText}>Save</Text>
					</TouchableOpacity>
				</View>

				{loading && (
					<View style={styles.loadingContainer}>
						<ActivityIndicator size="large" color="#007AFF" />
					</View>
				)}

				<ScrollView style={styles.content}>
					{projects.length === 0 && !loading ? (
						<View style={styles.emptyState}>
							<Text style={styles.emptyIcon}>📁</Text>
							<Text style={styles.emptyText}>No saved projects</Text>
							<Text style={styles.emptySubtext}>
								Save your current work to access it later
							</Text>
						</View>
					) : (
						<View style={styles.projectsList}>
							{projects.map((project) => (
								<View key={project.id} style={styles.projectCard}>
									<TouchableOpacity
										style={styles.projectContent}
										onPress={() => handleLoadProject(project.id)}
									>
										<View style={styles.projectInfo}>
											<Text style={styles.projectName}>{project.name}</Text>
											<Text style={styles.projectMeta}>
												{project.imageCount}{" "}
												{project.imageCount === 1 ? "image" : "images"}
											</Text>
											<Text style={styles.projectDate}>
												{formatDate(project.updatedAt)}
											</Text>
										</View>
										<Text style={styles.loadIcon}>→</Text>
									</TouchableOpacity>
									<TouchableOpacity
										style={styles.deleteButton}
										onPress={() =>
											handleDeleteProject(project.id, project.name)
										}
									>
										<Text style={styles.deleteButtonText}>Delete</Text>
									</TouchableOpacity>
								</View>
							))}
						</View>
					)}
				</ScrollView>

				{/* Save Dialog */}
				<Modal
					visible={showSaveDialog}
					transparent
					animationType="fade"
					onRequestClose={() => setShowSaveDialog(false)}
				>
					<View style={styles.dialogOverlay}>
						<View style={styles.dialog}>
							<Text style={styles.dialogTitle}>Save Project</Text>
							<TextInput
								style={styles.dialogInput}
								placeholder="Enter project name"
								value={projectName}
								onChangeText={setProjectName}
								autoFocus
							/>
							<View style={styles.dialogButtons}>
								<TouchableOpacity
									style={styles.dialogButton}
									onPress={() => {
										setShowSaveDialog(false);
										setProjectName("");
									}}
								>
									<Text style={styles.dialogButtonText}>Cancel</Text>
								</TouchableOpacity>
								<TouchableOpacity
									style={[styles.dialogButton, styles.dialogButtonPrimary]}
									onPress={handleSaveProject}
								>
									<Text
										style={[
											styles.dialogButtonText,
											styles.dialogButtonTextPrimary,
										]}
									>
										Save
									</Text>
								</TouchableOpacity>
							</View>
						</View>
					</View>
				</Modal>
			</SafeAreaView>
		</Modal>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#f5f5f5",
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		padding: 16,
		backgroundColor: "#fff",
		borderBottomWidth: 1,
		borderBottomColor: "#e0e0e0",
	},
	cancelText: {
		color: "#007AFF",
		fontSize: 16,
	},
	title: {
		fontSize: 18,
		fontWeight: "600",
		color: "#333",
	},
	saveText: {
		color: "#007AFF",
		fontSize: 16,
		fontWeight: "600",
	},
	loadingContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},
	content: {
		flex: 1,
	},
	emptyState: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: 40,
		marginTop: 100,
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
	projectsList: {
		padding: 16,
		gap: 12,
	},
	projectCard: {
		backgroundColor: "#fff",
		borderRadius: 12,
		overflow: "hidden",
		borderWidth: 1,
		borderColor: "#e0e0e0",
	},
	projectContent: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		padding: 16,
	},
	projectInfo: {
		flex: 1,
	},
	projectName: {
		fontSize: 18,
		fontWeight: "600",
		color: "#333",
		marginBottom: 4,
	},
	projectMeta: {
		fontSize: 14,
		color: "#666",
		marginBottom: 2,
	},
	projectDate: {
		fontSize: 12,
		color: "#999",
	},
	loadIcon: {
		fontSize: 24,
		color: "#007AFF",
	},
	deleteButton: {
		backgroundColor: "#ff3b30",
		padding: 12,
		alignItems: "center",
	},
	deleteButtonText: {
		color: "#fff",
		fontSize: 14,
		fontWeight: "600",
	},
	dialogOverlay: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.5)",
		justifyContent: "center",
		alignItems: "center",
		padding: 20,
	},
	dialog: {
		backgroundColor: "#fff",
		borderRadius: 12,
		padding: 20,
		width: "100%",
		maxWidth: 400,
	},
	dialogTitle: {
		fontSize: 20,
		fontWeight: "600",
		color: "#333",
		marginBottom: 16,
	},
	dialogInput: {
		backgroundColor: "#f5f5f5",
		padding: 12,
		borderRadius: 8,
		fontSize: 16,
		marginBottom: 16,
		borderWidth: 1,
		borderColor: "#ddd",
	},
	dialogButtons: {
		flexDirection: "row",
		gap: 12,
	},
	dialogButton: {
		flex: 1,
		padding: 12,
		borderRadius: 8,
		alignItems: "center",
		backgroundColor: "#f5f5f5",
	},
	dialogButtonPrimary: {
		backgroundColor: "#007AFF",
	},
	dialogButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#333",
	},
	dialogButtonTextPrimary: {
		color: "#fff",
	},
});
