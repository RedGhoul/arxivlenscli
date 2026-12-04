#!/usr/bin/env node
import React from 'react';
import {render} from 'ink';
import meow from 'meow';
import App from './app.js';

meow(
	`
	Usage
	  $ arxivlens

	Navigation
	  Arrow keys  Navigate menus and lists
	  Enter       Select/confirm
	  Tab         Next field (in forms)
	  Esc         Go back
	  q / Q       Quit outside text fields
	  Ctrl+C      Quit from anywhere

	Paper Actions
	  o           Open paper on arXiv
	  p           Open PDF
	  m           Toggle full abstract

	Pagination
	  n / →       Next page
	  p / ←       Previous page
`,
	{
		importMeta: import.meta,
		flags: {},
	},
);

render(<App />);
