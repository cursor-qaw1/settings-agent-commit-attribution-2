const { generateId } = require('../utils/helpers');

/**
 * Notification types
 */
const NOTIFICATION_TYPES = {
  CARD_ASSIGNED: 'card_assigned',
  CARD_DUE_SOON: 'card_due_soon',
  CARD_OVERDUE: 'card_overdue',
  COMMENT_ADDED: 'comment_added',
  MENTIONED: 'mentioned',
  BOARD_INVITATION: 'board_invitation',
  CARD_MOVED: 'card_moved',
  CHECKLIST_COMPLETED: 'checklist_completed'
};

/**
 * Notification - A user notification
 */
class Notification {
  constructor(type, userId, data = {}) {
    this.id = generateId();
    this.type = type;
    this.userId = userId;
    this.data = data;
    this.createdAt = new Date().toISOString();
    this.readAt = null;
    this.isRead = false;
  }

  markAsRead() {
    this.isRead = true;
    this.readAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      userId: this.userId,
      data: this.data,
      createdAt: this.createdAt,
      readAt: this.readAt,
      isRead: this.isRead
    };
  }
}

/**
 * NotificationService - Manages user notifications
 */
class NotificationService {
  constructor() {
    this.notifications = new Map(); // userId -> Notification[]
    this.subscribers = new Map(); // userId -> callback[]
  }

  /**
   * Create and send a notification
   */
  notify(type, userId, data) {
    const notification = new Notification(type, userId, data);
    
    if (!this.notifications.has(userId)) {
      this.notifications.set(userId, []);
    }
    this.notifications.get(userId).unshift(notification);

    // Trigger subscribers
    this._notifySubscribers(userId, notification);

    return notification;
  }

  /**
   * Get notifications for a user
   */
  getNotifications(userId, options = {}) {
    const notifications = this.notifications.get(userId) || [];
    let result = [...notifications];

    if (options.unreadOnly) {
      result = result.filter(n => !n.isRead);
    }

    if (options.limit) {
      result = result.slice(0, options.limit);
    }

    return result;
  }

  /**
   * Get unread count
   */
  getUnreadCount(userId) {
    const notifications = this.notifications.get(userId) || [];
    return notifications.filter(n => !n.isRead).length;
  }

  /**
   * Mark notification as read
   */
  markAsRead(userId, notificationId) {
    const notifications = this.notifications.get(userId) || [];
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.markAsRead();
    }
    return notification;
  }

  /**
   * Mark all as read
   */
  markAllAsRead(userId) {
    const notifications = this.notifications.get(userId) || [];
    notifications.forEach(n => n.markAsRead());
    return notifications.length;
  }

  /**
   * Subscribe to notifications
   */
  subscribe(userId, callback) {
    if (!this.subscribers.has(userId)) {
      this.subscribers.set(userId, []);
    }
    this.subscribers.get(userId).push(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.subscribers.get(userId);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    };
  }

  /**
   * Notify subscribers
   */
  _notifySubscribers(userId, notification) {
    const callbacks = this.subscribers.get(userId) || [];
    callbacks.forEach(callback => {
      try {
        callback(notification);
      } catch (error) {
        console.error('Notification subscriber error:', error);
      }
    });
  }

  // ============ Convenience Methods ============

  notifyCardAssigned(assigneeId, card, assignedBy) {
    return this.notify(NOTIFICATION_TYPES.CARD_ASSIGNED, assigneeId, {
      cardId: card.id,
      cardTitle: card.title,
      assignedById: assignedBy.id,
      assignedByName: assignedBy.name
    });
  }

  notifyCardDueSoon(userId, card) {
    return this.notify(NOTIFICATION_TYPES.CARD_DUE_SOON, userId, {
      cardId: card.id,
      cardTitle: card.title,
      dueDate: card.dueDate
    });
  }

  notifyCardOverdue(userId, card) {
    return this.notify(NOTIFICATION_TYPES.CARD_OVERDUE, userId, {
      cardId: card.id,
      cardTitle: card.title,
      dueDate: card.dueDate
    });
  }

  notifyCommentAdded(userId, card, comment, author) {
    return this.notify(NOTIFICATION_TYPES.COMMENT_ADDED, userId, {
      cardId: card.id,
      cardTitle: card.title,
      commentId: comment.id,
      authorId: author.id,
      authorName: author.name
    });
  }

  notifyMentioned(userId, card, mentionedBy) {
    return this.notify(NOTIFICATION_TYPES.MENTIONED, userId, {
      cardId: card.id,
      cardTitle: card.title,
      mentionedById: mentionedBy.id,
      mentionedByName: mentionedBy.name
    });
  }

  notifyBoardInvitation(userId, board, invitedBy) {
    return this.notify(NOTIFICATION_TYPES.BOARD_INVITATION, userId, {
      boardId: board.id,
      boardName: board.name,
      invitedById: invitedBy.id,
      invitedByName: invitedBy.name
    });
  }

  /**
   * Check for due soon/overdue cards and send notifications
   */
  checkDueDates(cards, notifyCallback) {
    const now = new Date();
    const results = { dueSoon: [], overdue: [] };

    cards.forEach(card => {
      if (!card.dueDate || card.completedAt) return;

      const dueDate = new Date(card.dueDate);
      const hoursUntilDue = (dueDate - now) / (1000 * 60 * 60);

      if (hoursUntilDue < 0) {
        results.overdue.push(card);
        card.assigneeIds.forEach(userId => {
          this.notifyCardOverdue(userId, card);
        });
      } else if (hoursUntilDue <= 24) {
        results.dueSoon.push(card);
        card.assigneeIds.forEach(userId => {
          this.notifyCardDueSoon(userId, card);
        });
      }
    });

    return results;
  }
}

module.exports = { NotificationService, Notification, NOTIFICATION_TYPES };
