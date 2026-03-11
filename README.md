# TaskFlow

A Trello-like task management application built for testing Cursor IDE features.

## Quick Start

```bash
# Run the demo
node src/demo.js

# Or use as a module
node -e "const { createApp } = require('./src'); const app = createApp(); console.log(app.getStats());"
```

## Project Structure

```
taskflow/
├── src/
│   ├── models/           # Data models
│   │   ├── Board.js      # Board (project container)
│   │   ├── List.js       # List/column within a board
│   │   ├── Card.js       # Task card
│   │   ├── User.js       # User account
│   │   ├── Label.js      # Color-coded labels
│   │   ├── Comment.js    # Card comments
│   │   ├── Checklist.js  # Checklists within cards
│   │   └── Activity.js   # Activity feed entries
│   │
│   ├── services/         # Business logic
│   │   ├── BoardService.js        # Board/list/card operations
│   │   ├── NotificationService.js # User notifications
│   │   └── SearchService.js       # Search & filtering
│   │
│   ├── utils/            # Utilities
│   │   ├── helpers.js    # Helper functions
│   │   └── validators.js # Input validation
│   │
│   ├── data/             # Data layer
│   │   ├── DataStore.js  # In-memory data store
│   │   └── Storage.js    # JSON file persistence
│   │
│   ├── index.js          # Main exports
│   └── demo.js           # Demo script
│
└── .cursor/
    ├── rules/            # Cursor rules
    └── skills/           # Cursor skills
```

## Features

### Core Entities
- **Boards** - Project containers with background colors, members, visibility
- **Lists** - Columns like "To Do", "In Progress", "Done" with WIP limits
- **Cards** - Task cards with descriptions, due dates, priorities, assignees
- **Labels** - Color-coded tags (Bug, Feature, etc.)
- **Checklists** - Sub-tasks within cards with progress tracking
- **Comments** - Discussion on cards with reactions
- **Activity** - Full audit trail of all actions

### Services
- **BoardService** - Create boards, lists, cards; move cards; archive items
- **NotificationService** - Real-time notifications, due date reminders
- **SearchService** - Full-text search, filtering by assignee/label/priority

## Usage as Module

```javascript
const { createApp } = require('./src');

// Create app instance
const app = createApp({ persist: true }); // Enable file persistence

// Create a user
const user = app.createUser('John Doe', 'john@example.com');

// Create a board with default lists
const board = app.createBoard('My Project', user.id);

// Get board with all details
const details = app.getBoard(board.id);

// Create a card
const todoListId = details.lists[0].id;
const card = app.createCard('My first task', todoListId, user.id);

// Move card to "In Progress"
const inProgressListId = details.lists[1].id;
app.moveCard(card.id, inProgressListId, 0, user.id);

// Search cards
const results = app.searchCards('task');
```

## Testing Cursor Features

This project is designed to test all Cursor IDE features:

### Tab Completion
- Multiple interconnected files with classes and functions
- JSDoc comments for type hints
- Import/export statements

### Agent Mode
Try these prompts:
- "Add a due date reminder system that checks every hour"
- "Add drag and drop support for reordering cards"
- "Refactor the Card model to support subtasks"

### Plan Mode
Complex features to plan:
- "Add real-time collaboration with WebSocket support"
- "Add user authentication with JWT tokens"
- "Convert this project to TypeScript"
- "Add a REST API with Express"

### Multi-File Editing
Files are interconnected:
- Models import from utils/helpers
- Services import from models
- Index imports from services

### Checkpoints
- Make changes across multiple files
- Use checkpoints to restore state
- Test partial acceptance of changes

### Rules & Skills
- `.cursor/rules/` contains coding conventions
- `.cursor/skills/` contains custom skills

### Ideas to Try

1. **Add attachment support to cards**
   - Create Attachment model
   - Update Card to reference attachments
   - Add upload/download methods

2. **Add board templates**
   - Create template boards
   - Clone template to new board
   - Preserve lists and labels

3. **Add card dependencies**
   - Block cards until dependencies complete
   - Visualize dependency graph

4. **Add time tracking**
   - Log time spent on cards
   - Generate time reports

5. **Add keyboard shortcuts**
   - Navigation between cards
   - Quick actions (archive, assign, label)

## License

MIT
