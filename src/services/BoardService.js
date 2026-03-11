const { Board, List, Card, Label, Activity } = require('../models');
const { validateBoard, validateList, validateCard, isValid, formatErrors } = require('../utils/validators');

/**
 * BoardService - High-level operations for managing boards
 */
class BoardService {
  constructor(dataStore) {
    this.store = dataStore;
  }

  // ============ Board Operations ============

  createBoard(name, ownerId, options = {}) {
    const errors = validateBoard({ name, ...options });
    if (!isValid(errors)) {
      throw new Error(JSON.stringify(formatErrors(errors)));
    }

    const board = new Board(name, ownerId, options);
    this.store.addBoard(board);

    // Create default lists
    const defaultLists = options.defaultLists || ['To Do', 'In Progress', 'Done'];
    defaultLists.forEach((listName, index) => {
      const list = new List(listName, board.id);
      list.position = index;
      this.store.addList(list);
      board.addList(list.id);
    });

    // Create default labels
    const defaultLabels = [
      { name: 'Bug', color: 'red' },
      { name: 'Feature', color: 'green' },
      { name: 'Enhancement', color: 'blue' },
      { name: 'Documentation', color: 'yellow' }
    ];
    defaultLabels.forEach(labelData => {
      const label = new Label(labelData.name, labelData.color, board.id);
      this.store.addLabel(label);
      board.addLabel(label.id);
    });

    // Log activity
    this._logActivity(Activity.TYPES.BOARD_CREATED, ownerId, {
      boardId: board.id,
      boardName: board.name
    });

    return board;
  }

  getBoard(boardId) {
    return this.store.getBoard(boardId);
  }

  getBoardWithDetails(boardId) {
    const board = this.store.getBoard(boardId);
    if (!board) return null;

    const lists = this.store.getListsByBoard(boardId)
      .sort((a, b) => a.position - b.position);

    const cards = this.store.getCardsByBoard(boardId);
    const labels = this.store.getLabelsByBoard(boardId);

    return {
      ...board.toJSON(),
      lists: lists.map(list => ({
        ...list.toJSON(),
        cards: cards
          .filter(c => c.listId === list.id && !c.isArchived)
          .sort((a, b) => a.position - b.position)
          .map(c => c.toJSON())
      })),
      labels: labels.map(l => l.toJSON())
    };
  }

  getUserBoards(userId) {
    return this.store.getBoardsByUser(userId)
      .filter(b => !b.isClosed)
      .sort((a, b) => {
        if (a.isStarred && !b.isStarred) return -1;
        if (!a.isStarred && b.isStarred) return 1;
        return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
      });
  }

  updateBoard(boardId, updates, userId) {
    const board = this.store.getBoard(boardId);
    if (!board) throw new Error('Board not found');

    if (updates.name) board.rename(updates.name);
    if (updates.description !== undefined) board.setDescription(updates.description);
    if (updates.backgroundColor) board.setBackgroundColor(updates.backgroundColor);
    if (updates.visibility) board.setVisibility(updates.visibility);

    this._logActivity(Activity.TYPES.BOARD_UPDATED, userId, {
      boardId: board.id,
      changes: Object.keys(updates)
    });

    return board;
  }

  deleteBoard(boardId) {
    // Delete all cards
    const cards = this.store.getCardsByBoard(boardId);
    cards.forEach(card => {
      this.store.getCommentsByCard(card.id).forEach(c => this.store.deleteComment(c.id));
      this.store.getChecklistsByCard(card.id).forEach(c => this.store.deleteChecklist(c.id));
      this.store.deleteCard(card.id);
    });

    // Delete all lists
    this.store.getListsByBoard(boardId).forEach(l => this.store.deleteList(l.id));

    // Delete all labels
    this.store.getLabelsByBoard(boardId).forEach(l => this.store.deleteLabel(l.id));

    // Delete board
    return this.store.deleteBoard(boardId);
  }

  // ============ List Operations ============

  createList(name, boardId, userId) {
    const errors = validateList({ name });
    if (!isValid(errors)) {
      throw new Error(JSON.stringify(formatErrors(errors)));
    }

    const board = this.store.getBoard(boardId);
    if (!board) throw new Error('Board not found');

    const existingLists = this.store.getListsByBoard(boardId);
    const list = new List(name, boardId);
    list.position = existingLists.length;

    this.store.addList(list);
    board.addList(list.id);

    this._logActivity(Activity.TYPES.LIST_CREATED, userId, {
      boardId,
      listId: list.id,
      listName: list.name
    });

    return list;
  }

  moveList(listId, newPosition, userId) {
    const list = this.store.getList(listId);
    if (!list) throw new Error('List not found');

    const lists = this.store.getListsByBoard(list.boardId)
      .sort((a, b) => a.position - b.position);

    // Remove from current position
    const currentIndex = lists.findIndex(l => l.id === listId);
    lists.splice(currentIndex, 1);

    // Insert at new position
    lists.splice(newPosition, 0, list);

    // Update positions
    lists.forEach((l, index) => {
      l.position = index;
    });

    this._logActivity(Activity.TYPES.LIST_MOVED, userId, {
      boardId: list.boardId,
      listId: list.id,
      newPosition
    });

    return list;
  }

  archiveList(listId, userId) {
    const list = this.store.getList(listId);
    if (!list) throw new Error('List not found');

    list.archive();

    this._logActivity(Activity.TYPES.LIST_ARCHIVED, userId, {
      boardId: list.boardId,
      listId: list.id,
      listName: list.name
    });

    return list;
  }

  // ============ Card Operations ============

  createCard(title, listId, userId) {
    const errors = validateCard({ title });
    if (!isValid(errors)) {
      throw new Error(JSON.stringify(formatErrors(errors)));
    }

    const list = this.store.getList(listId);
    if (!list) throw new Error('List not found');

    const existingCards = this.store.getCardsByList(listId);
    const card = new Card(title, listId, userId);
    card.position = existingCards.length;

    this.store.addCard(card);
    list.addCard(card.id);

    this._logActivity(Activity.TYPES.CARD_CREATED, userId, {
      boardId: list.boardId,
      listId,
      cardId: card.id,
      cardTitle: card.title
    });

    return card;
  }

  getCardWithDetails(cardId) {
    const card = this.store.getCard(cardId);
    if (!card) return null;

    const list = this.store.getList(card.listId);
    const comments = this.store.getCommentsByCard(cardId);
    const checklists = this.store.getChecklistsByCard(cardId);
    const labels = card.labelIds.map(id => this.store.getLabel(id)).filter(Boolean);
    const assignees = card.assigneeIds.map(id => this.store.getUser(id)).filter(Boolean);

    return {
      ...card.toJSON(),
      listName: list?.name,
      comments: comments.map(c => c.toJSON()),
      checklists: checklists.map(c => c.toJSON()),
      labels: labels.map(l => l.toJSON()),
      assignees: assignees.map(u => u.toJSON())
    };
  }

  updateCard(cardId, updates, userId) {
    const card = this.store.getCard(cardId);
    if (!card) throw new Error('Card not found');

    if (updates.title) card.updateTitle(updates.title);
    if (updates.description !== undefined) card.updateDescription(updates.description);
    if (updates.dueDate !== undefined) card.setDueDate(updates.dueDate);
    if (updates.priority !== undefined) card.setPriority(updates.priority);

    const list = this.store.getList(card.listId);
    this._logActivity(Activity.TYPES.CARD_UPDATED, userId, {
      boardId: list?.boardId,
      listId: card.listId,
      cardId: card.id,
      changes: Object.keys(updates)
    });

    return card;
  }

  moveCard(cardId, toListId, position, userId) {
    const card = this.store.getCard(cardId);
    if (!card) throw new Error('Card not found');

    const fromList = this.store.getList(card.listId);
    const toList = this.store.getList(toListId);
    if (!toList) throw new Error('Destination list not found');

    // Remove from old list
    fromList.removeCard(cardId);

    // Add to new list
    card.moveTo(toListId, position);
    
    // Reorder cards in destination list
    const destCards = this.store.getCardsByList(toListId)
      .filter(c => c.id !== cardId)
      .sort((a, b) => a.position - b.position);
    destCards.splice(position, 0, card);
    destCards.forEach((c, index) => {
      c.position = index;
    });

    toList.addCard(cardId);

    this._logActivity(Activity.TYPES.CARD_MOVED, userId, {
      boardId: toList.boardId,
      listId: toListId,
      cardId: card.id,
      fromListName: fromList.name,
      toListName: toList.name
    });

    return card;
  }

  archiveCard(cardId, userId) {
    const card = this.store.getCard(cardId);
    if (!card) throw new Error('Card not found');

    card.archive();
    const list = this.store.getList(card.listId);

    this._logActivity(Activity.TYPES.CARD_ARCHIVED, userId, {
      boardId: list?.boardId,
      listId: card.listId,
      cardId: card.id,
      cardTitle: card.title
    });

    return card;
  }

  // ============ Activity ============

  _logActivity(type, userId, data) {
    const activity = new Activity(type, userId, data);
    this.store.addActivity(activity);
    return activity;
  }

  getBoardActivity(boardId, limit = 50) {
    return this.store.getActivitiesByBoard(boardId).slice(0, limit);
  }

  getCardActivity(cardId, limit = 50) {
    return this.store.getActivitiesByCard(cardId).slice(0, limit);
  }
}

module.exports = BoardService;
