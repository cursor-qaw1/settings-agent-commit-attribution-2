const { generateId } = require('../utils/helpers');

/**
 * User - Represents a user in the system
 */
class User {
  constructor(name, email, avatarColor = null) {
    this.id = generateId();
    this.name = name;
    this.email = email;
    this.avatarColor = avatarColor || this._generateAvatarColor();
    this.createdAt = new Date().toISOString();
    this.settings = {
      notifications: true,
      theme: 'light',
      language: 'en'
    };
  }

  _generateAvatarColor() {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  getInitials() {
    return this.name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      avatarColor: this.avatarColor,
      initials: this.getInitials(),
      createdAt: this.createdAt,
      settings: this.settings
    };
  }
}

module.exports = User;
