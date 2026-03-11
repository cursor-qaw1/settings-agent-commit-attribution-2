const { generateId } = require('../utils/helpers');

/**
 * List - A column/list within a board (e.g., "To Do", "In Progress", "Done")
 */
class List {
  constructor(name, boardId) {
    if (!name || name.trim() === '') {
      throw new Error('List name cannot be empty');
    }

    this.id = generateId();
    this.name = name.trim();
    this.boardId = boardId;
    this.position = 0;
    this.cardIds = [];
    this.createdAt = new Date().toISOString();
    this.isArchived = false;
    this.wipLimit = null; // Work in progress limit
    this.color = null;
  }

  rename(name) {
    if (!name || name.trim() === '') {
      throw new Error('List name cannot be empty');
    }
    this.name = name.trim();
  }

  setWipLimit(limit) {
    if (limit !== null && (limit < 0 || !Number.isInteger(limit))) {
      throw new Error('WIP limit must be a positive integer or null');
    }
    this.wipLimit = limit;
  }

  isOverWipLimit() {
    if (this.wipLimit === null) return false;
    return this.cardIds.length > this.wipLimit;
  }

  setColor(color) {
    this.color = color;
  }

  addCard(cardId) {
    if (!this.cardIds.includes(cardId)) {
      this.cardIds.push(cardId);
    }
  }

  removeCard(cardId) {
    this.cardIds = this.cardIds.filter(id => id !== cardId);
  }

  reorderCards(cardIds) {
    // Validate all IDs exist
    const validIds = cardIds.filter(id => this.cardIds.includes(id));
    this.cardIds = validIds;
  }

  moveCardToPosition(cardId, position) {
    const currentIndex = this.cardIds.indexOf(cardId);
    if (currentIndex === -1) return false;

    this.cardIds.splice(currentIndex, 1);
    this.cardIds.splice(position, 0, cardId);
    return true;
  }

  archive() {
    this.isArchived = true;
  }

  unarchive() {
    this.isArchived = false;
  }

  getCardCount() {
    return this.cardIds.length;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      boardId: this.boardId,
      position: this.position,
      cardIds: this.cardIds,
      cardCount: this.getCardCount(),
      createdAt: this.createdAt,
      isArchived: this.isArchived,
      wipLimit: this.wipLimit,
      isOverWipLimit: this.isOverWipLimit(),
      color: this.color
    };
  }
}

module.exports = List;
