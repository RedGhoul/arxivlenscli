import {useEffect} from 'react';
import {useApp} from '../context/AppContext.js';

export function useTextInputFocus(active: boolean): void {
	const {registerTextInput} = useApp();

	useEffect(() => {
		if (!active) return;
		return registerTextInput();
	}, [active, registerTextInput]);
}
