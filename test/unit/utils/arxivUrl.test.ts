import {secureArxivUrl} from '../../../source/utils/arxivUrl.js';

it('upgrades legacy arXiv links', () => {
	expect(secureArxivUrl('http://arxiv.org/pdf/1234')).toBe(
		'https://arxiv.org/pdf/1234',
	);
});
it.each([
	'https://arxiv.org.example.com/',
	'https://name@arxiv.org/',
	'file://arxiv.org/',
	'https://arxiv.org:8080/',
])('rejects unsafe URL %s', value => {
	expect(() => secureArxivUrl(value)).toThrow();
});
