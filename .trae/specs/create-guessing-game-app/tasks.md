# Tasks

- [ ] Task 1: Project Setup and Configuration
  - [ ] SubTask 1.1: Initialize React + TypeScript project with Vite
  - [ ] SubTask 1.2: Install and configure Ant Design
  - [ ] SubTask 1.3: Add backend proxy for LLM (Node dev server or serverless route)
  - [ ] SubTask 1.4: Configure environment variables for LLM provider + API key (backend only)
  - [ ] SubTask 1.5: Set up ESLint and Prettier

- [ ] Task 2: Define Types and Constants
  - [ ] SubTask 2.1: Create TypeScript interfaces for Game, Session, Theme, QAPair
  - [ ] SubTask 2.2: Define theme constants and theme metadata (K-pop groups, solo artists, songs, MVs, events)
  - [ ] SubTask 2.3: Define KB JSON schema and judge output schema
  - [ ] SubTask 2.4: Create strict system prompt templates for the LLM judge (JSON-only output)

- [ ] Task 3: Implement Core Services
  - [ ] SubTask 3.1: Create LLM judge service (backend proxy) with provider abstraction
  - [ ] SubTask 3.2: Implement local storage service for persistence
  - [ ] SubTask 3.3: Build knowledge base (KB) loader + search/retrieval
  - [ ] SubTask 3.4: Implement strict judge response parsing + validation + fallback handling

- [ ] Task 4: Build Custom Hooks
  - [ ] SubTask 4.1: Create useLocalStorage hook for data persistence
  - [ ] SubTask 4.2: Create useJudge hook for API calls to backend proxy
  - [ ] SubTask 4.3: Create useGame hook for game state management

- [ ] Task 5: Develop UI Components
  - [ ] SubTask 5.1: Build ThemeSelector component with theme cards
  - [ ] SubTask 5.2: Build GameBoard component for main game interface
  - [ ] SubTask 5.3: Build QuestionInput component with form validation
  - [ ] SubTask 5.4: Build QaHistory component to display current game Q&A
  - [ ] SubTask 5.5: Build GameResult component for win/exit screen
  - [ ] SubTask 5.6: Build HistoryList component with filtering + keyword search

- [ ] Task 6: Implement Game Logic
  - [ ] SubTask 6.1: Implement theme selection and game initialization
  - [ ] SubTask 6.2: Implement question validation (single yes/no question)
  - [ ] SubTask 6.3: Implement KB retrieval for hidden answer + question context selection
  - [ ] SubTask 6.4: Implement judge call + response handling (YES/NO/INVALID/UNKNOWN/WIN)
  - [ ] SubTask 6.5: Implement win detection (canonical name + aliases + judge WIN)
  - [ ] SubTask 6.6: Implement game session saving

- [ ] Task 7: Integrate History Features
  - [ ] SubTask 7.1: Implement history saving to local storage
  - [ ] SubTask 7.2: Build history filtering by theme, date, and result
  - [ ] SubTask 7.3: Implement keyword search across Q/A
  - [ ] SubTask 7.4: Implement session detail view

- [ ] Task 8: Build Main Application
  - [ ] SubTask 8.1: Create App.tsx with routing and layout
  - [ ] SubTask 8.2: Integrate all components into cohesive flow
  - [ ] SubTask 8.3: Add responsive styling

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
