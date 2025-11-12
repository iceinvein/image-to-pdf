import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { getGlassStyles, SPACING, ThemeColors } from "../config/theme";
import { type TabType, useAppState } from "../contexts/AppStateContext";
import { useTheme } from "../contexts/ThemeContext";

export default function TabBar() {
	const { state, setActiveTab } = useAppState();
	const { colors, spacing, glassStyles } = useTheme();

	const tabs: {
		id: TabType;
		icon: keyof typeof Ionicons.glyphMap;
		label: string;
	}[] = [
		{ id: "home", icon: "home", label: "Home" },
		{ id: "new", icon: "add-circle", label: "New" },
		{ id: "settings", icon: "settings", label: "Settings" },
	];

	const handleTabPress = (tabId: TabType) => {
		if (!state.isGenerating) {
			setActiveTab(tabId);
		}
	};

	const styles = createStyles(colors, spacing, glassStyles);

	return (
		<BlurView intensity={30} tint="dark" style={styles.container}>
			<View style={styles.tabsContainer}>
				{tabs.map((tab, _index) => {
					const isActive = state.activeTab === tab.id;
					const isNew = tab.id === "new";

					return (
						<TouchableOpacity
							key={tab.id}
							style={[
								styles.tab,
								isNew && styles.tabNew,
								isActive && styles.tabActive,
							]}
							onPress={() => handleTabPress(tab.id)}
							activeOpacity={0.7}
							disabled={state.isGenerating}
						>
							<View
								style={[
									styles.iconContainer,
									isNew && styles.iconContainerNew,
									isActive && isNew && styles.iconContainerNewActive,
								]}
							>
								<Ionicons
									name={
										isActive
											? tab.icon
											: (`${tab.icon}-outline` as keyof typeof Ionicons.glyphMap)
									}
									size={isNew ? 28 : 24}
									color={
										isActive
											? isNew
												? "#fff"
												: colors.primary.start
											: colors.text.tertiary
									}
								/>
							</View>
							<Text
								style={[
									styles.label,
									isActive && styles.labelActive,
									isNew && styles.labelNew,
								]}
							>
								{tab.label}
							</Text>
						</TouchableOpacity>
					);
				})}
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
		tabsContainer: {
			flexDirection: "row",
			paddingHorizontal: spacing.md,
			paddingVertical: spacing.sm,
			paddingBottom: spacing.md,
		},
		tab: {
			flex: 1,
			alignItems: "center",
			justifyContent: "center",
			paddingVertical: spacing.sm,
		},
		tabNew: {
			// Slightly elevated/lifted appearance
			transform: [{ translateY: -8 }],
		},
		tabActive: {
			// Active state styling
		},
		iconContainer: {
			marginBottom: 4,
		},
		iconContainerNew: {
			backgroundColor: colors.primary.start,
			borderRadius: 50,
			width: 56,
			height: 56,
			alignItems: "center",
			justifyContent: "center",
			shadowColor: colors.primary.start,
			shadowOffset: { width: 0, height: 4 },
			shadowOpacity: 0.3,
			shadowRadius: 8,
			elevation: 8,
		},
		iconContainerNewActive: {
			backgroundColor: colors.secondary.start,
		},
		label: {
			fontSize: 12,
			color: colors.text.tertiary,
			marginTop: 4,
		},
		labelActive: {
			color: colors.primary.start,
			fontWeight: "600",
		},
		labelNew: {
			marginTop: 8,
		},
	});
}
