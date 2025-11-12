import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import { Directory } from "expo-file-system/next";
import type { ImageData, PDFSettings } from "./pdfGenerator";

const PROJECTS_DIR = `${FileSystem.documentDirectory || ""}image-to-pdf-projects/`;
const PROJECTS_INDEX_KEY = "@image_to_pdf_projects_index";

export interface ProjectData {
	id: string;
	name: string;
	images: ImageData[];
	settings: PDFSettings;
	createdAt: string;
	updatedAt: string;
}

export interface ProjectInfo {
	id: string;
	name: string;
	imageCount: number;
	createdAt: string;
	updatedAt: string;
}

/**
 * Initialize projects directory
 */
async function ensureProjectsDirectory(): Promise<void> {
	const dir = new Directory(PROJECTS_DIR);
	if (!dir.exists) {
		await FileSystem.makeDirectoryAsync(PROJECTS_DIR, { intermediates: true });
	}
}

/**
 * Save a project
 * @param name - Project name
 * @param images - Array of image objects
 * @param settings - PDF settings
 * @returns Saved project info
 */
export async function saveProject(
	name: string,
	images: ImageData[],
	settings: PDFSettings,
): Promise<ProjectData> {
	try {
		await ensureProjectsDirectory();

		const projectId = Date.now().toString();
		const projectDir = `${PROJECTS_DIR}${projectId}/`;

		// Create project directory
		await FileSystem.makeDirectoryAsync(projectDir, { intermediates: true });

		// Copy images to project directory and update URIs
		const savedImages = await Promise.all(
			images.map(async (image, index) => {
				const fileExtension = image.uri.split(".").pop();
				const newFileName = `image_${index}.${fileExtension}`;
				const newUri = `${projectDir}${newFileName}`;

				// Copy image file
				await FileSystem.copyAsync({
					from: image.uri,
					to: newUri,
				});

				return {
					...image,
					uri: newUri,
				};
			}),
		);

		// Save project metadata
		const projectData = {
			id: projectId,
			name,
			images: savedImages,
			settings,
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		};

		const projectFile = `${projectDir}project.json`;
		await FileSystem.writeAsStringAsync(
			projectFile,
			JSON.stringify(projectData, null, 2),
		);

		// Update projects index
		await addToProjectsIndex(projectData);

		return projectData;
	} catch (error) {
		console.error("Error saving project:", error);
		throw error;
	}
}

/**
 * Load a project
 * @param projectId - Project ID
 * @returns Project data
 */
export async function loadProject(projectId: string): Promise<ProjectData> {
	try {
		const projectFile = `${PROJECTS_DIR}${projectId}/project.json`;
		const projectJson = await FileSystem.readAsStringAsync(projectFile);
		return JSON.parse(projectJson);
	} catch (error) {
		console.error("Error loading project:", error);
		throw error;
	}
}

/**
 * Delete a project
 * @param projectId - Project ID
 */
export async function deleteProject(projectId: string): Promise<void> {
	try {
		const projectDir = `${PROJECTS_DIR}${projectId}/`;
		await FileSystem.deleteAsync(projectDir, { idempotent: true });
		await removeFromProjectsIndex(projectId);
	} catch (error) {
		console.error("Error deleting project:", error);
		throw error;
	}
}

/**
 * Get all projects
 * @returns Array of project metadata
 */
export async function getAllProjects(): Promise<ProjectInfo[]> {
	try {
		const indexJson = await AsyncStorage.getItem(PROJECTS_INDEX_KEY);
		if (!indexJson) {
			return [];
		}
		return JSON.parse(indexJson);
	} catch (error) {
		console.error("Error getting projects:", error);
		return [];
	}
}

/**
 * Add project to index
 * @param projectData - Project data
 */
async function addToProjectsIndex(projectData: ProjectData): Promise<void> {
	try {
		const projects = await getAllProjects();
		const projectInfo = {
			id: projectData.id,
			name: projectData.name,
			imageCount: projectData.images.length,
			createdAt: projectData.createdAt,
			updatedAt: projectData.updatedAt,
		};

		// Remove existing project with same ID if any
		const filteredProjects = projects.filter((p) => p.id !== projectData.id);
		filteredProjects.unshift(projectInfo);

		await AsyncStorage.setItem(
			PROJECTS_INDEX_KEY,
			JSON.stringify(filteredProjects),
		);
	} catch (error) {
		console.error("Error updating projects index:", error);
	}
}

/**
 * Remove project from index
 * @param projectId - Project ID
 */
async function removeFromProjectsIndex(projectId: string): Promise<void> {
	try {
		const projects = await getAllProjects();
		const filteredProjects = projects.filter((p) => p.id !== projectId);
		await AsyncStorage.setItem(
			PROJECTS_INDEX_KEY,
			JSON.stringify(filteredProjects),
		);
	} catch (error) {
		console.error("Error removing from projects index:", error);
	}
}
