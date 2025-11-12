import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { getGlassStyles, SPACING, ThemeColors } from "../config/theme";
import { useTheme } from "../contexts/ThemeContext";

interface BottomToolbarProps {
	onRotate: () => void;
	onDelete: () => void;
	onPageUp: () => void;
	onPageDown: () => void;
	canPageUp: boolean;
	canPageDown: boolean;
}

export default function BottomToolbar({
	onRotate,
	onDelete,
	onPageUp,
	onPageDown,
	canPageUp,
	canPageDown,
}: BottomToolbarProps) {
	const { colors, spacing, glassStyles } = useTheme();

	const styles = createStyles(colors, spacing, glassStyles);

	return (
		<BlurView intensity={30} tint="dark" style={styles.container}>
			<View style={styles.toolbar}>
				{/* Rotate Button */}
				<TouchableOpacity
					style={styles.button}
					onPress={onRotate}
					activeOpacity={0.7}
				>
					<Ionicons name="sync" size={24} color={colors.text.primary} />
					<Text style={styles.buttonLabel}>Rotate</Text>
				</TouchableOpacity>

				{/* Delete Button */}
				<TouchableOpacity
					style={styles.button}
					onPress={onDelete}
					activeOpacity={0.7}
				>
					<Ionicons name="trash" size={24} color="#ff6b6b" />
					<Text style={[styles.buttonLabel, styles.buttonLabelDelete]}>
						Delete
					</Text>
				</TouchableOpacity>

				{/* Page Up Button */}
				<TouchableOpacity
					style={[styles.button, !canPageUp && styles.buttonDisabled]}
					onPress={onPageUp}
					activeOpacity={0.7}
					disabled={!canPageUp}
				>
					<Ionicons
						name="arrow-up"
						size={24}
						color={canPageUp ? colors.text.primary : colors.text.tertiary}
					/>
					<Text
						style={[
							styles.buttonLabel,
							!canPageUp && styles.buttonLabelDisabled,
						]}
					>
						Page Up
					</Text>
				</TouchableOpacity>

				{/* Page Down Button */}
				<TouchableOpacity
					style={[styles.button, !canPageDown && styles.buttonDisabled]}
					onPress={onPageDown}
					activeOpacity={0.7}
					disabled={!canPageDown}
				>
					<Ionicons
						name="arrow-down"
						size={24}
						color={canPageDown ? colors.text.primary : colors.text.tertiary}
					/>
					<Text
						style={[
							styles.buttonLabel,
							!canPageDown && styles.buttonLabelDisabled,
						]}
					>
						Page Down
					</Text>
				</TouchableOpacity>
			</View>
		</BlurView>
	);
}

function createStyles(
	colors: ThemeColors,
	spacing: typeof SPACING,
	glassStyles: ReturnType<typeof getGlassStyles>,
) {
	return StyleSheet.create({
		container: {
			...glassStyles.light,
			borderTopWidth: 1,
			borderTopColor: "rgba(255, 255, 255, 0.1)",
		},
		toolbar: {
			flexDirection: "row",
			paddingHorizontal: spacing.md,
			paddingVertical: spacing.md,
			paddingBottom: spacing.lg,
			justifyContent: "space-around",
		},
		button: {
			alignItems: "center",
			justifyContent: "center",
			paddingVertical: spacing.sm,
			paddingHorizontal: spacing.xs,
			minWidth: 70,
		},
		buttonDisabled: {
			opacity: 0.4,
		},
		buttonLabel: {
			fontSize: 12,
			color: colors.text.primary,
			marginTop: 4,
			fontWeight: "500",
		},
		buttonLabelDelete: {
			color: "#ff6b6b",
		},
		buttonLabelDisabled: {
			color: colors.text.tertiary,
		},
	});
}
