export type NotificationStatus = "sent" | "not_configured" | "error";

export type NotificationResult = {
  status: NotificationStatus;
  detail?: string;
};
