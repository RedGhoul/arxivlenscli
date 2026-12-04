import {useApi} from './useApi.js';
import {getKeyFindings} from '../api/keyFindings.js';

export function useKeyFindings() {
	const api = useApi(getKeyFindings);

	return {
		...api,
		fetchKeyFindings: api.execute,
	};
}
