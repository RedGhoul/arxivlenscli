import {renderHook, act} from '@testing-library/react';
import {
	useTextInputRegistry,
	type TextInputRegistry,
} from '../../../source/hooks/useTextInputRegistry.js';
import {useTextInputFocus} from '../../../source/hooks/useTextInputFocus.js';
import {getGlobalKeyAction} from '../../../source/utils/globalKeys.js';

let currentRegistry: TextInputRegistry | undefined;
jest.mock('../../../source/context/AppContext.js', () => ({
	useApp: () => currentRegistry,
}));

function useScreen(active: boolean) {
	const registry = useTextInputRegistry();
	currentRegistry = registry;
	useTextInputFocus(active);
	return registry;
}

const idle = {textInputActive: false, showHelp: false};
const typing = {...idle, textInputActive: true};

describe('getGlobalKeyAction', () => {
	it('quits on q and Q when no text input is focused', () => {
		expect(getGlobalKeyAction('q', {}, idle)).toBe('quit');
		expect(getGlobalKeyAction('Q', {}, idle)).toBe('quit');
	});

	it('does not quit while typing "quantum" into a focused text input', () => {
		for (const ch of 'quantum') {
			expect(getGlobalKeyAction(ch, {}, typing)).toBeUndefined();
		}

		expect(getGlobalKeyAction('Q', {}, typing)).toBeUndefined();
	});

	it('opens help on ? only when no text input is focused', () => {
		expect(getGlobalKeyAction('?', {}, idle)).toBe('help');
		expect(getGlobalKeyAction('?', {}, typing)).toBeUndefined();
		expect(
			getGlobalKeyAction('?', {}, {...idle, showHelp: true}),
		).toBeUndefined();
	});

	it('leaves Esc to the individual screens so one press goes back once', () => {
		expect(getGlobalKeyAction('', {escape: true}, idle)).toBeUndefined();
		expect(getGlobalKeyAction('', {escape: true}, typing)).toBeUndefined();
	});
});

describe('useTextInputFocus', () => {
	afterEach(() => {
		currentRegistry = undefined;
	});

	it('suspends q while the field is focused and restores it on blur', () => {
		const {result, rerender} = renderHook(
			({active}: {active: boolean}) => useScreen(active),
			{initialProps: {active: true}},
		);

		expect(result.current.textInputActive).toBe(true);
		expect(
			getGlobalKeyAction('q', {}, {...idle, ...result.current}),
		).toBeUndefined();

		rerender({active: false});
		expect(result.current.textInputActive).toBe(false);
		expect(getGlobalKeyAction('q', {}, {...idle, ...result.current})).toBe(
			'quit',
		);

		rerender({active: true});
		expect(result.current.textInputActive).toBe(true);
	});

	it('releases its registration when the screen unmounts', () => {
		const release = jest.fn();
		const registerTextInput = jest.fn(() => release);
		currentRegistry = {textInputActive: false, registerTextInput};

		const {unmount} = renderHook(() => {
			useTextInputFocus(true);
		});
		expect(registerTextInput).toHaveBeenCalledTimes(1);
		expect(release).not.toHaveBeenCalled();

		unmount();
		expect(release).toHaveBeenCalledTimes(1);
	});

	it('does not register when inactive', () => {
		const registerTextInput = jest.fn(() => jest.fn());
		currentRegistry = {textInputActive: false, registerTextInput};

		renderHook(() => {
			useTextInputFocus(false);
		});
		expect(registerTextInput).not.toHaveBeenCalled();
	});
});

describe('useTextInputRegistry', () => {
	it('stays active until every registration is released', () => {
		const {result} = renderHook(() => useTextInputRegistry());
		let releaseA: () => void = () => undefined;
		let releaseB: () => void = () => undefined;

		act(() => {
			releaseA = result.current.registerTextInput();
			releaseB = result.current.registerTextInput();
		});
		expect(result.current.textInputActive).toBe(true);

		act(() => {
			releaseA();
			releaseA(); // A double release must not over-decrement
		});
		expect(result.current.textInputActive).toBe(true);

		act(() => {
			releaseB();
		});
		expect(result.current.textInputActive).toBe(false);
	});
});
