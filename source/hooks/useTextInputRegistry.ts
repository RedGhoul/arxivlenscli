import {useState, useCallback} from 'react';

export interface TextInputRegistry {
	textInputActive: boolean;
	registerTextInput: () => () => void;
}

export function useTextInputRegistry(): TextInputRegistry {
	const [count, setCount] = useState(0);

	const registerTextInput = useCallback(() => {
		setCount(previous => previous + 1);
		let released = false;
		return () => {
			if (released) return;
			released = true;
			setCount(previous => Math.max(0, previous - 1));
		};
	}, []);

	return {textInputActive: count > 0, registerTextInput};
}
