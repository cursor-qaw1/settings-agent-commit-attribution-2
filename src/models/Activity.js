const { generateId } = require('../utils/helpers');

/**
 * Activity - Tracks actions taken on boards, lists, and cards
 */
class Activity {
  static TYPES = {
    // Card actions
    CARD_CREATED: 'card_created',
    CARD_UPDATED: 'card_updated',
    CARD_MOVED: 'card_moved',
    CARD_ARCHIVED: 'card_archived',
    CARD_DELETED: 'card_deleted',
    CARD_ASSIGNED: 'card_assigned',
    CARD_UNASSIGNED: 'card_unassigned',
    CARD_DUE_DATE_SET: 'card_due_date_set',
    CARD_COMPLETED: 'card_completed',
    
    // List actions
    LIST_CREATED: 'list_created',
    LIST_RENAMED: 'list_renamed',
    LIST_ARCHIVED: 'list_archived',
    LIST_MOVED: 'list_moved',
    
    // Board actions
    BOARD_CREATED: 'board_created',
    BOARD_UPDATED: 'board_updated',
    BOARD_MEMBER_ADDED: 'board_member_added',
    BOARD_MEMBER_REMOVED: 'board_member_removed',
    
    // Comment actions
    COMMENT_ADDED: 'comment_added',
    COMMENT_EDITED: 'comment_edited',
    COMMENT_DELETED: 'comment_deleted',
    
    // Checklist actions
    CHECKLIST_ADDED: 'checklist_added',
    CHECKLIST_ITEM_COMPLETED: 'checklist_item_completed',
    
    // Label actions
    LABEL_ADDED: 'label_added',
    LABEL_REMOVED: 'label_removed'
  };

  constructor(type, userId, data = {}) {
    if (!Object.values(Activity.TYPES).includes(type)) {
      throw new Error(`Invalid activity type: ${type}`);
    }

    this.id = generateId();
    this.type = type;
    this.userId = userId;
    this.data = data;
    this.createdAt = new Date().toISOString();
    
    // References
    this.boardId = data.boardId || null;
    this.listId = data.listId || null;
    this.cardId = data.cardId || null;
  }

  /**
   * Generate human-readable description of the activity
   */
  getDescription(users = {}, cards = {}, lists = {}, boards = {}) {
    const user = users[this.userId]?.name || 'Someone';
    const card = cards[this.cardId]?.title || 'a card';
    const list = lists[this.listId]?.name || 'a list';
    const board = boards[this.boardId]?.name || 'a board';

    const descriptions = {
      [Activity.TYPES.CARD_CREATED]: `${user} created "${card}"`,
      [Activity.TYPES.CARD_UPDATED]: `${user} updated "${card}"`,
      [Activity.TYPES.CARD_MOVED]: `${user} moved "${card}" to ${this.data.toListName || list}`,
      [Activity.TYPES.CARD_ARCHIVED]: `${user} archived "${card}"`,
      [Activity.TYPES.CARD_COMPLETED]: `${user} marked "${card}" as complete`,
      [Activity.TYPES.CARD_ASSIGNED]: `${user} assigned ${this.data.assigneeName || 'someone'} to "${card}"`,
      [Activity.TYPES.LIST_CREATED]: `${user} created list "${list}"`,
      [Activity.TYPES.LIST_RENAMED]: `${user} renamed list to "${this.data.newName || list}"`,
      [Activity.TYPES.BOARD_CREATED]: `${user} created board "${board}"`,
      [Activity.TYPES.BOARD_MEMBER_ADDED]: `${user} added ${this.data.memberName || 'a member'} to the board`,
      [Activity.TYPES.COMMENT_ADDED]: `${user} commented on "${card}"`,
      [Activity.TYPES.CHECKLIST_ITEM_COMPLETED]: `${user} completed "${this.data.itemText}" on "${card}"`,
      [Activity.TYPES.LABEL_ADDED]: `${user} added label "${this.data.labelName}" to "${card}"`
    };

    return descriptions[this.type] || `${user} performed an action`;
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      userId: this.userId,
      data: this.data,
      createdAt: this.createdAt,
      boardId: this.boardId,
      listId: this.listId,
      cardId: this.cardId
    };
  }
}

module.exports = Activity;
