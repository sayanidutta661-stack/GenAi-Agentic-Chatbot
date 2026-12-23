# Frontend Handover

## Stack

React 18, TypeScript, Vite 6, Tailwind CSS, React Router 7. Node 18.18+.

## Key entry points

- `src/App.tsx` — 127 route declarations, lazy loading, route title sync.
- `src/main.tsx` — React root and top-level error boundary.
- `src/context/AuthContext.tsx` — session hydration and cross-tab sync.
- `src/services/apiClient.ts` — all backend API calls.
- `src/services/aiProvider.ts` — server-gateway AI client.
- `src/components/ai/PublicAIAssistant.tsx` and `InternsOSAIAssistant.tsx` — movable assistants.

## Movable AI assistant

Both assistants now use `src/hooks/useDraggableAssistant.ts` and `src/services/assistantPosition.ts`.

Features:
- Drag via pointer on the grip handle or launcher.
- Keyboard movement with Arrow keys; Home resets.
- Position persists in `localStorage` under `uptoskills_assistant_position_public` / `..._interns_os`.
- Clamped to viewport on resize and component resize.
- Reset position button in each panel header.
- Touch support with `touch-none`.

## Authentication

- Production builds disable local demo auth fallback.
- Sessions hydrate from `/api/auth/me` with `credentials: 'include'`.
- Bearer tokens are used when available; cookie sessions are supported after refresh.
- Cross-tab sync uses `BroadcastChannel` and a non-sensitive storage ping.

## Commands

```powershell
npm install
npm run dev
npm run build
npm run typecheck
npm test
```

## Notes for TL

- If the API is on another origin, set `VITE_API_BASE_URL` and update CSP `connect-src`.
- No provider secrets are present in browser source.
- Some Interns OS screens remain UI-first with local state by design.