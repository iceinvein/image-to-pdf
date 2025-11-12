import { createContext, type ReactNode, useContext, useState } from "react";
import type { ImageData, PDFSettings } from "../utils/pdfGenerator";

export type TabType = "home" | "new" | "settings";
export type NewTabState = "blank" | "editing" | "generating" | "complete";

export interface RecentFile {
	id: string;
	name: string;
	uri: string;
	createdAt: number;
	imageCount: number;
}

interface AppState {
	// Navigation
	activeTab: TabType;
	newTabState: NewTabState;

	// PDF Creation
	images: ImageData[];
	pdfSettings: PDFSettings;
	generationProgress: number;
	isGenerating: boolean;
	generatedPdfUri: string | null;

	// Recent Files
	recentFiles: RecentFile[];

	// Visibility flags
	showHeader: boolean;
	showTabBar: boolean;
	showToolbar: boolean;
}

interface AppStateContextType {
	state: AppState;
	setActiveTab: (tab: TabType) => void;
	setNewTabState: (state: NewTabState) => void;
	setImages: (images: ImageData[]) => void;
	updateImage: (id: number, updates: Partial<ImageData>) => void;
	deleteImage: (id: number) => void;
	setPdfSettings: (settings: PDFSettings) => void;
	setGenerationProgress: (progress: number) => void;
	setIsGenerating: (isGenerating: boolean) => void;
	setGeneratedPdfUri: (uri: string | null) => void;
	addRecentFile: (file: RecentFile) => void;
	deleteRecentFile: (id: string) => void;
	resetPdfState: () => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(
	undefined,
);

const initialPdfSettings: PDFSettings = {
	pageSize: "A4",
	customWidth: 210,
	customHeight: 297,
	compression: 0.8,
};

export function AppStateProvider({ children }: { children: ReactNode }) {
	const [activeTab, setActiveTabState] = useState<TabType>("home");
	const [newTabState, setNewTabStateState] = useState<NewTabState>("blank");
	const [images, setImagesState] = useState<ImageData[]>([]);
	const [pdfSettings, setPdfSettingsState] =
		useState<PDFSettings>(initialPdfSettings);
	const [generationProgress, setGenerationProgressState] = useState(0);
	const [isGenerating, setIsGeneratingState] = useState(false);
	const [generatedPdfUri, setGeneratedPdfUriState] = useState<string | null>(
		null,
	);
	const [recentFiles, setRecentFilesState] = useState<RecentFile[]>([]);

	// Compute visibility flags based on state
	const showHeader = activeTab === "new" && newTabState !== "complete";
	const showTabBar = activeTab !== "new";
	const showToolbar = activeTab === "new" && newTabState === "editing";

	const setActiveTab = (tab: TabType) => {
		setActiveTabState(tab);
		// When switching to new tab, ensure we start at blank state
		if (tab === "new" && images.length === 0) {
			setNewTabStateState("blank");
		} else if (tab === "new" && images.length > 0) {
			setNewTabStateState("editing");
		}
	};

	const setNewTabState = (state: NewTabState) => {
		setNewTabStateState(state);
	};

	const setImages = (newImages: ImageData[]) => {
		setImagesState(newImages);
		// Update newTabState based on images
		if (activeTab === "new") {
			if (newImages.length === 0) {
				setNewTabStateState("blank");
			} else if (newTabState === "blank") {
				setNewTabStateState("editing");
			}
		}
	};

	const updateImage = (id: number, updates: Partial<ImageData>) => {
		setImagesState((prev) =>
			prev.map((img) => (img.id === id ? { ...img, ...updates } : img)),
		);
	};

	const deleteImage = (id: number) => {
		setImagesState((prev) => {
			const newImages = prev.filter((img) => img.id !== id);
			// If no images left, go back to blank state
			if (newImages.length === 0 && activeTab === "new") {
				setNewTabStateState("blank");
			}
			return newImages;
		});
	};

	const setPdfSettings = (settings: PDFSettings) => {
		setPdfSettingsState(settings);
	};

	const setGenerationProgress = (progress: number) => {
		setGenerationProgressState(progress);
	};

	const setIsGenerating = (generating: boolean) => {
		setIsGeneratingState(generating);
		if (generating) {
			setNewTabStateState("generating");
		}
	};

	const setGeneratedPdfUri = (uri: string | null) => {
		setGeneratedPdfUriState(uri);
		if (uri) {
			setNewTabStateState("complete");
			setIsGeneratingState(false);
		}
	};

	const addRecentFile = (file: RecentFile) => {
		setRecentFilesState((prev) => [file, ...prev]);
	};

	const deleteRecentFile = (id: string) => {
		setRecentFilesState((prev) => prev.filter((f) => f.id !== id));
	};

	const resetPdfState = () => {
		setImagesState([]);
		setNewTabStateState("blank");
		setGenerationProgressState(0);
		setIsGeneratingState(false);
		setGeneratedPdfUriState(null);
		setPdfSettingsState(initialPdfSettings);
		setActiveTabState("home");
	};

	const state: AppState = {
		activeTab,
		newTabState,
		images,
		pdfSettings,
		generationProgress,
		isGenerating,
		generatedPdfUri,
		recentFiles,
		showHeader,
		showTabBar,
		showToolbar,
	};

	const value: AppStateContextType = {
		state,
		setActiveTab,
		setNewTabState,
		setImages,
		updateImage,
		deleteImage,
		setPdfSettings,
		setGenerationProgress,
		setIsGenerating,
		setGeneratedPdfUri,
		addRecentFile,
		deleteRecentFile,
		resetPdfState,
	};

	return (
		<AppStateContext.Provider value={value}>
			{children}
		</AppStateContext.Provider>
	);
}

export function useAppState() {
	const context = useContext(AppStateContext);
	if (context === undefined) {
		throw new Error("useAppState must be used within an AppStateProvider");
	}
	return context;
}
