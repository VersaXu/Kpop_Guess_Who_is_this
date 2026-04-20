# Checklist

Status updated on `2026-04-20` based on source review plus a successful `npm run build`.

## Project Setup
- [x] React + TypeScript project initialized with Vite
- [x] Ant Design installed and configured
- [x] Backend proxy added so LLM API keys are not exposed in the browser
- [x] Environment variables configured for LLM provider + API key (backend only)
- [ ] ESLint and Prettier configured

## Core Implementation
- [x] TypeScript types and interfaces defined correctly
- [x] Theme constants created with K-pop related themes
- [x] Knowledge base JSON schema defined and KB files added
- [x] Strict system prompts for LLM judge implemented (JSON-only output)
- [x] LLM judge service integrated with a free/low-cost provider via backend proxy
- [x] Local storage service implemented
- [x] KB loader + retrieval implemented
- [x] Judge response parsing/validation and fallback handling implemented

## Custom Hooks
- [ ] useLocalStorage hook works correctly
- [ ] useJudge hook handles API calls properly
- [x] useGame hook manages game state correctly

## UI Components
- [x] ThemeSelector displays themes as cards
- [x] GameBoard shows game interface clearly
- [x] QuestionInput validates and submits questions
- [x] QaHistory displays current game Q&A pairs
- [x] GameResult shows win message and options
- [x] HistoryList displays and filters history
- [ ] History keyword search across Q/A works

## Game Logic
- [x] Theme selection initializes game correctly
- [x] Questions are validated as yes/no format
- [x] Verifiable questions produce only "是" or "不是"
- [x] Unverifiable questions are rejected (no forced Yes/No)
- [x] Win detection works correctly
- [x] Game sessions are saved to local storage

## History Features
- [x] History saves correctly to local storage
- [x] History filtering by theme works
- [x] History filtering by date works
- [x] History filtering by result works
- [x] Session detail view displays correctly

## Integration
- [x] All components integrated in App.tsx
- [x] Game flow works end-to-end
- [x] Responsive design implemented
- [ ] No console errors or warnings

## Testing
- [ ] Game flow tested end-to-end
- [ ] Judge responses are accurate, consistent, and schema-valid
- [ ] Local storage persistence works after page refresh
- [ ] History filtering works correctly
- [ ] Application performs well without lag

## Remaining Gaps
- [ ] Add Prettier configuration so formatting matches the original setup requirement
- [ ] Decide whether to keep service-based data access or restore the planned `useLocalStorage` and `useJudge` hooks
- [ ] Expand history keyword search so it clearly covers answer text and not only question text / answer type codes
- [ ] Add automated tests for gameplay, judge parsing fallback, local storage persistence, and history filtering
- [ ] Do a runtime browser pass to confirm there are no console warnings during normal gameplay
