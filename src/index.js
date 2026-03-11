/**
 * TaskFlow - A Trello-like task management application
 * 
 * This file exports the main components for use as a module.
 */

const DataStore = require('./data/DataStore');
const { BoardService, NotificationService, SearchService } = require('./services');
const models = require('./models');
const helpers = require('./utils/helpers');
const validators = require('./utils/validators');

/**
 * Create a new TaskFlow application instance
 */
function createApp(options = {}) {
  const dataStore = new DataStore({
    persist: options.persist || false,
    filename: options.filename || 'taskflow-data.json'
  });

  const boardService = new BoardService(dataStore);
  const notificationService = new NotificationService();
  const searchService = new SearchService(dataStore);

  return {
    // Data store for direct access if needed
    dataStore,

    // Services
    boardService,
    notificationService,
    searchService,

    // Convenience methods
    createUser: (name, email) => {
      const user = new models.User(name, email);
      dataStore.addUser(user);
      return user;
    },

    createBoard: (name, ownerId, options) => {
      return boardService.createBoard(name, ownerId, options);
    },

    getBoard: (boardId) => {
      return boardService.getBoardWithDetails(boardId);
    },

    createList: (name, boardId, userId) => {
      return boardService.createList(name, boardId, userId);
    },

    createCard: (title, listId, userId) => {
      return boardService.createCard(title, listId, userId);
    },

    moveCard: (cardId, toListId, position, userId) => {
      return boardService.moveCard(cardId, toListId, position, userId);
    },

    searchCards: (query, options) => {
      return searchService.searchCards(query, options);
    },

    getMyCards: (userId) => {
      return searchService.getMyCards(userId);
    },

    // Stats
    getStats: () => dataStore.getStats(),

    // Clear all data
    reset: () => dataStore.clear()
  };
}

// Export everything
module.exports = {
  createApp,
  DataStore,
  BoardService,
  NotificationService,
  SearchService,
  models,
  helpers,
  validators
};
