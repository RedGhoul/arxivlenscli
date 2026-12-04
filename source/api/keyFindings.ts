import {env} from 'node:process';
import {API_BASE_URL} from '../config/constants.js';
import {apiClient} from './client.js';
import type {KeyFindingsResponse, KeyFindingsStatusResponse} from './types.js';

export type KeyFindingsResult =
	| {ready: true; data: KeyFindingsResponse}
	| {ready: false; data: KeyFindingsStatusResponse};

interface ApiError extends Error {
	status?: number;
}

export async function getKeyFindings(
	paperId: string,
): Promise<KeyFindingsResult> {
	const apiKey = env['ARXIVLENS_API_KEY']?.trim();
	if (apiKey && new URL(API_BASE_URL).protocol !== 'https:') {
		throw new Error('An HTTPS API URL is required when using an API key.');
	}

	const response = await apiClient.get<
		KeyFindingsResponse | KeyFindingsStatusResponse
	>(`/papers/${encodeURIComponent(paperId)}/key-findings`, {
		headers: apiKey ? {'X-API-KEY': apiKey} : {},
		maxRedirects: 0,
		validateStatus: status => status === 401 || (status >= 200 && status < 300),
	});
	if (response.status === 401) {
		throw new Error(
			'Key findings require a valid ArxivLens API key. Set ARXIVLENS_API_KEY and restart the CLI.',
		);
	}

	if (response.status === 200) {
		return {
			ready: true,
			data: response.data as KeyFindingsResponse,
		};
	}

	if (response.status === 202) {
		return {
			ready: false,
			data: response.data as KeyFindingsStatusResponse,
		};
	}

	const error = new Error(
		response.data &&
		typeof response.data === 'object' &&
		'message' in response.data
			? (response.data as {message: string}).message
			: 'Failed to fetch key findings',
	) as ApiError;
	error.status = response.status;
	throw error;
}
