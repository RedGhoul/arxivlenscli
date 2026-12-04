import React, {useState} from 'react';
import {Box, Text} from 'ink';
import TextInput from 'ink-text-input';
import SelectInput from 'ink-select-input';
import {useApp} from '../../context/AppContext.js';
import {useScreenInput} from '../../hooks/useScreenInput.js';
import {Header} from '../common/Header.js';
import {Footer} from '../common/Footer.js';
import {Frame} from '../common/Frame.js';
import {useNavigation} from '../../hooks/useNavigation.js';
import {usePageSize} from '../../hooks/usePageSize.js';
import {DATE_PRESETS} from '../../utils/constants.js';
import {getPresetDate, getApiDateString} from '../../utils/formatting.js';
import {useTheme} from '../../theme/index.js';
import {useTextInputFocus} from '../../hooks/useTextInputFocus.js';

type Mode = 'preset' | 'custom';

export function DateBrowser() {
	const {showHelp} = useApp();
	const {navigate, goBack} = useNavigation();
	const {colors, symbols} = useTheme();
	const pageSize = usePageSize();

	const [mode, setMode] = useState<Mode>('preset');
	const [customDate, setCustomDate] = useState(getApiDateString(new Date()));

	useTextInputFocus(mode === 'custom');

	const loadPapersForDate = (date: string) => {
		navigate('date-papers', {date, pageSize, title: `Papers from ${date}`});
	};

	const handlePresetSelect = (item: {value: string}) => {
		if (item.value === 'custom') {
			setMode('custom');
			return;
		}

		const date = getPresetDate(item.value);
		loadPapersForDate(date);
	};

	useScreenInput((input, key) => {
		if (key.escape) {
			if (mode === 'custom') {
				setMode('preset');
			} else {
				goBack();
			}

			return;
		}

		if (input === 'q' && mode !== 'custom') {
			goBack();
		}

		if (key.return && mode === 'custom') {
			if (/^\d{4}-\d{2}-\d{2}$/.test(customDate)) {
				loadPapersForDate(customDate);
			}
		}
	});

	return (
		<Box flexDirection="column">
			<Header subtitle="Browse papers by date" showLogo={false} compact />

			{mode === 'preset' ? (
				<Frame title="SELECT DATE" width={50}>
					<Box flexDirection="column" paddingY={1}>
						<Box marginBottom={1}>
							<Text color={colors.muted}>
								{symbols.prompt} Select a date option:
							</Text>
						</Box>
						<SelectInput
							isFocused={!showHelp}
							items={DATE_PRESETS.map(p => ({label: p.label, value: p.value}))}
							onSelect={handlePresetSelect}
						/>
					</Box>
				</Frame>
			) : (
				<Frame title="CUSTOM DATE" width={50}>
					<Box flexDirection="column" paddingY={1}>
						<Box marginBottom={1}>
							<Text color={colors.foreground}>
								{symbols.prompt} Enter date (YYYY-MM-DD):
							</Text>
						</Box>
						<Box marginLeft={2}>
							<TextInput
								focus={!showHelp}
								value={customDate}
								onChange={setCustomDate}
								placeholder="2024-12-20"
							/>
						</Box>
						<Box marginTop={1}>
							<Text color={colors.muted}>
								Press ENTER to search, ESC to go back
							</Text>
						</Box>
					</Box>
				</Frame>
			)}

			<Footer
				hints={mode === 'custom' ? [{key: 'ENTER', action: 'Search'}] : []}
			/>
		</Box>
	);
}
