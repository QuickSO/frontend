import { NOTIFICATION_UNREAD_COUNT } from "./types";

export const updateUnreadCount = (count) => ({
  type: NOTIFICATION_UNREAD_COUNT,
  payload: count,
});
