import { StyleSheet, View } from "react-native";
import { useAppState } from "../contexts/AppStateContext";
import BlankState from "./BlankState";
import CompletionState from "./CompletionState";
import EditingState from "./EditingState";
import GenerationState from "./GenerationState";

export default function NewPage() {
	const { state } = useAppState();

	const renderState = () => {
		switch (state.newTabState) {
			case "blank":
				return <BlankState />;
			case "editing":
				return <EditingState />;
			case "generating":
				return <GenerationState />;
			case "complete":
				return <CompletionState />;
			default:
				return <BlankState />;
		}
	};

	return <View style={styles.container}>{renderState()}</View>;
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
});
