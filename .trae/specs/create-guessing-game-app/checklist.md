# Checklist

## Project Setup
- [ ] React + TypeScript project initialized with Vite
- [ ] Ant Design installed and configured
- [ ] Backend proxy added so LLM API keys are not exposed in the browser
- [ ] Environment variables configured for LLM provider + API key (backend only)
- [ ] ESLint and Prettier configured

## Core Implementation
- [ ] TypeScript types and interfaces defined correctly
- [ ] Theme constants created with K-pop related themes
- [ ] Knowledge base JSON schema defined and KB files added
- [ ] Strict system prompts for LLM judge implemented (JSON-only output)
- [ ] LLM judge service integrated with a free/low-cost provider via backend proxy
- [ ] Local storage service implemented
- [ ] KB loader + retrieval implemented
- [ ] Judge response parsing/validation and fallback handling implemented

## Custom Hooks
- [ ] useLocalStorage hook works correctly
- [ ] useJudge hook handles API calls properly
- [ ] useGame hook manages game state correctly

## UI Components
- [ ] ThemeSelector displays themes as cards
- [ ] GameBoard shows game interface clearly
- [ ] QuestionInput validates and submits questions
- [ ] QaHistory displays current game Q&A pairs
- [ ] GameResult shows win message and options
- [ ] HistoryList displays and filters history
- [ ] History keyword search across Q/A works

## Game Logic
- [ ] Theme selection initializes game correctly
- [ ] Questions are validated as yes/no format
- [ ] Verifiable questions produce only "是" or "不是"
- [ ] Unverifiable questions are rejected (no forced Yes/No)
- [ ] Win detection works correctly
- [ ] Game sessions are saved to local storage

## History Features
- [ ] History saves correctly to local storage
- [ ] History filtering by theme works
- [ ] History filtering by date works
- [ ] History filtering by result works
- [ ] Session detail view displays correctly

## Integration
- [ ] All components integrated in App.tsx
- [ ] Game flow works end-to-end
- [ ] Responsive design implemented
- [ ] No console errors or warnings

## Testing
- [ ] Game flow tested end-to-end
- [ ] Judge responses are accurate, consistent, and schema-valid
- [ ] Local storage persistence works after page refresh
- [ ] History filtering works correctly
- [ ] Application performs well without lag
