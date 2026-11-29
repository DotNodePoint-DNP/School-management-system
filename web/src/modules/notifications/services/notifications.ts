import { createApiClient } from "@/lib/api/client";
const path = "/notifications";
export const audienceLabels = {
  PARENTS: "All parents",
  TEACHERS: "All teachers",
  EVERYONE: "Everyone (parents and teachers)",
  PARENT: "One parent",
  TEACHER: "One teacher",
};
export type Audience = keyof typeof audienceLabels;
export interface Draft {
  audience: Audience;
  recipientId?: string;
  subject: string;
  body: string;
}
export interface Preview {
  fingerprint: string;
  recipients: number;
  inbox: number;
  email: number;
}
interface InboxItem {
  id: string;
  readAt: string | null;
  notice: {
    subject: string;
    body: string;
    paymentId: string | null;
    createdAt: string;
  };
}
interface HistoryItem {
  id: string;
  subject: string;
  createdAt: string;
  audience: Audience | "PAYMENT";
  sender: { fullName: string } | null;
  delivery: {
    state: string;
    count: number;
    inbox: number;
    read: number;
    reason: string | null;
  }[];
}
export const notifications = {
  unread: () => createApiClient().get<{ count: number }>(path + "/unread"),
  inbox: (page: number) =>
    createApiClient().getPaginated<InboxItem>(path + "?page=" + page),
  read: (id?: string) =>
    createApiClient().post(path + (id ? "/" + id + "/read" : "/read-all"), {}),
  settings: () =>
    createApiClient().get<{ announcements: boolean; email: boolean }>(
      path + "/settings",
    ),
  directory: (audience: Audience, search: string) =>
    createApiClient().get<{ id: string; name: string; reference: string }[]>(
      path + "/directory?" + new URLSearchParams({ audience, search }),
    ),
  preview: (draft: Draft) =>
    createApiClient().post<Preview>(path + "/preview", draft),
  send: (draft: Draft, requestId: string, fingerprint: string) =>
    createApiClient().post(path + "/announcements", {
      ...draft,
      requestId,
      fingerprint,
    }),
  history: (page: number) =>
    createApiClient().getPaginated<HistoryItem>(path + "/history?page=" + page),
  retry: (id: string) => createApiClient().post(path + "/" + id + "/retry", {}),
};
