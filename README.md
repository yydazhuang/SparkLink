# SparkLink

**A local Markdown notebook for Windows.** Link notes, explore the connections in a graph, and follow events on a timeline. Your notes stay in ordinary folders you can open with any text editor.

[Download for Windows x64](https://github.com/yydazhuang/SparkLink/releases/latest) · [User guide](docs/guide.md) · [Sample notes](examples) · [Report a bug](https://github.com/yydazhuang/SparkLink/issues)

![SparkLink with the Coastal Field Notes example, a local graph and backlinks](docs/preview.png)

## Start in a minute

1. Download the **Windows x64 EXE** from [Releases](https://github.com/yydazhuang/SparkLink/releases/latest) and double-click it. The runtime unpacks on launch. You do not need Node.js or a separate browser. The ZIP also includes a short guide and eight optional notes.
2. For English, click the **sliders** in the upper right, select **English** from the globe menu, then click **Save**. SparkLink supports seven interface languages. Switching languages leaves your notes unchanged.
3. Press **Ctrl+I** to create a note called `Field Notes`. Write `Return to [[Glass Bay]] at low tide.` and press **Ctrl+S**. Click the link to create the second note.
4. Press **Ctrl+G** to see how the notes connect. Hover over a node to highlight its neighbors, or drag it to watch connected notes move.

The current Windows build is unsigned. Check the EXE or ZIP against `SHA256SUMS.txt` on the release page. [Verification and upgrades](docs/guide.md#install-and-update)

## Explore your notes

| Graph view | Mind map |
| --- | --- |
| [![Direct neighbors highlighted in the graph](docs/graph-hover.png)](docs/graph-hover.png) | [![The outline of a photo essay in the mind map editor](docs/mindmap.png)](docs/mindmap.png) |
| Switch between a whole library and one note's neighbors. | Drag branches, set colors, and link ideas to existing notes. |

- **Timeline** · Write `- [2026-05-16 07:20] Walked to the lighthouse` to record an event. [View events separately from file updates.](docs/timeline.png)
- **Capture** · Drop images, audio, and video into a note. Record a voice memo or sketch a mind map without leaving the editor.
- **Organization** · Move Markdown files between nested folders, filter by tags, and restore items from the local trash. Automatic deletion is off by default.
- **Appearance** · Choose from 16 themes, adjust glass effects, and schedule light and dark modes. Lock cover weather, time, and season independently or let them change throughout the day.
- **Assistant** · Press **Ctrl+J** for local search or connect Ollama or an OpenAI-compatible Chat Completions service. Review suggested edits and moves before applying them. [Set up the assistant](docs/guide.md#assistant)

## Where your data goes

**Ctrl+Shift+O** opens the desktop vault at `%APPDATA%\SparkLink\vault`. Notes and attachments are stored locally in plain files. Back up the whole vault, including hidden files. The web version uses a separate `vault/` inside the project.

The core notebook works offline. Weather sends city searches or approximate coordinates to Open-Meteo when enabled. A configured AI service receives your question and the context you choose. Remote AI starts with the question only. [Storage, privacy and migration](docs/guide.md#storage-and-backups)

## Run from source

With Node.js 24 and npm installed, run the web app locally.

```sh
git clone https://github.com/yydazhuang/SparkLink.git
cd SparkLink
npm ci --omit=dev
npm start
```

Open [the local workspace](http://127.0.0.1:47631/) and press **Ctrl+C** in the terminal to stop it. Use **Import** to open the Markdown files in [examples](examples).

For development, run `npm ci` to include test and packaging tools. On Windows x64, `npm run build:win` creates the portable EXE in `dist/`. Close other desktop instances before running `npm run test:win`.

[Development guide, tests and code map](docs/guide.md#development)

## Credits

SparkLink is an independent project inspired by [Agent Wiki](https://github.com/streetlightstartupnotes/agent-wiki) and Obsidian's linked notes. It uses [Electron](https://www.electronjs.org/), [marked](https://github.com/markedjs/marked), [DOMPurify](https://github.com/cure53/DOMPurify), and [Lucide](https://lucide.dev/).

Weather and place data come from [Open-Meteo](https://open-meteo.com/) and [GeoNames](https://www.geonames.org/). SparkLink turns those data into animations under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [weather service terms](https://open-meteo.com/en/terms) before commercial use.
