# Design Document: Productivity Dashboard

## Overview

The Productivity Dashboard is a lightweight, client-side web application that provides essential productivity tools in a single interface. Built with vanilla HTML, CSS, and JavaScript, it runs entirely in the browser without requiring a backend server. The application uses the browser's Local Storage API to persist user data across sessions, making it suitable for use as both a standalone web app and a browser extension. The dashboard combines four core features: a time-based greeting, a focus timer for time management, a to-do list for task tracking, and quick links for fast website access.

## Architecture

```mermaid
graph TD
    A[index.html] --> B[UI Layer]
    B --> C[css/styles.css]
    B --> D[js/app.js]
    D --> E[Greeting Module]
    D --> F[Focus Timer Module]
    D --> G[To-Do List Module]
    D --> H[Quick Links Module]
    E --> I[Local Storage API]
    F --> I
    G --> I
    H --> I
    I --> J[Browser Storage]
```

The architecture follows a modular, single-page application pattern where all functionality is contained within one HTML file, one CSS file, and one JavaScript file. Each feature module operates independently but shares the same Local Storage interface for data persistence.

## Components and Interfaces

### Component 1: Greeting Module

**Purpose**: Displays current date, time, and a contextual greeting based on the time of day

**Interface**:
```javascript
interface GreetingModule {
  init(): void
  updateDateTime(): void
  getGreeting(): string
}
```

**Responsibilities**:
- Display current date in readable format
- Display current time with automatic updates
- Generate time-appropriate greeting (morning, afternoon, evening)
- Update display every second for real-time accuracy

### Component 2: Focus Timer Module

**Purpose**: Provides a 25-minute countdown timer for focused work sessions

**Interface**:
```javascript
interface FocusTimerModule {
  init(): void
  start(): void
  stop(): void
  reset(): void
  tick(): void
  updateDisplay(): void
  getTimeRemaining(): number
}
```

**Responsibilities**:
- Initialize timer to 25 minutes (1500 seconds)
- Start countdown with visual updates
- Pause/stop timer while preserving remaining time
- Reset timer to initial 25-minute state
- Update display every second during countdown
- Notify user when timer completes (visual/audio alert)

### Component 3: To-Do List Module

**Purpose**: Manages task creation, editing, completion tracking, and persistence

**Interface**:
```javascript
interface ToDoListModule {
  init(): void
  addTask(text: string): void
  editTask(id: string, newText: string): void
  toggleTask(id: string): void
  deleteTask(id: string): void
  loadTasks(): Task[]
  saveTasks(): void
  renderTasks(): void
}

interface Task {
  id: string
  text: string
  completed: boolean
  createdAt: number
}
```

**Responsibilities**:
- Create new tasks with unique identifiers
- Edit existing task text
- Toggle task completion status
- Delete tasks from list
- Persist tasks to Local Storage
- Load tasks from Local Storage on initialization
- Render task list with current state

### Component 4: Quick Links Module

**Purpose**: Manages a collection of favorite website shortcuts

**Interface**:
```javascript
interface QuickLinksModule {
  init(): void
  addLink(name: string, url: string): void
  editLink(id: string, name: string, url: string): void
  deleteLink(id: string): void
  loadLinks(): Link[]
  saveLinks(): void
  renderLinks(): void
}

interface Link {
  id: string
  name: string
  url: string
}
```

**Responsibilities**:
- Add new quick links with name and URL
- Edit existing link properties
- Delete links from collection
- Persist links to Local Storage
- Load links from Local Storage on initialization
- Render link buttons with click handlers

### Component 5: Storage Manager

**Purpose**: Provides abstraction layer for Local Storage operations

**Interface**:
```javascript
interface StorageManager {
  get(key: string): any
  set(key: string, value: any): void
  remove(key: string): void
  clear(): void
}
```

**Responsibilities**:
- Serialize/deserialize data for Local Storage
- Handle storage errors gracefully
- Provide consistent interface for all modules
- Manage storage keys to prevent conflicts

## Data Models

### Task Model

```javascript
interface Task {
  id: string          // Unique identifier (UUID or timestamp-based)
  text: string        // Task description
  completed: boolean  // Completion status
  createdAt: number   // Unix timestamp
}
```

**Validation Rules**:
- `id` must be unique and non-empty
- `text` must be non-empty string (max 200 characters)
- `completed` must be boolean
- `createdAt` must be valid Unix timestamp

**Storage Key**: `productivity-dashboard-tasks`

### Link Model

```javascript
interface Link {
  id: string    // Unique identifier
  name: string  // Display name for the link
  url: string   // Full URL including protocol
}
```

**Validation Rules**:
- `id` must be unique and non-empty
- `name` must be non-empty string (max 50 characters)
- `url` must be valid URL format with protocol (http:// or https://)

**Storage Key**: `productivity-dashboard-links`

### Timer State Model

```javascript
interface TimerState {
  timeRemaining: number  // Seconds remaining
  isRunning: boolean     // Timer active status
}
```

**Validation Rules**:
- `timeRemaining` must be non-negative integer (0-1500)
- `isRunning` must be boolean

**Storage Key**: `productivity-dashboard-timer`

## Correctness Properties

### Property 1: Data Persistence
**Statement**: For all tasks T and links L stored in Local Storage, if the page is reloaded, then T and L must be restored to their exact previous state.

**Formal**: ∀ data ∈ {tasks, links}, save(data) → reload() → load() = data

### Property 2: Task Uniqueness
**Statement**: For all tasks in the to-do list, each task must have a unique identifier.

**Formal**: ∀ t1, t2 ∈ tasks, t1 ≠ t2 → t1.id ≠ t2.id

### Property 3: Timer Bounds
**Statement**: The timer's remaining time must always be between 0 and 1500 seconds (25 minutes).

**Formal**: ∀ state ∈ TimerState, 0 ≤ state.timeRemaining ≤ 1500

### Property 4: URL Validity
**Statement**: All quick links must contain valid URLs with proper protocol.

**Formal**: ∀ link ∈ links, link.url matches /^https?:\/\/.+/

### Property 5: Task Completion Toggle
**Statement**: Toggling a task's completion status must invert its current state.

**Formal**: ∀ task ∈ tasks, toggle(task) → task.completed = ¬task.completed_previous

## Error Handling

### Error Scenario 1: Local Storage Quota Exceeded

**Condition**: When Local Storage reaches browser's storage limit (typically 5-10MB)
**Response**: Display user-friendly error message: "Storage limit reached. Please delete some items."
**Recovery**: Prevent new items from being added; allow deletion of existing items to free space

### Error Scenario 2: Invalid URL Format

**Condition**: User attempts to add quick link with malformed URL
**Response**: Display validation error: "Please enter a valid URL starting with http:// or https://"
**Recovery**: Keep add link form open with user's input preserved; highlight URL field

### Error Scenario 3: Empty Task Text

**Condition**: User attempts to add task with empty or whitespace-only text
**Response**: Display validation error: "Task description cannot be empty"
**Recovery**: Keep input field focused; do not create task

### Error Scenario 4: Local Storage Unavailable

**Condition**: Browser has Local Storage disabled or unavailable (private mode restrictions)
**Response**: Display warning banner: "Storage unavailable. Your data will not be saved."
**Recovery**: Allow app to function with in-memory storage only; data lost on page reload

### Error Scenario 5: Timer Already Running

**Condition**: User clicks start button while timer is already active
**Response**: No action taken; start button remains disabled
**Recovery**: User must stop or reset timer before starting new session

## Testing Strategy

### Unit Testing Approach

Since the requirement specifies no test setup, testing will be manual and browser-based. However, the code should be structured to support future automated testing if needed.

**Key Test Cases**:
- Greeting displays correct time-based message (morning: 5am-12pm, afternoon: 12pm-5pm, evening: 5pm-5am)
- Timer counts down accurately from 25:00 to 0:00
- Timer stop preserves remaining time
- Timer reset returns to 25:00
- Tasks persist across page reloads
- Task completion toggle updates visual state
- Task deletion removes from list and storage
- Quick links open correct URLs in new tabs
- Empty task input shows validation error
- Invalid URL shows validation error

### Property-Based Testing Approach

**Property Test Library**: Not applicable (no test setup required per constraints)

**Properties to Verify Manually**:
- Data persistence: Add items, reload page, verify items remain
- Task uniqueness: Add multiple tasks, verify each has unique ID in storage
- Timer bounds: Start, stop, reset timer multiple times, verify time stays within 0-1500
- URL validation: Test various URL formats, verify only valid URLs accepted

### Integration Testing Approach

**Manual Integration Tests**:
- Complete workflow: Add task → mark complete → delete task → verify storage updated
- Timer workflow: Start timer → stop → reset → verify state consistency
- Quick links workflow: Add link → click link → verify opens correct URL
- Storage workflow: Add data → clear browser storage → reload → verify data gone
- Cross-feature: Use all features simultaneously, verify no conflicts

## Performance Considerations

**Load Time Optimization**:
- Minimize CSS and JavaScript file sizes (target: <50KB total)
- Inline critical CSS for above-the-fold content
- Use efficient DOM manipulation (batch updates, document fragments)
- Lazy-load non-critical features if needed

**Runtime Performance**:
- Debounce rapid user inputs (task editing, link editing)
- Use event delegation for dynamic list items
- Minimize Local Storage read/write operations (batch updates)
- Optimize timer updates (requestAnimationFrame or setInterval with cleanup)

**Memory Management**:
- Clear timer intervals when stopped or reset
- Remove event listeners when elements are deleted
- Limit stored data size (max 100 tasks, max 20 links)

**Responsive UI**:
- CSS transitions for smooth visual feedback (<300ms)
- Immediate visual feedback for user actions
- Non-blocking operations (async storage operations if needed)

## Security Considerations

**XSS Prevention**:
- Sanitize all user input before rendering to DOM
- Use textContent instead of innerHTML for user-generated content
- Validate and encode URLs before creating link elements

**Data Privacy**:
- All data stored locally in user's browser
- No data transmitted to external servers
- Clear data option for user privacy control

**URL Validation**:
- Whitelist http:// and https:// protocols only
- Prevent javascript:, data:, and file: protocol URLs
- Validate URL format before storage and rendering

**Storage Security**:
- Use namespaced storage keys to prevent conflicts
- Validate data structure when loading from storage
- Handle corrupted storage data gracefully

## Dependencies

**Browser APIs**:
- Local Storage API (window.localStorage)
- Date API (Date object for time/date display)
- Timer APIs (setInterval, clearInterval)
- DOM APIs (querySelector, addEventListener, createElement)

**No External Libraries**:
- Pure vanilla JavaScript (ES6+)
- No frameworks or libraries required
- No build tools or bundlers needed
- No package manager dependencies

**Browser Compatibility Requirements**:
- Chrome 60+ (2017)
- Firefox 55+ (2017)
- Edge 79+ (2020)
- Safari 11+ (2017)

**Optional Enhancements** (not required for MVP):
- Web Notifications API for timer completion alerts
- Service Worker for offline functionality
- Web App Manifest for installable PWA
