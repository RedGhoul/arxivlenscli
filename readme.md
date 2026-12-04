<p align="center">
  <pre align="center">
    _    ____  __  _____ __     _     _____ _   _ ____
   / \  |  _ \ \ \/ /_ _|\ \   | |   | ____| \ | / ___|
  / _ \ | |_) | \  / | |  \ \  | |   |  _| |  \| \___ \
 / ___ \|  _ <  /  \ | |  / /  | |___| |___| |\  |___) |
/_/   \_\_| \_\/_/\_\___|/_/   |_____|_____|_| \_|____/
  </pre>
  <br/>
  <strong>Browse arXiv papers without leaving your terminal.</strong>
  <br/><br/>

<a href="https://www.npmjs.com/package/arxivlens"><img src="https://img.shields.io/npm/v/arxivlens.svg" alt="npm version"></a>
<a href="https://www.npmjs.com/package/arxivlens"><img src="https://img.shields.io/npm/dm/arxivlens.svg" alt="npm downloads"></a>
<a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
<a href="https://nodejs.org/"><img src="https://img.shields.io/badge/node-%3E%3D22.13-brightgreen.svg" alt="Node.js"></a>

</p>

---

A full-featured terminal UI for exploring academic papers on [arXiv](https://arxiv.org) — powered by the [ArxivLens](https://arxivlens.com) API. Search papers, discover authors, read AI-generated key findings, download PDFs, and browse categories — all from a beautiful, keyboard-driven interface.

<!-- Add a demo GIF or screenshot here for maximum impact:
![arxivlens demo](./demo.gif)
-->

## Why arxivlens?

- **Stay in the terminal.** No browser tabs, no context switching. Search and read papers from where you already work.
- **AI-powered insights.** Get key findings, methodology breakdowns, and limitation summaries for any paper — generated on the fly.
- **Built for researchers.** Browse by date, category, or author. Navigate with vim-style keybindings. Download PDFs in bulk.
- **Beautiful terminal UI.** Animated headers, 4 color themes (including a Mr. Robot hacker mode), and responsive layouts powered by [Ink](https://github.com/vadimdemedes/ink).

## Install

Requires Node.js 22.13 or later.

```bash
npm install -g arxivlens
```

Then run:

```bash
arxivlens
```

## Features

### Search Papers

Full-text search across arXiv with sorting by relevance, date, or citations. Includes autocomplete from your search history.

```
┌── SEARCH PAPERS ──────────────────────────────────────┐
│                                                        │
│  Query: transformer attention mechanism_               │
│                                                        │
│  Sort by: Relevance                                    │
│  ☑ Prioritize recent    ☑ Prioritize highly cited      │
│                                                        │
└────────────────────────────────────────────────────────┘
```

### Browse by Date & Category

Explore papers published today, yesterday, or any custom date. Browse the full arXiv taxonomy with paper counts per category.

### Author Profiles

Search for authors and view their publication history. Jump from any paper to its authors' profiles.

### AI Key Findings

Set the `ARXIVLENS_API_KEY` environment variable to your ArxivLens API key before starting the CLI. Paper search and date browsing work without a key.

Press `k` on any paper to get AI-generated analysis with tabbed navigation:

| Tab              | Content                                      |
| ---------------- | -------------------------------------------- |
| **Methodology**  | Research approach and technical contribution |
| **Results**      | Key findings and outcomes                    |
| **Significance** | Why it matters                               |
| **Limitations**  | Known constraints                            |
| **Future Work**  | Suggested next steps                         |

### In-Terminal PDF Viewer

Render paper PDFs directly in the terminal — no external viewer needed.

### Download Manager

Batch-download PDFs with configurable paths, concurrent downloads, and download history tracking.

### Persistent Settings

Configure results per page, default sort, color themes, download paths, and more. Settings persist across sessions.

## Keyboard Shortcuts

| Key       | Action               |
| --------- | -------------------- |
| `↑` `↓`   | Navigate lists       |
| `Enter`   | Select / confirm     |
| `Esc`     | Go back              |
| `n` / `p` | Next / previous page |
| `q`       | Quit                 |
| `?`       | Show help overlay    |

**Paper detail view:**

| Key | Action               |
| --- | -------------------- |
| `o` | Open on arXiv        |
| `p` | Open PDF in browser  |
| `k` | View AI key findings |
| `s` | Similar papers       |
| `m` | Toggle full abstract |

## Themes

Switch between 4 built-in color schemes in Settings:

| Theme             | Style                                 |
| ----------------- | ------------------------------------- |
| **Default**       | Clean blue on dark — easy on the eyes |
| **Monochrome**    | Minimalist grayscale                  |
| **High Contrast** | Bold yellow/white for accessibility   |
| **Mr. Robot**     | Green-on-black hacker aesthetic       |

## Tech Stack

- [Ink](https://github.com/vadimdemedes/ink) — React for CLIs
- [ArxivLens API](https://arxivlens.com) — paper search, authors, AI summaries
- TypeScript + ES Modules
- [Conf](https://github.com/sindresorhus/conf) — persistent configuration

## Development

```bash
git clone https://github.com/RedGhoul/arxivlenscli.git
cd arxivlenscli
npm audit
npm ci --ignore-scripts
npm run dev      # watch mode
npm run build    # compile to dist/
npm test         # prettier + xo + jest
```

## Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

## License

MIT
