const fs = require('fs');
const path = require('path');

/**
 * Simple JSON file storage
 */
class Storage {
  constructor(filename = 'taskflow-data.json') {
    this.filepath = path.resolve(process.cwd(), filename);
  }

  load() {
    try {
      if (fs.existsSync(this.filepath)) {
        const data = fs.readFileSync(this.filepath, 'utf-8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error loading data:', error.message);
    }
    return null;
  }

  save(data) {
    try {
      fs.writeFileSync(this.filepath, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error('Error saving data:', error.message);
      return false;
    }
  }

  clear() {
    try {
      if (fs.existsSync(this.filepath)) {
        fs.unlinkSync(this.filepath);
      }
      return true;
    } catch (error) {
      console.error('Error clearing data:', error.message);
      return false;
    }
  }

  exists() {
    return fs.existsSync(this.filepath);
  }
}

module.exports = Storage;
