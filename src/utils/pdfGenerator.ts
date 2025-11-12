import * as FileSystem from "expo-file-system/legacy";
import { StorageAccessFramework } from "expo-file-system/legacy";
import { Directory, File } from "expo-file-system/next";
import * as ImageManipulator from "expo-image-manipulator";
import { PDFDocument, type PDFImage, rgb, StandardFonts } from "pdf-lib";
import { Image, Platform } from "react-native";

export interface ImageData {
	id: number;
	uri: string;
	width: number;
	height: number;
	rotation: number;
	cropData: {
		originX: number;
		originY: number;
		width: number;
		height: number;
	} | null;
	annotations: TextAnnotation[];
}

export interface TextAnnotation {
	id: number;
	text: string;
	x: number;
	y: number;
	fontSize: number;
	color: string;
	fontWeight: "normal" | "bold";
	fontStyle: "normal" | "italic";
}

export interface PDFSettings {
	pageSize: "A4" | "Letter" | "Legal" | "Custom";
	customWidth: number;
	customHeight: number;
	compression: number;
}

interface PageSize {
	width: number;
	height: number;
}

/**
 * Generate a PDF from an array of images
 * @param images - Array of image objects with uri, rotation, and cropData
 * @param settings - PDF settings (pageSize, customWidth, customHeight, compression)
 * @param filename - Optional custom filename (without .pdf extension)
 * @param saveFolder - Optional custom save folder Directory (defaults to Downloads on Android, Documents on iOS)
 * @returns URI of the generated PDF file
 */
export async function generatePDF(
	images: ImageData[],
	settings: PDFSettings = {
		pageSize: "A4",
		customWidth: 210,
		customHeight: 297,
		compression: 0.8,
	},
	filename?: string,
	saveFolder?: Directory,
): Promise<string> {
	const {
		pageSize = "A4",
		customWidth = 210,
		customHeight = 297,
		compression = 0.8,
	} = settings;
	// Define page sizes in mm
	const PAGE_SIZES: Record<string, PageSize> = {
		A4: { width: 210, height: 297 },
		Letter: { width: 216, height: 279 },
		Legal: { width: 216, height: 356 },
		Custom: { width: customWidth, height: customHeight },
	};

	const pageDimensions: PageSize = PAGE_SIZES[pageSize] || PAGE_SIZES.A4;

	try {
		// Process each image (rotate, crop, and normalize format)
		// ALWAYS process through ImageManipulator to ensure JPEG format
		// This handles unsupported formats like WebP, HEIC, GIF, BMP, etc.
		const processedImages = await Promise.all(
			images.map(async (image) => {
				const manipulatorActions = [];

				// Add rotation if needed
				if (image.rotation !== 0) {
					manipulatorActions.push({
						rotate: image.rotation,
					});
				}

				// Add crop if needed
				if (image.cropData) {
					manipulatorActions.push({
						crop: {
							originX: image.cropData.originX,
							originY: image.cropData.originY,
							width: image.cropData.width,
							height: image.cropData.height,
						},
					});
				}

				// Always process through ImageManipulator to normalize format to JPEG
				// This ensures pdf-lib can embed the image (only supports JPEG/PNG)
				const result = await ImageManipulator.manipulateAsync(
					image.uri,
					manipulatorActions,
					{ compress: compression, format: ImageManipulator.SaveFormat.JPEG },
				);
				return result.uri;
			}),
		);

		// Create PDF document
		const pdfDoc = await PDFDocument.create();
		const pdfWidth = pageDimensions.width * 2.83465; // Convert mm to points
		const pdfHeight = pageDimensions.height * 2.83465;

		// Embed fonts for text annotations
		const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
		const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
		const helveticaOblique = await pdfDoc.embedFont(
			StandardFonts.HelveticaOblique,
		);
		const helveticaBoldOblique = await pdfDoc.embedFont(
			StandardFonts.HelveticaBoldOblique,
		);

		// Add each image as a page
		for (let i = 0; i < processedImages.length; i++) {
			const imageUri = processedImages[i];
			const originalImage = images[i];

			// Read image as base64
			const base64 = await FileSystem.readAsStringAsync(imageUri, {
				encoding: FileSystem.EncodingType.Base64,
			});

			// All images are now JPEG format (normalized by ImageManipulator)
			// Embed with error handling
			let image: PDFImage;
			try {
				image = await pdfDoc.embedJpg(base64);
			} catch (embedError) {
				console.error(`Failed to embed image ${i + 1}:`, embedError);
				throw new Error(
					`Failed to process image ${i + 1}. The image may be corrupted.`,
				);
			}

			const { width: imgWidth, height: imgHeight } = image.scale(1);

			// Calculate dimensions to fit page with margin
			const margin = 10 * 2.83465; // 10mm margin in points
			const maxWidth = pdfWidth - 2 * margin;
			const maxHeight = pdfHeight - 2 * margin;

			const imgRatio = imgWidth / imgHeight;

			// Calculate scaled dimensions
			let finalWidth = maxWidth;
			let finalHeight = maxWidth / imgRatio;

			if (finalHeight > maxHeight) {
				finalHeight = maxHeight;
				finalWidth = maxHeight * imgRatio;
			}

			// Center the image on the page
			const x = (pdfWidth - finalWidth) / 2;
			const y = (pdfHeight - finalHeight) / 2;

			// Add page
			const page = pdfDoc.addPage([pdfWidth, pdfHeight]);

			// Draw image
			page.drawImage(image, {
				x,
				y,
				width: finalWidth,
				height: finalHeight,
			});

			// Add text annotations if any
			if (originalImage.annotations && originalImage.annotations.length > 0) {
				// Calculate scale factor from screen to PDF
				const scaleX = finalWidth / originalImage.width;
				const scaleY = finalHeight / originalImage.height;

				originalImage.annotations.forEach((annotation) => {
					// Convert screen coordinates to PDF coordinates
					const textX = x + annotation.x * scaleX;
					// PDF coordinates are from bottom-left, so we need to flip Y
					const textY = pdfHeight - (y + annotation.y * scaleY);

					// Convert font size from screen to PDF
					const pdfFontSize = annotation.fontSize * 0.75;

					// Select font based on style
					let font = helveticaFont;
					if (
						annotation.fontWeight === "bold" &&
						annotation.fontStyle === "italic"
					) {
						font = helveticaBoldOblique;
					} else if (annotation.fontWeight === "bold") {
						font = helveticaBold;
					} else if (annotation.fontStyle === "italic") {
						font = helveticaOblique;
					}

					// Parse color (assuming hex format like #RRGGBB)
					const hexColor = annotation.color.replace("#", "");
					const r = parseInt(hexColor.substring(0, 2), 16) / 255;
					const g = parseInt(hexColor.substring(2, 4), 16) / 255;
					const b = parseInt(hexColor.substring(4, 6), 16) / 255;

					// Draw text
					page.drawText(annotation.text, {
						x: textX,
						y: textY,
						size: pdfFontSize,
						font,
						color: rgb(r, g, b),
					});
				});
			}
		}

		// Save PDF
		const pdfBytes = await pdfDoc.save();

		// Use custom filename or generate default
		const pdfFilename = filename
			? `${filename}.pdf`
			: `image-to-pdf-${Date.now()}.pdf`;

		// Determine save location
		let targetFolder: Directory;

		if (!saveFolder) {
			// On iOS, use the app's document directory as default
			if (Platform.OS === "ios") {
				const documentsDir = FileSystem.documentDirectory;
				if (!documentsDir) {
					throw new Error("Could not access document directory.");
				}
				targetFolder = new Directory(documentsDir);
			} else {
				// On Android, require folder selection
				throw new Error(
					"No save folder selected. Please select a save folder in Settings.",
				);
			}
		} else {
			targetFolder = saveFolder;
		}

		// Check if this is a SAF URI (content:// scheme)
		const isSAFUri = targetFolder.uri.startsWith("content://");

		if (isSAFUri) {
			// Use Storage Access Framework for content:// URIs
			const base64 = btoa(
				Array.from(pdfBytes)
					.map((byte) => String.fromCharCode(byte))
					.join(""),
			);

			const fileUri = await StorageAccessFramework.createFileAsync(
				targetFolder.uri,
				pdfFilename,
				"application/pdf",
			);

			await FileSystem.writeAsStringAsync(fileUri, base64, {
				encoding: FileSystem.EncodingType.Base64,
			});

			return fileUri;
		} else {
			// Use regular file system for file:// URIs
			// Ensure the directory exists
			if (!targetFolder.exists) {
				targetFolder.create();
			}

			// Create and write the PDF file
			const pdfFile = new File(targetFolder, pdfFilename);
			pdfFile.write(pdfBytes);

			return pdfFile.uri;
		}
	} catch (error) {
		console.error("PDF generation error:", error);
		throw error;
	}
}

/**
 * Get image dimensions from URI
 * @param uri - Image URI
 * @returns Promise with width and height
 */
export async function getImageDimensions(
	uri: string,
): Promise<{ width: number; height: number }> {
	return new Promise((resolve, reject) => {
		Image.getSize(
			uri,
			(width: number, height: number) => resolve({ width, height }),
			(error: Error) => reject(error),
		);
	});
}
