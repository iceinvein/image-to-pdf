import { useCallback, useState } from "react";

interface UseUndoRedoReturn<T> {
	state: T;
	setState: (newState: T | ((prevState: T) => T)) => void;
	undo: () => void;
	redo: () => void;
	canUndo: boolean;
	canRedo: boolean;
	clearHistory: () => void;
}

/**
 * Custom hook for undo/redo functionality
 * @param initialState - Initial state value
 * @returns Object with state, setState, undo, redo, canUndo, canRedo, clearHistory
 */
export function useUndoRedo<T>(initialState: T): UseUndoRedoReturn<T> {
	const [history, setHistory] = useState<T[]>([initialState]);
	const [currentIndex, setCurrentIndex] = useState<number>(0);

	const state = history[currentIndex];

	const setState = useCallback(
		(newState: T | ((prevState: T) => T)) => {
			setHistory((prev) => {
				// Remove any future history when making a new change
				const newHistory = prev.slice(0, currentIndex + 1);
				// Add new state
				newHistory.push(
					typeof newState === "function"
						? (newState as (prevState: T) => T)(prev[currentIndex])
						: newState,
				);
				// Limit history to 50 states to prevent memory issues
				if (newHistory.length > 50) {
					newHistory.shift();
					setCurrentIndex(currentIndex);
				} else {
					setCurrentIndex(currentIndex + 1);
				}
				return newHistory;
			});
		},
		[currentIndex],
	);

	const undo = useCallback(() => {
		if (currentIndex > 0) {
			setCurrentIndex(currentIndex - 1);
		}
	}, [currentIndex]);

	const redo = useCallback(() => {
		if (currentIndex < history.length - 1) {
			setCurrentIndex(currentIndex + 1);
		}
	}, [currentIndex, history.length]);

	const canUndo = currentIndex > 0;
	const canRedo = currentIndex < history.length - 1;

	const clearHistory = useCallback(() => {
		setHistory([state]);
		setCurrentIndex(0);
	}, [state]);

	return {
		state,
		setState,
		undo,
		redo,
		canUndo,
		canRedo,
		clearHistory,
	};
}
