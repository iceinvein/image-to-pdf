import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { useAppState } from "../contexts/AppStateContext";
import { useTheme } from "../contexts/ThemeContext";
import Header from "./Header";
import HomePage from "./HomePage";
import NewPage from "./NewPage";
import SettingsPage from "./SettingsPage";
import TabBar from "./TabBar";

export default function TabNavigator() {
	const { state } = useAppState();
	const { colors } = useTheme();

	const renderActivePage = () => {
		switch (state.activeTab) {
			case "home":
				return <HomePage />;
			case "new":
				return <NewPage />;
			case "settings":
				return <SettingsPage />;
			default:
				return <HomePage />;
		}
	};

	return (
		<LinearGradient
			colors={[
				colors.background.primary,
				colors.background.secondary,
				colors.background.tertiary,
			]}
			style={styles.container}
		>
			{/* Header - visible only during PDF state */}
			{state.showHeader && <Header />}

			{/* Active Page */}
			<View style={styles.pageContainer}>{renderActivePage()}</View>

			{/* Tab Bar - visible only on Home & Settings */}
			{state.showTabBar && <TabBar />}
		</LinearGradient>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	pageContainer: {
		flex: 1,
	},
});
