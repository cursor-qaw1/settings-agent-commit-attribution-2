const { generateId } = require('../utils/helpers');

/**
 * Card - A task card within a list
 */
class Card {
  static PRIORITIES = ['low', 'medium', 'high', 'urgent'];

  constructor(title, listId, creatorId) {
    if (!title || title.trim() === '') {
      throw new Error('Card title cannot be empty');
    }

    this.id = generateId();
    this.title = title.trim();
    this.description = '';
    this.listId = listId;
    this.creatorId = creatorId;
    this.position = 0;
    
    // Dates
    this.createdAt = new Date().toISOString();
    this.updatedAt = null;
    this.dueDate = null;
    this.startDate = null;
    this.completedAt = null;

    // Relations (store IDs)
    this.assigneeIds = [];
    this.labelIds = [];
    this.checklistIds = [];
    this.commentIds = [];
    this.attachmentIds = [];

    // Status
    this.priority = null;
    this.isArchived = false;
    this.isWatching = false;
    this.isStarred = false;
    this.coverColor = null;
    this.coverImage = null;

    // Estimates
    this.estimatedHours = null;
    this.actualHours = null;
  }

  // Title and Description
  updateTitle(title) {
    if (!title || title.trim() === '') {
      throw new Error('Card title cannot be empty');
    }
    this.title = title.trim();
    this._markUpdated();
  }

  updateDescription(description) {
    this.description = description || '';
    this._markUpdated();
  }

  // Assignees
  addAssignee(userId) {
    if (!this.assigneeIds.includes(userId)) {
      this.assigneeIds.push(userId);
      this._markUpdated();
    }
  }

  removeAssignee(userId) {
    this.assigneeIds = this.assigneeIds.filter(id => id !== userId);
    this._markUpdated();
  }

  // Labels
  addLabel(labelId) {
    if (!this.labelIds.includes(labelId)) {
      this.labelIds.push(labelId);
      this._markUpdated();
    }
  }

  removeLabel(labelId) {
    this.labelIds = this.labelIds.filter(id => id !== labelId);
    this._markUpdated();
  }

  // Dates
  setDueDate(date) {
    this.dueDate = date ? new Date(date).toISOString() : null;
    this._markUpdated();
  }

  setStartDate(date) {
    this.startDate = date ? new Date(date).toISOString() : null;
    this._markUpdated();
  }

  // Priority
  setPriority(priority) {
    if (priority && !Card.PRIORITIES.includes(priority)) {
      throw new Error(`Invalid priority. Must be one of: ${Card.PRIORITIES.join(', ')}`);
    }
    this.priority = priority;
    this._markUpdated();
  }

  // Status checks
  isOverdue() {
    if (!this.dueDate || this.completedAt) return false;
    return new Date(this.dueDate) < new Date();
  }

  isDueSoon() {
    if (!this.dueDate || this.completedAt) return false;
    const due = new Date(this.dueDate);
    const now = new Date();
    const hoursUntilDue = (due - now) / (1000 * 60 * 60);
    return hoursUntilDue > 0 && hoursUntilDue <= 24;
  }

  markComplete() {
    this.completedAt = new Date().toISOString();
    this._markUpdated();
  }

  markIncomplete() {
    this.completedAt = null;
    this._markUpdated();
  }

  // Archive
  archive() {
    this.isArchived = true;
    this._markUpdated();
  }

  unarchive() {
    this.isArchived = false;
    this._markUpdated();
  }

  // Star
  star() {
    this.isStarred = true;
  }

  unstar() {
    this.isStarred = false;
  }

  // Move
  moveTo(listId, position = null) {
    this.listId = listId;
    if (position !== null) {
      this.position = position;
    }
    this._markUpdated();
  }

  // Cover
  setCoverColor(color) {
    this.coverColor = color;
    this.coverImage = null;
    this._markUpdated();
  }

  setCoverImage(imageUrl) {
    this.coverImage = imageUrl;
    this.coverColor = null;
    this._markUpdated();
  }

  removeCover() {
    this.coverColor = null;
    this.coverImage = null;
    this._markUpdated();
  }

  // Time tracking
  setEstimate(hours) {
    this.estimatedHours = hours;
    this._markUpdated();
  }

  logTime(hours) {
    this.actualHours = (this.actualHours || 0) + hours;
    this._markUpdated();
  }

  // Internal
  _markUpdated() {
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      listId: this.listId,
      creatorId: this.creatorId,
      position: this.position,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      dueDate: this.dueDate,
      startDate: this.startDate,
      completedAt: this.completedAt,
      assigneeIds: this.assigneeIds,
      labelIds: this.labelIds,
      checklistIds: this.checklistIds,
      commentIds: this.commentIds,
      priority: this.priority,
      isArchived: this.isArchived,
      isStarred: this.isStarred,
      isOverdue: this.isOverdue(),
      isDueSoon: this.isDueSoon(),
      coverColor: this.coverColor,
      coverImage: this.coverImage,
      estimatedHours: this.estimatedHours,
      actualHours: this.actualHours
    };
  }
}

module.exports = Card;
