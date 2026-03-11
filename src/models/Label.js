const { generateId } = require('../utils/helpers');

/**
 * Label - Color-coded tags for cards
 */
class Label {
  static COLORS = {
    green: '#61BD4F',
    yellow: '#F2D600',
    orange: '#FF9F1A',
    red: '#EB5A46',
    purple: '#C377E0',
    blue: '#0079BF',
    sky: '#00C2E0',
    lime: '#51E898',
    pink: '#FF78CB',
    black: '#344563'
  };

  constructor(name, color, boardId) {
    if (!Label.COLORS[color]) {
      throw new Error(`Invalid color. Must be one of: ${Object.keys(Label.COLORS).join(', ')}`);
    }

    this.id = generateId();
    this.name = name;
    this.color = color;
    this.colorHex = Label.COLORS[color];
    this.boardId = boardId;
  }

  updateName(name) {
    this.name = name;
  }

  updateColor(color) {
    if (!Label.COLORS[color]) {
      throw new Error(`Invalid color: ${color}`);
    }
    this.color = color;
    this.colorHex = Label.COLORS[color];
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      color: this.color,
      colorHex: this.colorHex,
      boardId: this.boardId
    };
  }
}

module.exports = Label;
