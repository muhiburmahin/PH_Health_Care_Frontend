export type NotificationType =
  | "APPOINTMENT"
  | "PAYMENT"
  | "PRESCRIPTION"
  | "REVIEW"
  | "SYSTEM";

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}
