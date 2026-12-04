import {useApi} from './useApi.js';
import {
	searchPapers,
	getPapersByDate,
	getPaperDetail,
	getCategories,
} from '../api/papers.js';

export function usePaperSearch() {
	const api = useApi(searchPapers);

	return {
		...api,
		search: api.execute,
	};
}

export function usePapersByDate() {
	const api = useApi(getPapersByDate);

	return {
		...api,
		fetchByDate: api.execute,
	};
}

export function usePaperDetail() {
	const api = useApi(getPaperDetail);

	return {
		...api,
		fetchDetail: api.execute,
	};
}

export function useCategories() {
	const api = useApi(getCategories);

	return {
		...api,
		fetchCategories: api.execute,
	};
}
