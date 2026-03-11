/**
 * TaskFlow Demo
 * 
 * Run with: node src/demo.js
 */

const { createApp } = require('./index');
const { formatRelativeTime } = require('./utils/helpers');

console.log('╔════════════════════════════════════╗');
console.log('║       TaskFlow Demo                ║');
console.log('╚════════════════════════════════════╝\n');

// Create app instance
const app = createApp();

// ============ Create Users ============
console.log('Creating users...');
const alice = app.createUser('Alice Johnson', 'alice@example.com');
const bob = app.createUser('Bob Smith', 'bob@example.com');
const charlie = app.createUser('Charlie Brown', 'charlie@example.com');

console.log(`  ✓ Created ${alice.name} (${alice.getInitials()})`);
console.log(`  ✓ Created ${bob.name} (${bob.getInitials()})`);
console.log(`  ✓ Created ${charlie.name} (${charlie.getInitials()})`);

// ============ Create Board ============
console.log('\nCreating board...');
const board = app.createBoard('Product Development', alice.id, {
  description: 'Main board for tracking product features and bugs',
  backgroundColor: '#0079BF'
});

console.log(`  ✓ Created board: "${board.name}"`);
console.log(`  ✓ Default lists: ${board.listIds.length}`);
console.log(`  ✓ Default labels: ${board.labelIds.length}`);

// Get board details
const boardDetails = app.getBoard(board.id);
console.log('\n  Lists:');
boardDetails.lists.forEach(list => {
  console.log(`    - ${list.name}`);
});

// ============ Add Team Members ============
console.log('\nAdding team members...');
board.addMember(bob.id);
board.addMember(charlie.id);
console.log(`  ✓ Added Bob and Charlie to the board`);

// ============ Create Cards ============
console.log('\nCreating cards...');

const todoList = boardDetails.lists.find(l => l.name === 'To Do');
const inProgressList = boardDetails.lists.find(l => l.name === 'In Progress');
const doneList = boardDetails.lists.find(l => l.name === 'Done');

// Create some cards
const card1 = app.createCard('Design new landing page', todoList.id, alice.id);
card1.updateDescription('Create mockups for the new marketing landing page');
card1.setPriority('high');
card1.setDueDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)); // 3 days from now
card1.addAssignee(bob.id);

const card2 = app.createCard('Fix login bug on mobile', todoList.id, bob.id);
card2.setPriority('urgent');
card2.setDueDate(new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)); // Tomorrow
card2.addAssignee(charlie.id);

const card3 = app.createCard('Write API documentation', inProgressList.id, alice.id);
card3.setPriority('medium');
card3.addAssignee(alice.id);

const card4 = app.createCard('Set up CI/CD pipeline', doneList.id, charlie.id);
card4.markComplete();

console.log(`  ✓ Created "${card1.title}" (${card1.priority} priority)`);
console.log(`  ✓ Created "${card2.title}" (${card2.priority} priority)`);
console.log(`  ✓ Created "${card3.title}" (${card3.priority} priority)`);
console.log(`  ✓ Created "${card4.title}" (completed)`);

// ============ Add Labels ============
console.log('\nAdding labels to cards...');
const labels = app.dataStore.getLabelsByBoard(board.id);
const bugLabel = labels.find(l => l.name === 'Bug');
const featureLabel = labels.find(l => l.name === 'Feature');

card1.addLabel(featureLabel.id);
card2.addLabel(bugLabel.id);
console.log(`  ✓ Added "Feature" label to "${card1.title}"`);
console.log(`  ✓ Added "Bug" label to "${card2.title}"`);

// ============ Move a Card ============
console.log('\nMoving card...');
app.moveCard(card1.id, inProgressList.id, 0, alice.id);
console.log(`  ✓ Moved "${card1.title}" to "In Progress"`);

// ============ Search ============
console.log('\nSearching cards...');
const searchResults = app.searchCards('bug', { boardId: board.id });
console.log(`  Found ${searchResults.length} card(s) matching "bug":`);
searchResults.forEach(card => {
  console.log(`    - ${card.title}`);
});

// ============ Get User's Cards ============
console.log('\nGetting Alice\'s assigned cards...');
const aliceCards = app.getMyCards(alice.id);
console.log(`  Alice has ${aliceCards.length} card(s):`);
aliceCards.forEach(card => {
  const dueInfo = card.dueDate 
    ? ` (due: ${new Date(card.dueDate).toLocaleDateString()})`
    : '';
  console.log(`    - ${card.title}${dueInfo}`);
});

// ============ Activity Feed ============
console.log('\nRecent activity:');
const activities = app.boardService.getBoardActivity(board.id, 5);
activities.forEach(activity => {
  const user = app.dataStore.getUser(activity.userId);
  console.log(`  • ${formatRelativeTime(activity.createdAt)}: ${activity.type.replace(/_/g, ' ')}`);
});

// ============ Stats ============
console.log('\n─────────────────────────────────');
console.log('Final Statistics:');
const stats = app.getStats();
console.log(`  Users: ${stats.users}`);
console.log(`  Boards: ${stats.boards}`);
console.log(`  Lists: ${stats.lists}`);
console.log(`  Cards: ${stats.cards}`);
console.log(`  Labels: ${stats.labels}`);
console.log(`  Activities: ${stats.activities}`);

console.log('\n✅ Demo completed!\n');

// Export for testing
module.exports = { app, board, alice, bob, charlie };
