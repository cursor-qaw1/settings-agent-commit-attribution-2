/**
 * SearchService - Search across boards, lists, and cards
 */
class SearchService {
  constructor(dataStore) {
    this.store = dataStore;
  }

  /**
   * Search cards by query
   */
  searchCards(query, options = {}) {
    const lowerQuery = query.toLowerCase();
    let cards = this.store._getAll('cards');

    // Filter by query
    cards = cards.filter(card => {
      const titleMatch = card.title.toLowerCase().includes(lowerQuery);
      const descMatch = card.description?.toLowerCase().includes(lowerQuery);
      return titleMatch || descMatch;
    });

    // Apply filters
    if (options.boardId) {
      const listIds = this.store.getListsByBoard(options.boardId).map(l => l.id);
      cards = cards.filter(c => listIds.includes(c.listId));
    }

    if (options.assigneeId) {
      cards = cards.filter(c => c.assigneeIds.includes(options.assigneeId));
    }

    if (options.labelId) {
      cards = cards.filter(c => c.labelIds.includes(options.labelId));
    }

    if (options.priority) {
      cards = cards.filter(c => c.priority === options.priority);
    }

    if (options.isArchived !== undefined) {
      cards = cards.filter(c => c.isArchived === options.isArchived);
    }

    if (options.isOverdue) {
      const now = new Date();
      cards = cards.filter(c => c.dueDate && new Date(c.dueDate) < now && !c.completedAt);
    }

    if (options.isDueSoon) {
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      cards = cards.filter(c => {
        if (!c.dueDate || c.completedAt) return false;
        const due = new Date(c.dueDate);
        return due > now && due <= tomorrow;
      });
    }

    // Sort
    if (options.sortBy) {
      const sortOrder = options.sortOrder === 'desc' ? -1 : 1;
      cards.sort((a, b) => {
        const aVal = a[options.sortBy];
        const bVal = b[options.sortBy];
        if (aVal < bVal) return -1 * sortOrder;
        if (aVal > bVal) return 1 * sortOrder;
        return 0;
      });
    }

    // Limit
    if (options.limit) {
      cards = cards.slice(0, options.limit);
    }

    return cards;
  }

  /**
   * Search boards by query
   */
  searchBoards(query, options = {}) {
    const lowerQuery = query.toLowerCase();
    let boards = this.store._getAll('boards');

    boards = boards.filter(board => {
      const nameMatch = board.name.toLowerCase().includes(lowerQuery);
      const descMatch = board.description?.toLowerCase().includes(lowerQuery);
      return nameMatch || descMatch;
    });

    if (options.userId) {
      boards = boards.filter(b => b.memberIds.includes(options.userId));
    }

    if (options.isClosed !== undefined) {
      boards = boards.filter(b => b.isClosed === options.isClosed);
    }

    return boards;
  }

  /**
   * Get cards assigned to a user
   */
  getMyCards(userId, options = {}) {
    let cards = this.store._getAll('cards')
      .filter(c => c.assigneeIds.includes(userId) && !c.isArchived);

    if (options.boardId) {
      const listIds = this.store.getListsByBoard(options.boardId).map(l => l.id);
      cards = cards.filter(c => listIds.includes(c.listId));
    }

    // Sort by due date
    cards.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    });

    return cards;
  }

  /**
   * Get overdue cards
   */
  getOverdueCards(options = {}) {
    const now = new Date();
    let cards = this.store._getAll('cards')
      .filter(c => c.dueDate && new Date(c.dueDate) < now && !c.completedAt && !c.isArchived);

    if (options.userId) {
      cards = cards.filter(c => c.assigneeIds.includes(options.userId));
    }

    if (options.boardId) {
      const listIds = this.store.getListsByBoard(options.boardId).map(l => l.id);
      cards = cards.filter(c => listIds.includes(c.listId));
    }

    return cards;
  }

  /**
   * Get cards due soon (within 24 hours)
   */
  getCardsDueSoon(options = {}) {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    let cards = this.store._getAll('cards')
      .filter(c => {
        if (!c.dueDate || c.completedAt || c.isArchived) return false;
        const due = new Date(c.dueDate);
        return due > now && due <= tomorrow;
      });

    if (options.userId) {
      cards = cards.filter(c => c.assigneeIds.includes(options.userId));
    }

    return cards;
  }

  /**
   * Filter cards by multiple criteria
   */
  filterCards(filters) {
    let cards = this.store._getAll('cards');

    // Archived
    if (filters.archived === false) {
      cards = cards.filter(c => !c.isArchived);
    } else if (filters.archived === true) {
      cards = cards.filter(c => c.isArchived);
    }

    // Board
    if (filters.boardIds && filters.boardIds.length > 0) {
      const listIds = [];
      filters.boardIds.forEach(boardId => {
        this.store.getListsByBoard(boardId).forEach(l => listIds.push(l.id));
      });
      cards = cards.filter(c => listIds.includes(c.listId));
    }

    // Lists
    if (filters.listIds && filters.listIds.length > 0) {
      cards = cards.filter(c => filters.listIds.includes(c.listId));
    }

    // Assignees
    if (filters.assigneeIds && filters.assigneeIds.length > 0) {
      cards = cards.filter(c => 
        filters.assigneeIds.some(id => c.assigneeIds.includes(id))
      );
    }

    // Labels
    if (filters.labelIds && filters.labelIds.length > 0) {
      cards = cards.filter(c => 
        filters.labelIds.some(id => c.labelIds.includes(id))
      );
    }

    // Priority
    if (filters.priorities && filters.priorities.length > 0) {
      cards = cards.filter(c => filters.priorities.includes(c.priority));
    }

    // Due date range
    if (filters.dueDateFrom) {
      const from = new Date(filters.dueDateFrom);
      cards = cards.filter(c => c.dueDate && new Date(c.dueDate) >= from);
    }

    if (filters.dueDateTo) {
      const to = new Date(filters.dueDateTo);
      cards = cards.filter(c => c.dueDate && new Date(c.dueDate) <= to);
    }

    // Completed
    if (filters.completed === true) {
      cards = cards.filter(c => c.completedAt);
    } else if (filters.completed === false) {
      cards = cards.filter(c => !c.completedAt);
    }

    return cards;
  }
}

module.exports = SearchService;
