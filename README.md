# Gamified Turing Test (Expo)

## Setup
```bash
npm install
npx expo install --fix   # aligns native dependency versions with your Expo SDK
npx expo start
```

## Manual configuration (`src/config.js`)
- `OPENROUTER_API_KEY` — TODO: PASTE API KEY HERE
- `SYSTEM_PROMPT` — TODO: PASTE SYSTEM PROMPT HERE
- `OPENROUTER_MODEL` — optional

## Structure
- `App.js` — navigation (Home → Matchmaking → ChatRoom → Resolution)
- `src/screens/` — the 4 screens
- `src/components/` — MessageBubble (fade/slide-in), ProgressBar, TypingIndicator
- `src/utils/stickerParser.js` — regex parser for `[happy] [angry] [confused] [sad] [dog]`
- `src/services/openRouter.js` — OpenRouter client (timeout + abort)
- `src/services/mockBackend.js` — mock queue + Supabase/Firebase schema notes
- `assets/animations/loading.json` — Lottie loader (replace with any Lottie file)

## Notes
- The "human" opponent is simulated; replace `mockBackend.js` with Supabase/Firebase realtime calls.
- Don't ship a real API key inside the client; proxy through a backend in production.
