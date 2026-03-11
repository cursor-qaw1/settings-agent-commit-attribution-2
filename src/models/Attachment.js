const { generateId } = require('../utils/helpers');

/**
 * Attachment - A file or link attached to a card
 */
class Attachment {
  static TYPES = ['file', 'link', 'image'];

  constructor(name, cardId, uploaderId, options = {}) {
    if (!name || name.trim() === '') {
      throw new Error('Attachment name cannot be empty');
    }
    if (!cardId) {
      throw new Error('cardId is required');
    }
    if (!uploaderId) {
      throw new Error('uploaderId is required');
    }

    this.id = generateId();
    this.name = name.trim();
    this.cardId = cardId;
    this.uploaderId = uploaderId;
    this.type = options.type || 'file';
    this.url = options.url || null;
    this.size = options.size || null;
    this.mimeType = options.mimeType || null;
    this.createdAt = new Date().toISOString();
    this.updatedAt = null;
  }

  /**
   * Update attachment name
   * @param {string} name - New name
   * @returns {void}
   */
  updateName(name) {
    if (!name || name.trim() === '') {
      throw new Error('Attachment name cannot be empty');
    }
    this.name = name.trim();
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      cardId: this.cardId,
      uploaderId: this.uploaderId,
      type: this.type,
      url: this.url,
      size: this.size,
      mimeType: this.mimeType,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Attachment;
