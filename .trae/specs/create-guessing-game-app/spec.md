# K-pop Guessing Game Web Application Spec

## Why
Create an interactive guessing game where users ask yes/no questions to identify a hidden person, event, group, or work within a selected theme. The game leverages LLM and knowledge base for accurate fact-based responses, providing an engaging and educational experience.

## What Changes
- Create a React + TypeScript web app using Ant Design for UI
- Add theme selection, game session management, and win/exit flows
- Implement a knowledge-base-first fact checking pipeline (LLM is a judge, not a source of truth)
- Add strict system prompts with machine-parseable outputs and robust validation
- Persist sessions to local storage and support history filtering/searching
- Integrate a free/low-cost LLM API for initial development via a backend proxy (do not expose API keys in the browser)

## Impact
- Affected specs: New application from scratch
- Affected code: Entire project structure

## ADDED Requirements

### Requirement: Theme Selection
The system SHALL provide a theme selection interface where users can choose from predefined themes before starting a game.

#### Scenario: User selects a theme
- **WHEN** user starts a new game
- **THEN** system displays available themes (e.g., K-pop Groups, K-pop Solo Artists, K-pop Songs, K-pop MVs, K-pop Events)
- **AND** user can select one theme to begin the game

### Requirement: Game Initialization
The system SHALL randomly select a hidden answer (person/event/group/work) from the chosen theme and initialize a new game session.

#### Scenario: Game starts
- **WHEN** user selects a theme
- **THEN** system randomly picks an answer from the knowledge base
- **AND** system displays initial instructions to the user
- **AND** system is ready to accept questions

### Requirement: Question-Answer Flow
The system SHALL accept user questions and return a constrained response based on objective, verifiable facts from the knowledge base, without adding extra hints.

#### Scenario: User asks a valid question
- **WHEN** user submits a yes/no question that can be evaluated against available knowledge base facts
- **THEN** system retrieves relevant facts for the hidden answer from the knowledge base
- **AND** system uses an LLM with strict system prompts to judge whether the question is true or false given only the retrieved facts
- **AND** system responds with only "是" or "不是" (localized UI string for Yes/No)
- **AND** system records the Q&A pair to conversation history

#### Scenario: User asks an invalid question
- **WHEN** user submits a non-yes/no question, a multi-part question, or a question that is not objectively decidable
- **THEN** system prompts user to rephrase into a single yes/no question
- **AND** system does not count this as a valid turn

#### Scenario: Question cannot be verified from the knowledge base
- **WHEN** user submits a yes/no question but the knowledge base does not contain enough information to decide
- **THEN** system responds with a rejection message (UI-level) indicating the question cannot be verified from the current knowledge base
- **AND** system does not answer Yes/No for that turn

### Requirement: Win Detection
The system SHALL detect when the user correctly guesses the hidden answer.

#### Scenario: User guesses correctly
- **WHEN** user's question or statement correctly identifies the hidden answer
- **THEN** system displays "恭喜你，你回答正确了！"
- **AND** system offers options to "Exit" or "Start New Game"

### Requirement: LLM Integration with Strict System Prompts
The system SHALL use an LLM API only as a constrained judge operating over retrieved knowledge-base facts, using strict system prompts and strict output validation.

#### Scenario: LLM processes question
- **WHEN** the system sends a user question to the LLM judge
- **THEN** the system prompt MUST:
  - Explicitly forbid using outside knowledge or assumptions
  - Provide only the retrieved knowledge base facts as evidence context
  - Require a machine-parseable response with a fixed schema
  - Prohibit hints, explanations, or additional facts beyond the schema
  - Define deterministic behavior for ambiguity and insufficient evidence

#### Scenario: Output schema validation
- **WHEN** the LLM responds
- **THEN** the system MUST validate the response against a strict schema
- **AND** reject/repair responses that are not parseable or violate constraints

### Requirement: Knowledge Base Driven Fact Checking
The system SHALL maintain a local knowledge base (KB) of themes and candidate answers, and it SHALL use the KB as the primary source of truth for evaluation.

#### Scenario: KB retrieval for a question
- **WHEN** user submits a question during an active game
- **THEN** system retrieves the hidden answer’s structured facts and text facts (with citations where possible)
- **AND** system passes only those retrieved facts to the LLM judge

#### Scenario: KB extensibility
- **WHEN** new themes/entries are added
- **THEN** the system can ingest them as JSON without changing core game logic


### Requirement: Conversation History Storage

#### Scenario: Game session ends
- **WHEN** user completes a game (wins or exits)
- **THEN** system saves the session with:
  - Theme name
  - Hidden answer
  - All Q&A pairs
  - Timestamp
  - Game result (won/abandoned)

#### Scenario: User returns to application
- **WHEN** user opens the application
- **THEN** system loads previous conversation history from local storage
- **AND** displays option to view history

### Requirement: History Filtering
The system SHALL allow users to filter and browse conversation history.

#### Scenario: User filters history
- **WHEN** user opens history view
- **THEN** system displays filter options:
  - By theme
  - By date range
  - By result (won/lost)
-  - By keyword search across questions/answers
- **AND** user can select filters to narrow down history
- **AND** system displays matching sessions

#### Scenario: User views session details
- **WHEN** user clicks on a history entry
- **THEN** system displays full Q&A conversation of that session

### Requirement: New Game Flow
The system SHALL allow users to start a new game after winning or at any time.

#### Scenario: User starts new game
- **WHEN** user clicks "Start New Game" button
- **THEN** system returns to theme selection
- **AND** previous game is saved to history

### Requirement: UI/UX Design
The system SHALL provide an intuitive and visually appealing interface using Ant Design components.

#### Scenario: User interacts with UI
- **WHEN** user uses the application
- **THEN** system provides:
  - Clean, responsive layout
  - Clear game status indicators
  - Question input field with submit button
  - Q&A history display during current game
  - Theme cards for selection
  - History list with filtering

## Technical Requirements

### Security and Architecture
- The application MUST NOT expose LLM provider API keys in browser code.
- The application SHALL call the LLM provider through a backend proxy (local dev server, Node API route, or serverless function).
- All prompts and validation logic MUST run on the backend proxy to reduce client tampering.

### Frontend Stack
- React + TypeScript
- Ant Design component library
- Client-side routing only if needed (Theme/Game/History can be single-page tabs)
- Local Storage API for persistence (no user accounts)

### LLM Integration
- Initial: A free/low-cost hosted LLM API suitable for prototyping (provider and model configurable via environment variables)
- Judge mode only: LLM MUST not invent facts; it must operate solely on retrieved KB facts
- Deterministic configuration: temperature 0 (or provider equivalent), low max tokens, JSON-only output
- API key management via environment variables on the backend proxy

### Project Structure
```
src/
├── components/
│   ├── ThemeSelector/
│   ├── GameBoard/
│   ├── QuestionInput/
│   ├── QaHistory/
│   ├── HistoryList/
│   └── GameResult/
├── hooks/
│   ├── useGame.ts
│   ├── useLocalStorage.ts
│   └── useLLM.ts
├── services/
│   ├── llmService.ts
│   └── storageService.ts
├── types/
│   └── index.ts
├── constants/
│   ├── themes.ts
│   └── prompts.ts
├── kb/
│   ├── index.ts
│   └── themes/
│       ├── kpop-groups.json
│       ├── kpop-solo-artists.json
│       ├── kpop-songs.json
│       ├── kpop-mvs.json
│       └── kpop-events.json
├── utils/
│   └── helpers.ts
└── App.tsx
```

### Knowledge Base Data Shape (MVP)
- Theme:
  - id, name
  - entries: AnswerEntry[]
- AnswerEntry:
  - id, canonicalName, aliases[]
  - type: person|group|event|work
  - structuredFacts: key-value fields for reliable comparisons (e.g., debutDate, company, members, releaseYear)
  - textFacts: short atomic statements with optional sourceUrl

### LLM Judge Output Contract (MVP)
- The LLM MUST return JSON only, matching:
  - type: "ANSWER" | "WIN" | "INVALID" | "UNKNOWN"
  - answer: "YES" | "NO" (required when type is "ANSWER")

### Localization
- MVP can display game responses in Chinese ("是"/"不是"/"恭喜你，你回答正确了！") while the implementation and code are in English.

## MODIFIED Requirements
None (new application)

## REMOVED Requirements
None (new application)
