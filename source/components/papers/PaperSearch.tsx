import React, {useState, useEffect} from 'react';
import {Box, Text, useInput} from 'ink';
import TextInput from 'ink-text-input';
import SelectInput from 'ink-select-input';
import {Header} from '../common/Header.js';
import {Footer} from '../common/Footer.js';
import {Frame} from '../common/Frame.js';
import {Spinner} from '../common/Spinner.js';
import {ErrorMessage} from '../common/ErrorMessage.js';
import {useNavigation} from '../../hooks/useNavigation.js';
import {usePaperSearch} from '../../hooks/usePapers.js';
import {usePageSize} from '../../hooks/usePageSize.js';
import {useApp} from '../../context/AppContext.js';
import {SORT_OPTIONS} from '../../utils/constants.js';
import {useTheme} from '../../theme/index.js';
import {useSearchHistory} from '../../hooks/useSearchHistory.js';
import {useTextInputFocus} from '../../hooks/useTextInputFocus.js';
import {SearchSuggestions} from './SearchSuggestions.js';

type FocusField = 'query' | 'sort' | 'recent' | 'cited' | 'submit';

export function PaperSearch() {
	const {navigate, goBack} = useNavigation();
	const {search, loading, error} = usePaperSearch();
	const {setLastSearchParams, setPapersList} = useApp();
	const {colors, symbols} = useTheme();
	const pageSize = usePageSize();

	const [query, setQuery] = useState('');
	const [sortBy, setSortBy] = useState<'relevance' | 'date' | 'citations'>(
		'relevance',
	);
	const [prioritizeRecent, setPrioritizeRecent] = useState(false);
	const [prioritizeCited, setPrioritizeCited] = useState(false);

	const [focusField, setFocusField] = useState<FocusField>('query');
	const [showSortDropdown, setShowSortDropdown] = useState(false);

	const {addToHistory, getMatches} = useSearchHistory();
	const [suggestions, setSuggestions] = useState<string[]>([]);
	const [suggestionIndex, setSuggestionIndex] = useState(0);
	const [showSuggestions, setShowSuggestions] = useState(false);

	useTextInputFocus(focusField === 'query' && !loading);

	useEffect(() => {
		if (focusField !== 'query') {
			setShowSuggestions(false);
		}
	}, [focusField]);

	const handleQueryChange = (value: string) => {
		setQuery(value);
		if (value.trim().length > 0 && focusField === 'query') {
			const matches = getMatches(value);
			setSuggestions(matches);
			setShowSuggestions(matches.length > 0);
			setSuggestionIndex(0);
		} else {
			setSuggestions([]);
			setShowSuggestions(false);
		}
	};

	const handleSearch = async () => {
		if (!query.trim()) return;
		setShowSuggestions(false);
		addToHistory(query.trim());

		const params = {
			query: query.trim(),
			rankBy: sortBy,
			prioritizeRecent,
			prioritizeCited,
			page: 1,
			pageSize,
		};

		const result = await search(params);
		if (result) {
			setLastSearchParams(params);
			setPapersList(result.papers);
			navigate('search-results', {
				title: `Search: "${query.trim()}"`,
				source: 'search',
				searchParams: params,
				totalCount: result.totalCount,
				page: result.page,
				totalPages: result.totalPages,
				hasNext: result.hasNextPage,
				hasPrev: result.hasPreviousPage,
				pageSize,
			});
		}
	};

	useInput((input, key) => {
		if (showSortDropdown) {
			if (key.escape) {
				setShowSortDropdown(false);
			}

			return;
		}

		// Dismiss suggestions on Escape without going back
		if (showSuggestions && key.escape) {
			setShowSuggestions(false);
			return;
		}

		if (key.escape) {
			goBack();
			return;
		}

		if (input === 'q' && focusField !== 'query') {
			goBack();
			return;
		}

		// Suggestion navigation when visible and query field focused
		if (showSuggestions && focusField === 'query') {
			if (key.downArrow) {
				setSuggestionIndex(prev => Math.min(suggestions.length - 1, prev + 1));
				return;
			}

			if (key.upArrow) {
				if (suggestionIndex > 0) {
					setSuggestionIndex(prev => prev - 1);
				}

				return;
			}

			if (key.return) {
				const selected = suggestions[suggestionIndex];
				if (selected) {
					setQuery(selected);
					setShowSuggestions(false);
					setSuggestions([]);
					return;
				}

				// No valid suggestion selected — fall through to normal search
			}
		}

		// Tab always moves to next field and dismisses suggestions
		if (key.tab) {
			setShowSuggestions(false);
			const fields: FocusField[] = [
				'query',
				'sort',
				'recent',
				'cited',
				'submit',
			];
			const currentIdx = fields.indexOf(focusField);
			const nextIdx = (currentIdx + 1) % fields.length;
			const nextField = fields[nextIdx];
			if (nextField) setFocusField(nextField);
			return;
		}

		if (key.downArrow && focusField !== 'query') {
			const fields: FocusField[] = [
				'query',
				'sort',
				'recent',
				'cited',
				'submit',
			];
			const currentIdx = fields.indexOf(focusField);
			const nextIdx = (currentIdx + 1) % fields.length;
			const nextField = fields[nextIdx];
			if (nextField) setFocusField(nextField);
		}

		if (key.upArrow && focusField !== 'query') {
			const fields: FocusField[] = [
				'query',
				'sort',
				'recent',
				'cited',
				'submit',
			];
			const currentIdx = fields.indexOf(focusField);
			const prevIdx = currentIdx === 0 ? fields.length - 1 : currentIdx - 1;
			const prevField = fields[prevIdx];
			if (prevField) setFocusField(prevField);
		}

		if (key.return) {
			if (focusField === 'query' && query.trim()) {
				handleSearch();
			} else if (focusField === 'sort') {
				setShowSortDropdown(true);
			} else if (focusField === 'recent') {
				setPrioritizeRecent(!prioritizeRecent);
			} else if (focusField === 'cited') {
				setPrioritizeCited(!prioritizeCited);
			} else if (focusField === 'submit') {
				handleSearch();
			}
		}

		if (input === ' ' && (focusField === 'recent' || focusField === 'cited')) {
			if (focusField === 'recent') setPrioritizeRecent(!prioritizeRecent);
			if (focusField === 'cited') setPrioritizeCited(!prioritizeCited);
		}
	});

	if (loading) {
		return (
			<Box flexDirection="column">
				<Header subtitle="Searching papers..." showLogo={false} compact />
				<Spinner message="Searching..." />
			</Box>
		);
	}

	return (
		<Box flexDirection="column">
			<Header subtitle="Search for academic papers" showLogo={false} compact />

			{error && <ErrorMessage message={error} />}

			<Frame title="SEARCH PARAMETERS" width={60}>
				<Box flexDirection="column" paddingY={1}>
					<Box marginBottom={1}>
						<Text
							color={
								focusField === 'query' ? colors.primary : colors.foreground
							}
						>
							{symbols.prompt} Query:{' '}
						</Text>
						<TextInput
							value={query}
							onChange={handleQueryChange}
							onSubmit={handleSearch}
							focus={focusField === 'query'}
							placeholder="Enter search terms..."
						/>
					</Box>

					<SearchSuggestions
						suggestions={suggestions}
						selectedIndex={suggestionIndex}
						visible={showSuggestions}
					/>

					<Box marginBottom={1}>
						<Text
							color={focusField === 'sort' ? colors.primary : colors.foreground}
						>
							{symbols.prompt} Sort by:{' '}
							<Text color={colors.secondary}>
								{SORT_OPTIONS.find(s => s.value === sortBy)?.label}
							</Text>
							{focusField === 'sort' && (
								<Text color={colors.muted}> [ENTER to change]</Text>
							)}
						</Text>
					</Box>

					{showSortDropdown && (
						<Box marginLeft={4} marginBottom={1}>
							<SelectInput
								items={SORT_OPTIONS.map(o => ({
									label: o.label,
									value: o.value,
								}))}
								onSelect={item => {
									setSortBy(item.value as typeof sortBy);
									setShowSortDropdown(false);
								}}
							/>
						</Box>
					)}

					<Box marginBottom={1}>
						<Text
							color={
								focusField === 'recent' ? colors.primary : colors.foreground
							}
						>
							<Text color={prioritizeRecent ? colors.success : colors.muted}>
								[{prioritizeRecent ? symbols.checkmark : ' '}]
							</Text>{' '}
							Prioritize Recent
						</Text>
					</Box>

					<Box marginBottom={1}>
						<Text
							color={
								focusField === 'cited' ? colors.primary : colors.foreground
							}
						>
							<Text color={prioritizeCited ? colors.success : colors.muted}>
								[{prioritizeCited ? symbols.checkmark : ' '}]
							</Text>{' '}
							Prioritize Highly Cited
						</Text>
					</Box>

					<Box>
						<Text
							color={
								focusField === 'submit' ? colors.heading : colors.foreground
							}
							backgroundColor={
								focusField === 'submit' ? colors.primary : undefined
							}
							bold={focusField === 'submit'}
						>
							{' '}
							{symbols.arrow} SEARCH{' '}
						</Text>
					</Box>
				</Box>
			</Frame>

			<Footer
				hints={[
					{key: 'TAB', action: 'Next field'},
					{key: 'ENTER', action: 'Select/Submit'},
				]}
			/>
		</Box>
	);
}
