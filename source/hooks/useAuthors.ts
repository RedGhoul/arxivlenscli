import {useApi} from './useApi.js';
import {searchAuthors, getAuthorProfile} from '../api/authors.js';

export function useAuthorSearch() {
	const api = useApi(searchAuthors);

	return {
		...api,
		search: api.execute,
	};
}

export function useAuthorProfile() {
	const api = useApi(getAuthorProfile);

	return {
		...api,
		fetchProfile: api.execute,
	};
}
