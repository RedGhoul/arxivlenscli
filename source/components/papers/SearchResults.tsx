import React, {useCallback} from 'react';
import {Box, Text} from 'ink';
import {Header} from '../common/Header.js';
import {Footer} from '../common/Footer.js';
import {Pagination} from '../common/Pagination.js';
import {Spinner} from '../common/Spinner.js';
import {ErrorMessage} from '../common/ErrorMessage.js';
import {PaperListItem} from './PaperListItem.js';
import {useNavigation} from '../../hooks/useNavigation.js';
import {usePaperSearch} from '../../hooks/usePapers.js';
import {useApp} from '../../context/AppContext.js';
import {useTheme} from '../../theme/index.js';
import {usePaperListNavigation} from '../../hooks/usePaperListNavigation.js';
import type {
	PaperSearchResponse,
	SearchParams,
	PaperListItem as PaperListItemType,
} from '../../api/types.js';

export function SearchResults() {
	const {params, navigate, goBack} = useNavigation();
	const {setSelectedPaper} = useApp();
	const {search, loading, error} = usePaperSearch();
	const {colors} = useTheme();

	const title = (params['title'] as string) || 'Papers';
	const searchParams = params['searchParams'] as SearchParams;
	const {
		papers,
		page,
		totalPages,
		totalCount,
		hasNextPage: hasNext,
		hasPreviousPage: hasPrev,
	} = params['result'] as PaperSearchResponse;

	const handleSelectPaper = useCallback(
		(paper: PaperListItemType) => {
			setSelectedPaper(paper);
			navigate('paper-detail', {
				paperId: paper.genSlug,
			});
		},
		[setSelectedPaper, navigate],
	);

	const changePage = async (page: number) => {
		const result = await search({...searchParams, page});
		if (result) {
			navigate('search-results', {...params, result});
		}
	};

	const handleDownload = useCallback(
		(selectedPapers: PaperListItemType[]) => {
			navigate('download-manager', {
				papers: selectedPapers,
			});
		},
		[navigate],
	);

	const {selectedIndex, selectedForDownload} = usePaperListNavigation({
		papers,
		loading,
		page,
		hasNext,
		hasPrev,
		onSelectPaper: handleSelectPaper,
		onPreviousPage: () => changePage(page - 1),
		onNextPage: () => changePage(page + 1),
		onGoBack: goBack,
		onDownload: handleDownload,
		enableDownloadSelection: true,
	});

	if (loading) {
		return (
			<Box flexDirection="column">
				<Header subtitle={title} showLogo={false} compact />
				<Spinner message="Loading papers..." />
			</Box>
		);
	}

	if (error) {
		return (
			<Box flexDirection="column">
				<Header subtitle={title} showLogo={false} compact />
				<ErrorMessage message={error} />
				<Footer hints={[]} />
			</Box>
		);
	}

	return (
		<Box flexDirection="column">
			<Header
				subtitle={`${title} (${totalCount} results)`}
				showLogo={false}
				compact
			/>

			{papers.length === 0 ? (
				<Text color={colors.muted}>No papers found.</Text>
			) : (
				<Box flexDirection="column">
					{papers.map((paper, index) => (
						<PaperListItem
							key={paper.paperId}
							paper={paper}
							isSelected={index === selectedIndex}
							index={index}
							isSelectedForDownload={selectedForDownload.has(paper.paperId)}
						/>
					))}
				</Box>
			)}

			<Pagination
				currentPage={page}
				totalPages={totalPages}
				hasNext={hasNext}
				hasPrev={hasPrev}
			/>

			<Footer
				hints={[
					{key: '\u2191\u2193', action: 'Navigate'},
					{key: 'ENTER', action: 'View'},
				]}
			/>
		</Box>
	);
}
