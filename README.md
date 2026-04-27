# JsonTree Visualizer

Visualisation tool to help visualise JSON format in Graph and Tree form — now with inline editing and version history.

👉 [View live](https://jsontree.vercel.app/)

![screencapture-jsontree-vercel-app-2023-07-19-04_35_43](https://github.com/BUMBAIYA/jsontree/assets/85615075/0978c0ba-4871-4722-8cf8-f695a86d11ea)

## Features

- Visualize JSON as an interactive graph or tree diagram
- Monaco code editor with live sync to the graph
- Zoom, pan, search, collapse/expand nodes
- Dark/light theme support
- Download graph as image

### Inline Node Editing

Click any node cell directly on the graph to edit its content:

- **Object nodes** — opens a modal with editable key/value pairs
- **Leaf text nodes** — opens a modal with a single editable value
- Changes are applied to the JSON and the graph re-renders automatically
- The Monaco editor stays in sync with all edits

### Version History

Every edit made through the node editor automatically saves a snapshot of the previous JSON state:

- Access version history via the clock icon in the toolbar (shows a badge with the version count)
- Browse all saved versions with timestamps
- Restore any previous version with one click
- The initial JSON is saved as the baseline version on load
- All versions are stored in memory (reset on page refresh)

## Development setup 🛠

Steps to locally setup development after cloning the project.

```sh
git clone https://github.com/BUMBAIYA/jsontree.git
```

### Step 1 - NodeJS

You will need:

- [node](https://nodejs.org/) (v18+ recommended)

Please install them if you don't have them already.

### Step 2 - Install dependencies

```shell
cd jsontree
npm install
```

### Step 3 - Run app

Once the dependencies are installed, you can run the app:

```shell
npm run dev
```

Your application should be running on `http://localhost:3000`.

## Project Structure

```
src/
├── components/
│   ├── modals/
│   │   ├── NodeEditModal.tsx      # Inline node editing modal
│   │   └── DownloadImageModal.tsx
│   ├── VersionHistory.tsx         # Version history browser modal
│   ├── Toolbar/                   # Toolbar with zoom, theme, history controls
│   ├── TreeEditor/                # Main graph canvas (reaflow + zoom-pan-pinch)
│   └── MonacoEditor/              # JSON code editor
├── core/
│   ├── json/                      # JSON parser → graph node/edge conversion
│   ├── node/                      # Custom node renderers (TextNode, ObjectNode)
│   └── traverse.ts                # Recursive JSON-to-graph traversal
├── store/
│   ├── useJson.ts                 # JSON content state
│   ├── useTree.ts                 # Graph state (nodes, edges, zoom, collapse)
│   ├── useNodeEdit.ts             # Shared editing state for inline node edits
│   ├── useVersion.ts              # In-memory version history store
│   └── useStored.ts               # Persisted user preferences
└── pages/
    └── index.tsx                  # Main page layout
```

## License

Licensed under the MIT license.
