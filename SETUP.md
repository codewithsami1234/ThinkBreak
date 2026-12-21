# Setup
Requires Node.js 18.17+ and npm.

## Windows (Command Prompt / CMD)
```bat
cd path\to\THINKBREAK
npm install
npm run dev
```
Then open http://localhost:3000 in your browser.

Checks and production build:
```bat
npm test
npm run typecheck
npm run build
npm start
```

## macOS / Linux
```bash
cd THINKBREAK && npm install && npm run dev
```

No environment variables or API keys are needed. Fonts ship via npm (@fontsource), so the app runs offline after install.
Progress is stored in your browser (`localStorage`). To reset it: Progress page → Reset progress.
