import React from 'react';
import {Box, useInput, useApp as useInkApp, useStdout} from 'ink';
import ansiEscapes from 'ansi-escapes';
import {AppProvider, useApp} from './context/AppContext.js';
import {MainMenu} from './components/menu/MainMenu.js';
import {PaperSearch} from './components/papers/PaperSearch.js';
import {SearchResults} from './components/papers/SearchResults.js';
import {DatePapers} from './components/papers/DatePapers.js';
import {PaperList} from './components/papers/PaperList.js';
import {PaperDetail} from './components/papers/PaperDetail.js';
import {KeyFindingsView} from './components/papers/KeyFindingsView.js';
import {PdfViewer} from './components/papers/PdfViewer.js';
import {DateBrowser} from './components/papers/DateBrowser.js';
import {CategoryBrowser} from './components/papers/CategoryBrowser.js';
import {AuthorSearch} from './components/authors/AuthorSearch.js';
import {AuthorList} from './components/authors/AuthorList.js';
import {AuthorProfile} from './components/authors/AuthorProfile.js';
import {DownloadManager} from './components/downloads/DownloadManager.js';
import {SettingsScreen} from './components/settings/SettingsScreen.js';
import {HelpOverlay} from './components/common/HelpOverlay.js';
import {getGlobalKeyAction} from './utils/globalKeys.js';

function Router() {
	const {showHelp, toggleHelp, textInputActive} = useApp();
	const {exit} = useInkApp();
	const {stdout} = useStdout();

	useInput((input, key) => {
		const action = getGlobalKeyAction(input, key, {
			textInputActive,
			showHelp,
		});

		switch (action) {
			case 'quit': {
				stdout.write(ansiEscapes.clearTerminal);
				exit();
				break;
			}

			case 'help': {
				toggleHelp();
				break;
			}

			default: {
				break;
			}
		}
	});

	return (
		<>
			<Box display={showHelp ? 'none' : 'flex'} flexDirection="column">
				<Screen />
			</Box>
			{showHelp && <HelpOverlay onClose={toggleHelp} />}
		</>
	);
}

function Screen() {
	const {navigation} = useApp();

	const {route} = navigation;

	switch (route) {
		case 'main-menu': {
			return <MainMenu />;
		}

		case 'paper-search': {
			return <PaperSearch />;
		}

		case 'search-results': {
			return <SearchResults />;
		}

		case 'date-papers': {
			return <DatePapers />;
		}

		case 'paper-list': {
			return <PaperList />;
		}

		case 'paper-detail': {
			return <PaperDetail />;
		}

		case 'key-findings': {
			return <KeyFindingsView />;
		}

		case 'pdf-viewer': {
			return <PdfViewer />;
		}

		case 'date-browser': {
			return <DateBrowser />;
		}

		case 'category-browser': {
			return <CategoryBrowser />;
		}

		case 'author-search': {
			return <AuthorSearch />;
		}

		case 'author-list': {
			return <AuthorList />;
		}

		case 'author-profile': {
			return <AuthorProfile />;
		}

		case 'download-manager': {
			return <DownloadManager />;
		}

		case 'settings': {
			return <SettingsScreen />;
		}

		default: {
			return <MainMenu />;
		}
	}
}

export default function App() {
	return (
		<AppProvider>
			<Router />
		</AppProvider>
	);
}
