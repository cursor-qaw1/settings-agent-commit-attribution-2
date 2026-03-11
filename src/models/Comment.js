const { generateId } = require('../utils/helpers');

/**
 * Comment - User comments on cards
 */
class Comment {
  constructor(text, authorId, cardId) {
    if (!text || text.trim() === '') {
      throw new Error('Comment text cannot be empty');
    }

    this.id = generateId();
    this.text = text.trim();
    this.authorId = authorId;
    this.cardId = cardId;
    this.createdAt = new Date().toISOString();
    this.updatedAt = null;
    this.reactions = [];
  }

  edit(newText) {
    if (!newText || newText.trim() === '') {
      throw new Error('Comment text cannot be empty');
    }
    this.text = newText.trim();
    this.updatedAt = new Date().toISOString();
  }

  addReaction(userId, emoji) {
    const existing = this.reactions.find(r => r.userId === userId && r.emoji === emoji);
    if (!existing) {
      this.reactions.push({ userId, emoji, createdAt: new Date().toISOString() });
    }
  }

  removeReaction(userId, emoji) {
    this.reactions = this.reactions.filter(r => !(r.userId === userId && r.emoji === emoji));
  }

  toJSON() {
    return {
      id: this.id,
      text: this.text,
      authorId: this.authorId,
      cardId: this.cardId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      reactions: this.reactions
    };
  }
}

module.exports = Comment;
