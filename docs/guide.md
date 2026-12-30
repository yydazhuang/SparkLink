# SparkLink user guide

[Home](../README.md) · [Download](https://github.com/yydazhuang/SparkLink/releases/latest) · [Example library](../examples) · [Assistant](#assistant) · [Development](#development)

## Install and update

Download the Windows x64 executable or extract the ZIP to a folder. Double-click the EXE and allow a few seconds for the bundled runtime to unpack. Close the window to quit. The desktop edition needs neither Node.js nor a browser.

The portable app is unsigned. Download it from the project release page, then compare the output of the following PowerShell command with the matching line in `SHA256SUMS.txt`. Run it in your download folder. Substitute the ZIP filename if you downloaded the bundle.

```powershell
Get-FileHash .\SparkLink-2.2.1-Windows-x64.exe -Algorithm SHA256
```

**Change language** by opening the sliders in the upper right, selecting English from the globe menu and choosing **Save**. The initial interface is Simplified Chinese. Traditional Chinese, English, Japanese, Korean, French and Spanish are also available. The desktop menu and some system dialogs may still be in Chinese. Changing the interface does not translate your files.

**Update** by closing the app and replacing the EXE. The desktop vault lives in your user profile, separate from the executable. Copy the vault separately when changing computers.

## Try the example library

Open **Import** in the lower left and select all eight Markdown files in the ZIP's `examples` folder. Import copies them into the selected folder and skips existing titles. You can try SparkLink without importing anything.

1. Open [Coastal Field Notes](../examples/Coastal%20Field%20Notes.md). Follow the Glass Bay link, then find Coastal Field Notes in the backlinks.
2. Select **Graph view**. Hover over a node to see direct links. Drag it and release to see neighbors settle.
3. Open **Timeline** and filter for events. Follow the route from the first walk to the final print.
4. Open **Photo Essay** and edit its mind map. Link a branch to another note, insert the map and save the note.

![Reading a note with links, an outline and backlinks](preview.png)

## Write and link notes

Press **Ctrl+I** to create a note. The title becomes the filename. Use Markdown headings for the outline, `#reading` for a tag and `[[Glass Bay]]` for a link. Use `[[Glass Bay|the beach]]` to change only the displayed label. Click an unresolved link to create the missing note.

Use **Ctrl+S** to save. If another editor changed the file, copy your draft, reload the note and merge the changes. Recovering a draft replaces the text in the editor, so review it before saving. Each existing note has its own draft slot. New notes share one slot.

A daily note uses the local date as its name. Clicking a task checkbox in reading view writes the change to disk immediately.

| Shortcut | Action |
| --- | --- |
| Ctrl+I / Ctrl+E | Create a note / edit the current note |
| Ctrl+S | Save the open editor |
| Ctrl+K | Search, then press Enter to open the first result |
| Ctrl+G | Open the global graph |
| Ctrl+J | Focus the assistant |
| Ctrl+P | Open the command palette, including Markdown export |
| Ctrl+Shift+O | Open the desktop vault in File Explorer |
| Alt | Show the Windows app menu |

If your browser intercepts a shortcut, use the corresponding button.

### Folders

The folder button beside **Library** creates a top-level folder. Right-click a folder or use its menu to add a note, create a subfolder, rename it or move it to the trash. Select the root to create a note at the top level. The label button switches between folders and tags.

Drag a note onto a folder or use its move button. This moves the actual file. Titles must be unique across folders because links resolve by title. Moving a note preserves its title and body. SparkLink resolves its own attachments from the vault root. It does not rewrite arbitrary relative links from other editors.

### Trash and retention

Use a note's trash icon or right-click it to review incoming links before removal. To select multiple notes, open the list beside **Library**. Select-all applies to the current filter. The final confirmation includes all selected items, even ones hidden by the filter.

The trash lives in `vault/.trash`. Restoring a single note with a conflicting name adds a number to the restored title. Existing links still resolve to the original title. Restoring folders recreates missing parents. Resolve duplicate note titles before restoring a folder.

**Automatic deletion is off by default.** Choose 7, 30 or 90 days, or enter a positive whole number of hours or days. Time starts when an item enters the trash. One day is 24 hours. The confirmation shows the number already due. Saving the policy can delete those items immediately.

![Trash settings with a custom retention period](retention.png)

The service checks at startup and once a minute while running. A web server can keep running after the browser closes. The policy is stored in `vault/.sparklink-retention.json` and migrates with the vault. Turning the policy off cannot recover files already purged.

Emptying the trash includes hidden search results. Permanent deletion of a folder includes all its contents. The separate attachments folder is unaffected. Back up the vault before purging.

## Graph and mind maps

The global graph shows all notes. The local graph focuses on one note. Its sidebar preview shows up to ten neighbors. Hover to pause motion and highlight direct links, click to select a note, drag the background to pan, and use the wheel to zoom. Moving a graph node never edits the Markdown.

Use the graph sliders to set drift from 0 to 12 pixels and speed from 0.25× to 2.5×. Defaults are 3 pixels and 1×. Zero drift disables floating. The app respects reduced-motion settings.

![Highlighting direct neighbors of Coastal Field Notes](graph-hover.png)

Choose a mind map from the menu beside **New note** or insert one in the editor. Select a node to change its text, color, note link or event date. Enter adds a child. Drag a node to move its subtree or hold Shift to move just that node. Dragging preserves parent relationships. Zoom with the wheel or buttons and click the percentage to fit.

Choose a right-facing, two-sided or downward layout. Rearranging clears manual offsets while preserving branches, colors and links. Use undo or redo in the map editor. Insert the map into the editor, then save the note. Linked nodes appear in backlinks and as dashed edges on the graph.

![Editing the photo essay storyboard](mindmap.png)

Maps use fenced Markdown lists with two spaces per level. A map can contain up to 180 nodes and 12 levels below the root. Keep inline `<!--sl:...-->` metadata when editing layouts, offsets, colors and dates by hand.

```mindmap
- The shifting shore
  - Place [[Glass Bay]]
    - Old pier
    - Lighthouse
  - Time [[Tide Journal]]
    - Low tide
    - High tide
```

## Timeline

Open **Graph view → Timeline**. Search by date, title or text. Reverse the order, preview a note with the eye icon or open the original by title.

- **Events** include dated lines, dated mind map nodes and daily notes named `YYYY-MM-DD`. Use the event tool in the editor or write `- [2026-05-16 07:20] Reached the pier`. Dates use local time. Date-only entries work too.
- **File updates** show one modification timestamp per note. Editing, importing or copying can change that timestamp. It is not a revision history.

![The example trip on the timeline](timeline.png)

## Attachments and audio

Use the capture menu or editor toolbar to insert images, video or audio. Drop a file into the editor or paste an image. Microphone recording requires permission. Stop recording to insert the audio clip.

Each attachment can be up to 200 MB. Formats include PNG, JPEG, GIF, WebP, AVIF, MP4, WebM, MOV, MP3, WAV, M4A, OGG, WebA, AAC and FLAC. Playback depends on available codecs.

Files are written to `vault/attachments` on insertion. Removing a reference or canceling an edit leaves the file in place to protect shared references. Exporting an individual Markdown file does not bundle its attachments.

## Appearance and weather

Select a theme and adjust color, glass opacity, blur and highlights. Preview changes in the workspace. Save to keep them, or press Esc to discard them. Theme choices affect appearance only. They do not select an AI provider.

Under **Day & night**, choose a fixed light or dark interface, follow the system or set your own hours. The default custom schedule runs from 07:00 to 19:00. Overnight schedules work. Start times must differ. Brightness and warmth affect SparkLink only.

### Lock the animated cover

The cover has three independent controls. Adjust any value to lock that setting, then select **Save**. The choice survives restarts. Choose **Live** for any one control to release it without changing the other two.

| Setting | Live | Lock |
| --- | --- | --- |
| Cover time | Computer clock | Enter a time or drag the slider. Play a day compresses 24 hours into 20 seconds. Pause or save at the time you want. |
| Season | Local date, with a Southern Hemisphere option | Spring, summer, autumn or winter |
| Cover weather | Selected city's weather, with seasonal effects when unavailable | Clear, cloudy, rain or snow |

Time and season are under the landscape tab. Weather has its own tab. Locking a value turns on the animated mountain cover. Try 01:30, winter and snow. The cover does not change your clock, event dates, reading schedule or the live weather widget.

In automatic mode, sunrise and sunset are visual approximations. A custom day and night schedule sets the transition points. A weather location does not change the computer's time zone. Birds, clouds and precipitation can still move when the cover time is locked.

### Live weather

Choose a city or request a one-time location fix. Save to remember the location. With no city selected, the app can simulate winter snow and does not fetch live weather. Remove the saved location and save again to stop updates. An existing location continues to update the widget even if the cover is locked or hidden.

The upper-left widget shows the real temperature in Celsius. Open it for available hourly forecasts, humidity, apparent temperature and wind. The foreground app checks approximately every 15 minutes. It can use cached observations for up to an hour before falling back to seasonal effects. Snow accumulation is an accelerated visual effect.

City searches send text to Open-Meteo's geocoder. Weather requests use coordinates rounded to two decimal places. They do not contain notes or AI settings. See [Open-Meteo](https://open-meteo.com/en/docs), [GeoNames](https://www.geonames.org/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and the [service terms](https://open-meteo.com/en/terms).

## Assistant

Press **Ctrl+J** or click the sparkle button. Without a model you can search locally, extract key lines, find broken links and isolated notes, suggest connections and compile a draft. Press Enter to send or Shift+Enter for a new line.

### Connect a model

Select **Connect AI**, choose a provider, test the connection and save. The test asks for an OK response without attaching notes. A provider may charge for this request.

| Mode | Configuration |
| --- | --- |
| Local search | No credentials. Saving this mode clears the active model configuration. |
| Ollama | Start Ollama and enter an installed model name from `ollama list`. SparkLink calls `http://127.0.0.1:11434/api/chat`. |
| OpenAI compatible | Enter the provider's base URL, API key and model ID. For example, OpenAI's base URL is `https://api.openai.com/v1`. Local servers without authentication can use an empty key. |

The compatible client sends a non-streaming request to `/chat/completions` with Bearer authentication and reads `choices[0].message.content`. It accepts HTTPS or loopback HTTP and refuses redirects. Set the URL before entering the key. Changing endpoints does not reuse a saved key. Never paste credentials into notes, prompts or URLs.

The Windows edition encrypts settings using Electron safeStorage in `%APPDATA%\SparkLink\sparklink-ai.bin`. The web server keeps settings in memory until it stops. Pages sharing the server share that configuration.

### Control what is sent

Remote AI defaults to **Question only**. Select the current note or the current note plus up to five keyword matches to include context. Each note contributes its title and the first 3,000 characters. This text may include filenames and mind map data. Attachment binaries are not sent. Review your provider's data policy and check the model's citations.

### Review a proposed change

Select **Manage notes** or use the main prompt with a command such as `/manage Append three action items to the current note`. Include the current note in the context if you want the model to work on it.

The assistant can suggest creating a note, appending text or moving one note to an existing folder. Select **Review changes** to inspect the draft or destination. Only saving the draft or confirming the move writes to the vault. The model cannot delete notes, purge the trash or execute commands. A model that fails to return the required JSON can still be useful for plain questions.

## Storage and backups

| Edition | Vault | Loopback port |
| --- | --- | --- |
| Windows desktop | `%APPDATA%\SparkLink\vault` | 47632 |
| Web | `vault/` inside the repository | 47631 |

Notes and media are plain files. Back up the entire vault, including attachments and hidden items. The server is designed for a trusted personal computer. Do not expose it to the internet.

To migrate, back up both vaults, exit both apps and copy the notes, folders and attachments into an empty destination. Review automatic retention before copying hidden trash data. Browser drafts, appearance settings, favorites and history do not migrate with Markdown files. Desktop and web profiles are separate.

## Development

See [Run from source](../README.md#run-from-source) for the web version. `npm start` runs in the foreground. On Windows, `Start-SparkLink.cmd` launches the web service in the background and opens a browser. `Stop-SparkLink.cmd` stops the service launched from that folder. Closing the browser alone leaves the service running.

The [English sample files](../examples) work with either edition. The separate `npm run demo` command generates the original 24 Chinese test notes in an empty web vault only.

For Windows x64 development use Node.js 24 and npm. The first build downloads Electron and packaging tools. The development desktop and installed version share a profile by default.

```sh
npm ci
npx install-electron
npm run desktop
```

Close desktop instances before building and testing the portable EXE. The smoke test launches it twice with a temporary user profile to verify note persistence, cover locks and encrypted AI settings.

```sh
npm run build:win
npm run test:win
```

Run the web suites sequentially with Microsoft Edge installed. They use temporary libraries on port 47837. The AI suite uses a mock endpoint and the recording test uses a simulated microphone.

```sh
npm test
npm test -- --ai
npm test -- --trash
npm test -- --folders
npm test -- --motion
npm test -- --studio
```

### Code map

| Entry point | Responsibility |
| --- | --- |
| `desktop.cjs`, `package.json` | Electron window, single-instance behavior, permissions and builds |
| `server.mjs`, `vault.mjs` | Local routes, version checks, folders, trash and retention |
| `ai.mjs`, `public/assistant.js` | Model configuration, requests and proposal review |
| `attachments.mjs`, `weather.mjs` | Media streaming and weather requests |
| `public/app.js`, `public/studio.js` | Workspace, graph, editor, mind maps and timeline |
| `public/folders.js`, `public/languages.js`, `public/weather.js` | Navigation, translations and weather UI |

### Local assistant API

The UI calls these same-origin routes. The desktop server also checks an application-specific request header. This interface is intended for the bundled client.

| Route | Behavior |
| --- | --- |
| `GET /ai/config` | Returns the configuration revision and a key-presence flag without returning the key. |
| `POST /ai/test` | Tests proposed settings without saving them. |
| `POST /ai/config` | Saves revision, provider, base, model, key, clear and scope. Providers are `off`, `ollama` and `api`. Scopes are `none`, `current` and `matches`. |
| `POST /ask` | Accepts revision, locale, mode, question and a notes array of name and body pairs. Returns an answer and optionally a plan. No file writes. |
