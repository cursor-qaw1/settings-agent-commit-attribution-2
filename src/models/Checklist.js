const { generateId } = require('../utils/helpers');

/**
 * ChecklistItem - Individual item in a checklist
 */
class ChecklistItem {
  constructor(text) {
    this.id = generateId();
    this.text = text;
    this.completed = false;
    this.completedAt = null;
    this.assigneeId = null;
    this.dueDate = null;
  }

  toggle() {
    this.completed = !this.completed;
    this.completedAt = this.completed ? new Date().toISOString() : null;
  }

  setAssignee(userId) {
    this.assigneeId = userId;
  }

  setDueDate(date) {
    this.dueDate = date;
  }
}

/**
 * Checklist - A list of checkable items within a card
 */
class Checklist {
  constructor(title, cardId) {
    this.id = generateId();
    this.title = title;
    this.cardId = cardId;
    this.items = [];
    this.createdAt = new Date().toISOString();
  }

  addItem(text) {
    const item = new ChecklistItem(text);
    this.items.push(item);
    return item;
  }

  removeItem(itemId) {
    this.items = this.items.filter(item => item.id !== itemId);
  }

  toggleItem(itemId) {
    const item = this.items.find(i => i.id === itemId);
    if (item) {
      item.toggle();
    }
    return item;
  }

  reorderItems(itemIds) {
    const reordered = [];
    for (const id of itemIds) {
      const item = this.items.find(i => i.id === id);
      if (item) reordered.push(item);
    }
    this.items = reordered;
  }

  getProgress() {
    if (this.items.length === 0) return { completed: 0, total: 0, percentage: 0 };
    const completed = this.items.filter(i => i.completed).length;
    return {
      completed,
      total: this.items.length,
      percentage: Math.round((completed / this.items.length) * 100)
    };
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      cardId: this.cardId,
      items: this.items,
      progress: this.getProgress(),
      createdAt: this.createdAt
    };
  }
}

module.exports = { Checklist, ChecklistItem };
