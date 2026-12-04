import assert from 'node:assert/strict';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import {PassThrough, Writable} from 'node:stream';
import test from 'node:test';
import {setInterval as ticks, setTimeout as delay} from 'node:timers/promises';
import {PDFDocument} from '@napi-rs/canvas';
import React from 'react';
import {render} from 'ink';
import terminalImage from 'terminal-image';
import {downloadPaper} from '../dist/api/downloads.js';
import {apiClient} from '../dist/api/client.js';

function onePagePdf() {
	const document = new PDFDocument();
	document.beginPage(32, 32).fillRect(0, 0, 16, 16);
	document.endPage();
	return document.close();
}

test('repairs incomplete PDFs and reuses a finished download', async t => {
	const directory = await mkdtemp(path.join(os.tmpdir(), 'arxiv-download-'));
	t.after(async () => rm(directory, {recursive: true, force: true}));
	const file = path.join(directory, 'paper.pdf');
	const paper = {pdfLink: 'https://arxiv.org/pdf/1234.56789'};
	const pdf = onePagePdf();
	const fetch = t.mock.method(
		globalThis,
		'fetch',
		async () => new Response(pdf),
	);
	await writeFile(file, '');
	await downloadPaper(paper, file);
	assert.deepEqual(await readFile(file), pdf);
	await downloadPaper(paper, file);
	assert.equal(fetch.mock.callCount(), 1);

	const partial = pdf.subarray(0, 100);
	await writeFile(file, partial);
	fetch.mock.mockImplementation(async () => new Response(partial));
	await assert.rejects(downloadPaper(paper, file), /complete PDF/);
	assert.deepEqual(await readFile(file), partial);
	assert.deepEqual(await readdir(directory), ['paper.pdf']);
});

test('Help preserves the form, Enter searches once, and page limits preserve the PDF image', async t => {
	const directory = await mkdtemp(path.join(os.tmpdir(), 'arxiv-terminal-'));
	t.after(async () => rm(directory, {recursive: true, force: true}));
	t.mock.method(os, 'homedir', () => directory);
	t.mock.method(os, 'tmpdir', () => directory);
	Object.assign(process.env, {
		APPDATA: directory,
		XDG_CONFIG_HOME: directory,
		TERM_PROGRAM: 'iTerm',
	});
	const {default: App} = await import('../dist/app.js');
	const paper = {
		title: 'Test paper',
		paperId: '1234.56789',
		genSlug: 'example',
		pdfLink: 'https://arxiv.org/pdf/1234.56789',
	};
	const requests = [];
	apiClient.defaults.adapter = async config => {
		requests.push(config.url);
		return {
			config,
			status: 200,
			statusText: 'OK',
			headers: {},
			data:
				config.url === '/papers'
					? {papers: [paper], page: 1, totalPages: 1, totalCount: 1}
					: {paper},
		};
	};

	t.mock.method(globalThis, 'fetch', async () => new Response(onePagePdf()));
	t.mock.method(terminalImage, 'buffer', async () => 'RENDERED PAGE');

	const stdin = new PassThrough();
	stdin.isTTY = true;
	stdin.ref = () => stdin;
	stdin.unref = () => stdin;
	stdin.setRawMode = () => stdin;
	let frame = '';
	const stdout = new Writable({
		write(chunk, encoding, callback) {
			frame = chunk.toString();
			callback();
		},
	});
	stdout.columns = 100;
	const app = render(React.createElement(App), {
		stdin,
		stdout,
		debug: true,
		patchConsole: false,
	});
	t.after(() => app.unmount());
	async function expectFrame(text) {
		const deadline = Date.now() + 5000;
		for await (const expected of ticks(30, text)) {
			if (frame.includes(expected) || Date.now() >= deadline) break;
		}

		assert.ok(frame.includes(text), frame);
	}

	async function press(key) {
		stdin.write(key);
		await delay(50);
	}

	await expectFrame('MAIN MENU');
	await press('\r');
	await press('querydraft');
	await press('\t');
	await press('?');
	await expectFrame('KEYBOARD SHORTCUTS');
	assert.ok(!frame.includes('querydraft'));
	await press('\r');
	await press('\u001B');
	await expectFrame('querydraft');
	assert.ok(frame.includes('ENTER to change'));
	await press('\t');
	await press('\t');
	await press('\t');
	await press('\t');
	await press('\r');
	await expectFrame('Test paper');
	assert.deepEqual(requests, ['/papers']);
	await press('\r');
	await expectFrame('Paper Details');
	await press('v');
	await expectFrame('Page 1');
	await press('i');
	await expectFrame('RENDERED PAGE');
	await press('p');
	await expectFrame('RENDERED PAGE');
	await press('n');
	await expectFrame('RENDERED PAGE');
});
