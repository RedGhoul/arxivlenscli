import React, {useEffect, useCallback} from 'react';
import {Box, Text} from 'ink';
import {Header} from '../common/Header.js';
import {Footer} from '../common/Footer.js';
import {Pagination} from '../common/Pagination.js';
import {Spinner} from '../common/Spinner.js';
import {ErrorMessage} from '../common/ErrorMessage.js';
import {PaperListItem} from './PaperListItem.js';
import {useNavigation} from '../../hooks/useNavigation.js';
import {usePapersByDate} from '../../hooks/usePapers.js';
import {useApp} from '../../context/AppContext.js';
import {useTheme} from '../../theme/index.js';
import {usePaperListNavigation} from '../../hooks/usePaperListNavigation.js';
import type {PaperListItem as PaperListItemType} from '../../api/types.js';

export function DatePapers() {
	const {params, navigate, goBack} = useNavigation();
	const {setSelectedPaper} = useApp();
	const {fetchByDate, data, loading, error} = usePapersByDate();
	const {colors} = useTheme();

	const page = (params['page'] as number) || 1;
	const papers = data?.papers ?? [];
	const totalCount = data?.totalCount ?? 0;
	const totalPages = data?.totalPages ?? 1;
	const hasNext = data?.hasNextPage ?? false;
	const hasPrev = data?.hasPreviousPage ?? false;
	const title = (params['title'] as string) || 'Papers';
	const date = params['date'] as string;
	const pageSize = (params['pageSize'] as number) || 20;

	useEffect(() => {
		void fetchByDate(date, page, pageSize);
	}, [page, date, pageSize, fetchByDate]);

	const handleSelectPaper = useCallback(
		(paper: PaperListItemType) => {
			setSelectedPaper(paper);
			navigate('paper-detail', {
				paperId: paper.genSlug,
			});
		},
		[setSelectedPaper, navigate],
	);

	const {selectedIndex} = usePaperListNavigation({
		papers,
		loading,
		page,
		hasNext,
		hasPrev,
		onSelectPaper: handleSelectPaper,
		onPreviousPage() {
			navigate('date-papers', {...params, page: page - 1});
		},
		onNextPage() {
			navigate('date-papers', {...params, page: page + 1});
		},
		onGoBack: goBack,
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
