const { generateId } = require('../utils/helpers');

/**
 * Filter - Saved filter for a board view
 */
class Filter {
  constructor(name, boardId, creatorId, options = {}) {
    if (!name || name.trim() === '') {
      throw new Error('Filter name cannot be empty');
    }
    if (!boardId) {
      throw new Error('boardId is required');
    }
    if (!creatorId) {
      throw new Error('creatorId is required');
    }

    this.id = generateId();
    this.name = name.trim();
    this.boardId = boardId;
    this.creatorId = creatorId;
    this.assigneeIds = options.assigneeIds || [];
    this.labelIds = options.labelIds || [];
    this.priority = options.priority || null;
    this.dueBefore = options.dueBefore || null;
    this.dueAfter = options.dueAfter || null;
    this.createdAt = new Date().toISOString();
    this.updatedAt = null;
  }

  /**
   * Update filter criteria
   * @param {object} criteria - New filter criteria
   * @returns {void}
   */
  updateCriteria(criteria) {
    if (!criteria || typeof criteria !== 'object') {
      throw new Error('criteria must be a non-empty object');
    }
    if (criteria.assigneeIds !== undefined) this.assigneeIds = criteria.assigneeIds;
    if (criteria.labelIds !== undefined) this.labelIds = criteria.labelIds;
    if (criteria.priority !== undefined) this.priority = criteria.priority;
    if (criteria.dueBefore !== undefined) this.dueBefore = criteria.dueBefore;
    if (criteria.dueAfter !== undefined) this.dueAfter = criteria.dueAfter;
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      boardId: this.boardId,
      creatorId: this.creatorId,
      assigneeIds: this.assigneeIds,
      labelIds: this.labelIds,
      priority: this.priority,
      dueBefore: this.dueBefore,
      dueAfter: this.dueAfter,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Filter;
