"use client";
import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import {
  buttonClass,
  panelClass,
  Failure,
} from "@/components/ui/WorkspaceFields";
import { RecordDetails } from "@/components/RecordDetails";
import { familyTransaction } from "@/modules/family/services/portal";
import { notifications, audienceLabels } from "./services/notifications";
import { AnnouncementComposer } from "./AnnouncementComposer";

function Pages({
  page,
  total,
  setPage,
}: {
  page: number;
  total: number;
  setPage: (page: number) => void;
}) {
  if (total < 2) return null;
  return (
    <nav aria-label="Pages" className="flex items-center gap-3">
      <button
        className={buttonClass}
        disabled={page === 1}
        onClick={() => setPage(page - 1)}
      >
        Previous
      </button>{" "}
      Page {page} of {total}{" "}
      <button
        className={buttonClass}
        disabled={page >= total}
        onClick={() => setPage(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
function Receipt({ id }: { id: string }) {
  const result = useQuery({
    queryKey: ["family", "notification-receipt", id],
    queryFn: () => familyTransaction("payments", id),
  });
  return (
    <div>
      <Failure error={result.error} />
      {result.isPending && "Loading receipt…"}
      {result.data && <RecordDetails value={result.data} />}
    </div>
  );
}
function Inbox() {
  const [page, setPage] = useState(1);
  const [receipt, setReceipt] = useState("");
  const client = useQueryClient();
  const list = useQuery({
    queryKey: ["notifications", "inbox", page],
    queryFn: () => notifications.inbox(page),
    refetchInterval: 60000,
  });
  const read = useMutation({
    mutationFn: notifications.read,
    onSuccess: () => client.invalidateQueries({ queryKey: ["notifications"] }),
  });
  return (
    <section className="space-y-3">
      <button
        className={buttonClass}
        disabled={read.isPending || !list.data?.meta.total}
        onClick={() => read.mutate(undefined)}
      >
        Mark all as read
      </button>
      <Failure error={list.error} retry={() => void list.refetch()} />
      <Failure error={read.error} />
      {list.isPending && <p>Loading messages…</p>}
      {list.data?.meta.total === 0 && <p>Your inbox is empty.</p>}
      {list.data?.items.map(({ id, notice, readAt }) => (
        <article className={panelClass + " space-y-2"} key={id}>
          <div className="flex flex-wrap justify-between gap-2">
            <h2 className="font-semibold">{notice.subject}</h2>
            <time className="text-sm text-muted">
              {new Date(notice.createdAt).toLocaleString()}
            </time>
          </div>
          <p className="whitespace-pre-wrap break-words">{notice.body}</p>
          {!readAt && (
            <button
              className={buttonClass}
              disabled={read.isPending}
              onClick={() => read.mutate(id)}
            >
              Mark as read
            </button>
          )}
          {notice.paymentId && (
            <button
              className={buttonClass}
              onClick={() => {
                setReceipt(receipt === id ? "" : id);
                if (!readAt) read.mutate(id);
              }}
            >
              {receipt === id ? "Close receipt" : "View receipt"}
            </button>
          )}
          {receipt === id && notice.paymentId && (
            <Receipt id={notice.paymentId} />
          )}
        </article>
      ))}
      <Pages
        page={page}
        total={list.data?.meta.totalPages ?? 0}
        setPage={setPage}
      />
    </section>
  );
}
function History({ canSend }: { canSend: boolean }) {
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["notifications", "history", page],
    queryFn: () => notifications.history(page),
    refetchInterval: 30000,
  });
  const retry = useMutation({
    mutationFn: notifications.retry,
    onSuccess: () => list.refetch(),
  });
  return (
    <section className="space-y-3">
      <Failure error={list.error} retry={() => void list.refetch()} />
      <Failure error={retry.error} />
      {list.isPending && <p>Loading delivery history…</p>}
      {list.data?.meta.total === 0 && <p>No notifications have been sent.</p>}
      {list.data?.items.map((n) => (
        <article key={n.id} className={panelClass + " space-y-2"}>
          <h2 className="font-semibold">{n.subject}</h2>
          <p>
            {n.sender?.fullName ?? "Former user"} ·{" "}
            {n.audience === "PAYMENT"
              ? "Paying guardian"
              : audienceLabels[n.audience]}{" "}
            · {new Date(n.createdAt).toLocaleString()}
          </p>
          <p>
            In inbox {n.delivery.reduce((sum, r) => sum + r.inbox, 0)} · Read{" "}
            {n.delivery.reduce((sum, r) => sum + r.read, 0)}
          </p>
          <ul>
            {n.delivery.map((r) => (
              <li key={r.state + (r.reason ?? "")}>
                Email {r.state.toLowerCase()} · {r.count}
                {r.reason && " · " + r.reason}
              </li>
            ))}
          </ul>
          {canSend && n.delivery.some((r) => r.state === "FAILED") && (
            <button
              className={buttonClass}
              disabled={retry.isPending}
              onClick={() => retry.mutate(n.id)}
            >
              Retry failed emails
            </button>
          )}
        </article>
      ))}
      <Pages
        page={page}
        total={list.data?.meta.totalPages ?? 0}
        setPage={setPage}
      />
    </section>
  );
}
export function NotificationWorkspace({
  canSend,
  canReview,
}: {
  canSend: boolean;
  canReview: boolean;
}) {
  const [tab, setTab] = useState("Inbox");
  return (
    <main className="mx-auto w-full max-w-4xl space-y-5 p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">Notifications</h1>
      <nav aria-label="Notifications" className="flex flex-wrap gap-2">
        {[
          "Inbox",
          ...(canSend ? ["Compose"] : []),
          ...(canReview ? ["Delivery history"] : []),
        ].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            className={buttonClass + " aria-pressed:border-teal"}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === "Inbox" ? (
        <Inbox />
      ) : tab === "Compose" ? (
        <AnnouncementComposer />
      ) : (
        <History canSend={canSend} />
      )}
    </main>
  );
}
