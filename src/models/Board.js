const { generateId } = require('../utils/helpers');

/**
 * Board - A project board containing lists and cards
 */
class Board {
  static VISIBILITY = ['private', 'workspace', 'public'];

  constructor(name, ownerId, options = {}) {
    if (!name || name.trim() === '') {
      throw new Error('Board name cannot be empty');
    }

    this.id = generateId();
    this.name = name.trim();
    this.description = options.description || '';
    this.ownerId = ownerId;
    this.createdAt = new Date().toISOString();
    this.updatedAt = null;

    // Visual
    this.backgroundColor = options.backgroundColor || '#0079BF';
    this.backgroundImage = options.backgroundImage || null;

    // Members
    this.memberIds = [ownerId];
    this.adminIds = [ownerId];

    // Structure
    this.listIds = [];
    this.labelIds = [];

    // Settings
    this.visibility = options.visibility || 'private';
    this.isStarred = false;
    this.isClosed = false;
    this.isTemplate = false;

    // Features
    this.enabledFeatures = {
      voting: false,
      comments: true,
      attachments: true,
      checklists: true,
      dueDate: true,
      labels: true,
      members: true
    };
  }

  // Name and description
  rename(name) {
    if (!name || name.trim() === '') {
      throw new Error('Board name cannot be empty');
    }
    this.name = name.trim();
    this._markUpdated();
  }

  setDescription(description) {
    this.description = description || '';
    this._markUpdated();
  }

  // Background
  setBackgroundColor(color) {
    this.backgroundColor = color;
    this.backgroundImage = null;
    this._markUpdated();
  }

  setBackgroundImage(imageUrl) {
    this.backgroundImage = imageUrl;
    this._markUpdated();
  }

  // Members
  addMember(userId) {
    if (!this.memberIds.includes(userId)) {
      this.memberIds.push(userId);
      this._markUpdated();
    }
  }

  removeMember(userId) {
    if (userId === this.ownerId) {
      throw new Error('Cannot remove board owner');
    }
    this.memberIds = this.memberIds.filter(id => id !== userId);
    this.adminIds = this.adminIds.filter(id => id !== userId);
    this._markUpdated();
  }

  makeAdmin(userId) {
    if (!this.memberIds.includes(userId)) {
      throw new Error('User must be a member first');
    }
    if (!this.adminIds.includes(userId)) {
      this.adminIds.push(userId);
      this._markUpdated();
    }
  }

  removeAdmin(userId) {
    if (userId === this.ownerId) {
      throw new Error('Cannot remove owner as admin');
    }
    this.adminIds = this.adminIds.filter(id => id !== userId);
    this._markUpdated();
  }

  isMember(userId) {
    return this.memberIds.includes(userId);
  }

  isAdmin(userId) {
    return this.adminIds.includes(userId);
  }

  isOwner(userId) {
    return this.ownerId === userId;
  }

  // Lists
  addList(listId) {
    if (!this.listIds.includes(listId)) {
      this.listIds.push(listId);
      this._markUpdated();
    }
  }

  removeList(listId) {
    this.listIds = this.listIds.filter(id => id !== listId);
    this._markUpdated();
  }

  reorderLists(listIds) {
    const validIds = listIds.filter(id => this.listIds.includes(id));
    this.listIds = validIds;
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

  // Visibility
  setVisibility(visibility) {
    if (!Board.VISIBILITY.includes(visibility)) {
      throw new Error(`Invalid visibility. Must be one of: ${Board.VISIBILITY.join(', ')}`);
    }
    this.visibility = visibility;
    this._markUpdated();
  }

  // Status
  star() {
    this.isStarred = true;
  }

  unstar() {
    this.isStarred = false;
  }

  close() {
    this.isClosed = true;
    this._markUpdated();
  }

  reopen() {
    this.isClosed = false;
    this._markUpdated();
  }

  // Features
  enableFeature(feature) {
    if (this.enabledFeatures.hasOwnProperty(feature)) {
      this.enabledFeatures[feature] = true;
      this._markUpdated();
    }
  }

  disableFeature(feature) {
    if (this.enabledFeatures.hasOwnProperty(feature)) {
      this.enabledFeatures[feature] = false;
      this._markUpdated();
    }
  }

  // Template
  makeTemplate() {
    this.isTemplate = true;
    this._markUpdated();
  }

  // Stats
  getStats() {
    return {
      memberCount: this.memberIds.length,
      listCount: this.listIds.length,
      labelCount: this.labelIds.length
    };
  }

  _markUpdated() {
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      ownerId: this.ownerId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      backgroundColor: this.backgroundColor,
      backgroundImage: this.backgroundImage,
      memberIds: this.memberIds,
      adminIds: this.adminIds,
      listIds: this.listIds,
      labelIds: this.labelIds,
      visibility: this.visibility,
      isStarred: this.isStarred,
      isClosed: this.isClosed,
      isTemplate: this.isTemplate,
      enabledFeatures: this.enabledFeatures,
      stats: this.getStats()
    };
  }
}

module.exports = Board;
