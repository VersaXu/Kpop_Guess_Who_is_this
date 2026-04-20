# Tasks

## Current Status

Updated on `2026-04-20` after reviewing the implementation in `server/`, `web/`, and a successful `npm run build`.

- Main gameplay, backend proxy, KB loading, LLM/mock judge flow, and history UI are already implemented.
- Remaining gaps are mostly around engineering completeness: missing Prettier setup, missing `useLocalStorage` / `useJudge` hooks from the original plan, limited keyword search behavior, and no automated tests yet.

- [ ] Task 1: Project Setup and Configuration (partially complete)
  - [x] SubTask 1.1: Initialize React + TypeScript project with Vite
  - [x] SubTask 1.2: Install and configure Ant Design
  - [x] SubTask 1.3: Add backend proxy for LLM (Node dev server or serverless route)
  - [x] SubTask 1.4: Configure environment variables for LLM provider + API key (backend only)
  - [ ] SubTask 1.5: Set up ESLint and Prettier

- [x] Task 2: Define Types and Constants
  - [x] SubTask 2.1: Create TypeScript interfaces for Game, Session, Theme, QAPair
  - [x] SubTask 2.2: Define theme constants and theme metadata (K-pop groups, solo artists, songs, MVs, events)
  - [x] SubTask 2.3: Define KB JSON schema and judge output schema
  - [x] SubTask 2.4: Create strict system prompt templates for the LLM judge (JSON-only output)

- [x] Task 3: Implement Core Services
  - [x] SubTask 3.1: Create LLM judge service (backend proxy) with provider abstraction
  - [x] SubTask 3.2: Implement local storage service for persistence
  - [x] SubTask 3.3: Build knowledge base (KB) loader + search/retrieval
  - [x] SubTask 3.4: Implement strict judge response parsing + validation + fallback handling

- [ ] Task 4: Build Custom Hooks (partially complete)
  - [ ] SubTask 4.1: Create useLocalStorage hook for data persistence
  - [ ] SubTask 4.2: Create useJudge hook for API calls to backend proxy
  - [x] SubTask 4.3: Create useGame hook for game state management

- [x] Task 5: Develop UI Components
  - [x] SubTask 5.1: Build ThemeSelector component with theme cards
  - [x] SubTask 5.2: Build GameBoard component for main game interface
  - [x] SubTask 5.3: Build QuestionInput component with form validation
  - [x] SubTask 5.4: Build QaHistory component to display current game Q&A
  - [x] SubTask 5.5: Build GameResult component for win/exit screen
  - [x] SubTask 5.6: Build HistoryList component with filtering + keyword search

- [x] Task 6: Implement Game Logic
  - [x] SubTask 6.1: Implement theme selection and game initialization
  - [x] SubTask 6.2: Implement question validation (single yes/no question)
  - [x] SubTask 6.3: Implement KB retrieval for hidden answer + question context selection
  - [x] SubTask 6.4: Implement judge call + response handling (YES/NO/INVALID/UNKNOWN/WIN)
  - [x] SubTask 6.5: Implement win detection (canonical name + aliases + judge WIN)
  - [x] SubTask 6.6: Implement game session saving

- [ ] Task 7: Integrate History Features (partially complete)
  - [x] SubTask 7.1: Implement history saving to local storage
  - [x] SubTask 7.2: Build history filtering by theme, date, and result
  - [ ] SubTask 7.3: Implement keyword search across Q/A
  - [x] SubTask 7.4: Implement session detail view

- [x] Task 8: Build Main Application
  - [x] SubTask 8.1: Create App.tsx with routing and layout
  - [x] SubTask 8.2: Integrate all components into cohesive flow
  - [x] SubTask 8.3: Add responsive styling

- [ ] Task 9: Testing and Refinement
  - [ ] SubTask 9.1: Test game flow end-to-end
  - [ ] SubTask 9.2: Test judge integration and response robustness (invalid JSON, extra text, etc.)
  - [ ] SubTask 9.3: Test local storage persistence
  - [ ] SubTask 9.4: Test history filtering functionality
  - [ ] SubTask 9.5: Fix any bugs and optimize performance

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 2]
- [Task 6] depends on [Task 4, Task 5]
- [Task 7] depends on [Task 4]
- [Task 8] depends on [Task 5, Task 6, Task 7]
- [Task 9] depends on [Task 8]
