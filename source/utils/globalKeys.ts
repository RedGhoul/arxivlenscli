export type GlobalKeyAction = 'quit' | 'help' | undefined;

export interface GlobalKeyState {
	textInputActive: boolean;
	showHelp: boolean;
}

export function getGlobalKeyAction(
	input: string,
	_key: {escape?: boolean},
	state: GlobalKeyState,
): GlobalKeyAction {
	if (state.textInputActive) {
		return undefined;
	}

	if (input.toLowerCase() === 'q') {
		return 'quit';
	}

	if (input === '?' && !state.showHelp) {
		return 'help';
	}

	return undefined;
}
