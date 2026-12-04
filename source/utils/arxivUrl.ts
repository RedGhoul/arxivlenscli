export function secureArxivUrl(value: string): string {
	const url = new URL(value);
	const arxiv =
		url.hostname === 'arxiv.org' || url.hostname.endsWith('.arxiv.org');
	if (
		!arxiv ||
		!['http:', 'https:'].includes(url.protocol) ||
		url.username ||
		url.password ||
		url.port
	) {
		throw new Error('Expected an arxiv.org URL');
	}

	url.protocol = 'https:';

	return url.href;
}
