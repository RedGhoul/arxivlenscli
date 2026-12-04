import {useInput} from 'ink';
import {useApp} from '../context/AppContext.js';

export function useScreenInput(handler: Parameters<typeof useInput>[0]) {
	const {showHelp} = useApp();
	useInput(handler, {isActive: !showHelp});
}
