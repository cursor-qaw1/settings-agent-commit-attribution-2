const Storage = require('./Storage');

/**
 * DataStore - In-memory data store with optional persistence
 */
class DataStore {
  constructor(options = {}) {
    this.storage = options.persist ? new Storage(options.filename) : null;
    
    // Initialize collections
    this.users = new Map();
    this.boards = new Map();
    this.lists = new Map();
    this.cards = new Map();
    this.labels = new Map();
    this.comments = new Map();
    this.checklists = new Map();
    this.activities = new Map();

    // Load persisted data if available
    if (this.storage) {
      this._loadFromStorage();
    }
  }

  // Generic CRUD operations
  _add(collection, item) {
    this[collection].set(item.id, item);
    this._persist();
    return item;
  }

  _get(collection, id) {
    return this[collection].get(id) || null;
  }

  _getAll(collection) {
    return Array.from(this[collection].values());
  }

  _update(collection, id, updates) {
    const item = this[collection].get(id);
    if (!item) return null;
    Object.assign(item, updates);
    this._persist();
    return item;
  }

  _delete(collection, id) {
    const deleted = this[collection].delete(id);
    if (deleted) this._persist();
    return deleted;
  }

  _find(collection, predicate) {
    return this._getAll(collection).filter(predicate);
  }

  _findOne(collection, predicate) {
    return this._getAll(collection).find(predicate) || null;
  }

  // User operations
  addUser(user) { return this._add('users', user); }
  getUser(id) { return this._get('users', id); }
  getAllUsers() { return this._getAll('users'); }
  findUserByEmail(email) { return this._findOne('users', u => u.email === email); }

  // Board operations
  addBoard(board) { return this._add('boards', board); }
  getBoard(id) { return this._get('boards', id); }
  getAllBoards() { return this._getAll('boards'); }
  getBoardsByUser(userId) { return this._find('boards', b => b.memberIds.includes(userId)); }
  deleteBoard(id) { return this._delete('boards', id); }

  // List operations
  addList(list) { return this._add('lists', list); }
  getList(id) { return this._get('lists', id); }
  getListsByBoard(boardId) { return this._find('lists', l => l.boardId === boardId); }
  deleteList(id) { return this._delete('lists', id); }

  // Card operations
  addCard(card) { return this._add('cards', card); }
  getCard(id) { return this._get('cards', id); }
  getCardsByList(listId) { return this._find('cards', c => c.listId === listId); }
  getCardsByBoard(boardId) {
    const listIds = this.getListsByBoard(boardId).map(l => l.id);
    return this._find('cards', c => listIds.includes(c.listId));
  }
  deleteCard(id) { return this._delete('cards', id); }

  // Label operations
  addLabel(label) { return this._add('labels', label); }
  getLabel(id) { return this._get('labels', id); }
  getLabelsByBoard(boardId) { return this._find('labels', l => l.boardId === boardId); }
  deleteLabel(id) { return this._delete('labels', id); }

  // Comment operations
  addComment(comment) { return this._add('comments', comment); }
  getComment(id) { return this._get('comments', id); }
  getCommentsByCard(cardId) { return this._find('comments', c => c.cardId === cardId); }
  deleteComment(id) { return this._delete('comments', id); }

  // Checklist operations
  addChecklist(checklist) { return this._add('checklists', checklist); }
  getChecklist(id) { return this._get('checklists', id); }
  getChecklistsByCard(cardId) { return this._find('checklists', c => c.cardId === cardId); }
  deleteChecklist(id) { return this._delete('checklists', id); }

  // Activity operations
  addActivity(activity) { return this._add('activities', activity); }
  getActivitiesByBoard(boardId) { 
    return this._find('activities', a => a.boardId === boardId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  getActivitiesByCard(cardId) {
    return this._find('activities', a => a.cardId === cardId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Persistence
  _persist() {
    if (!this.storage) return;
    
    const data = {
      users: this._getAll('users'),
      boards: this._getAll('boards'),
      lists: this._getAll('lists'),
      cards: this._getAll('cards'),
      labels: this._getAll('labels'),
      comments: this._getAll('comments'),
      checklists: this._getAll('checklists'),
      activities: this._getAll('activities')
    };
    
    this.storage.save(data);
  }

  _loadFromStorage() {
    const data = this.storage.load();
    if (!data) return;

    const collections = ['users', 'boards', 'lists', 'cards', 'labels', 'comments', 'checklists', 'activities'];
    
    for (const collection of collections) {
      if (data[collection]) {
        for (const item of data[collection]) {
          this[collection].set(item.id, item);
        }
      }
    }
  }

  // Clear all data
  clear() {
    this.users.clear();
    this.boards.clear();
    this.lists.clear();
    this.cards.clear();
    this.labels.clear();
    this.comments.clear();
    this.checklists.clear();
    this.activities.clear();
    
    if (this.storage) {
      this.storage.clear();
    }
  }

  // Get statistics
  getStats() {
    return {
      users: this.users.size,
      boards: this.boards.size,
      lists: this.lists.size,
      cards: this.cards.size,
      labels: this.labels.size,
      comments: this.comments.size,
      checklists: this.checklists.size,
      activities: this.activities.size
    };
  }
}

module.exports = DataStore;
