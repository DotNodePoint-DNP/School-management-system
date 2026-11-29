"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  buttonClass,
  primaryClass,
  inputClass,
  panelClass,
  Field,
  Failure,
} from "@/components/ui/WorkspaceFields";
import {
  notifications,
  audienceLabels,
  type Draft,
  type Audience,
} from "./services/notifications";
import { toast } from "sonner";

const initial: Draft = { audience: "PARENT", subject: "", body: "" };
export function AnnouncementComposer() {
  const [draft, setDraft] = useState<Draft>(initial);
  const [search, setSearch] = useState("");
  const [requestId, setRequestId] = useState("");
  const client = useQueryClient();
  const settings = useQuery({
    queryKey: ["notifications", "settings"],
    queryFn: notifications.settings,
  });
  const individual =
    draft.audience === "PARENT" || draft.audience === "TEACHER";
  const directory = useQuery({
    queryKey: ["notifications", "directory", draft.audience, search.trim()],
    queryFn: () => notifications.directory(draft.audience, search.trim()),
    enabled: individual && !!search.trim() && !!settings.data?.announcements,
  });
  const preview = useMutation({ mutationFn: notifications.preview });
  const send = useMutation({
    mutationFn: () =>
      notifications.send(draft, requestId, preview.data!.fingerprint),
    onSuccess: () => {
      toast.success("Announcement saved");
      setDraft(initial);
      setSearch("");
      preview.reset();
      void client.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
  function change(next: Draft) {
    setDraft(next);
    preview.reset();
    send.reset();
  }
  if (settings.error)
    return (
      <Failure error={settings.error} retry={() => void settings.refetch()} />
    );
  if (!settings.data) return <p>Loading announcement settings…</p>;
  if (!settings.data.announcements)
    return <p>School announcements are disabled.</p>;
  return (
    <form
      className={panelClass}
      onSubmit={(e) => {
        e.preventDefault();
        setRequestId(crypto.randomUUID());
        preview.mutate(draft);
      }}
    >
      <fieldset
        className="space-y-4"
        disabled={preview.isPending || send.isPending}
      >
        <Field label="Audience">
          <select
            className={inputClass}
            value={draft.audience}
            onChange={(e) => {
              change({
                ...draft,
                audience: e.target.value as Audience,
                recipientId: undefined,
              });
              setSearch("");
            }}
          >
            {Object.entries(audienceLabels).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        {individual && (
          <>
            <Field label="Search by name">
              <input
                className={inputClass}
                value={search}
                maxLength={100}
                onChange={(e) => {
                  setSearch(e.target.value);
                  change({ ...draft, recipientId: undefined });
                }}
              />
            </Field>
            <Failure error={directory.error} />
            <Field label="Recipient">
              <select
                className={inputClass}
                required
                value={draft.recipientId ?? ""}
                onChange={(e) =>
                  change({ ...draft, recipientId: e.target.value })
                }
              >
                <option value="">Select recipient</option>
                {directory.data?.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.reference} · {p.id.slice(-8)}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}
        <Field label="Subject">
          <input
            className={inputClass}
            required
            maxLength={150}
            value={draft.subject}
            onChange={(e) => change({ ...draft, subject: e.target.value })}
          />
        </Field>
        <Field label="Message">
          <textarea
            className={inputClass + " py-2"}
            rows={6}
            required
            maxLength={4000}
            value={draft.body}
            onChange={(e) => change({ ...draft, body: e.target.value })}
          />
        </Field>
        <Failure error={preview.error} />
        <Failure error={send.error} />
        {!preview.data && (
          <button className={buttonClass} type="submit">
            Preview announcement
          </button>
        )}
        {preview.data && (
          <div className="space-y-2" aria-live="polite">
            <h2 className="font-semibold">Confirm delivery</h2>
            <p>
              {preview.data.recipients} selected · {preview.data.inbox} in-app ·{" "}
              {preview.data.email} by email
            </p>
            {!settings.data.email && <p>Email delivery is disabled.</p>}
            <button
              type="button"
              className={primaryClass}
              disabled={!preview.data.inbox && !preview.data.email}
              onClick={() => send.mutate()}
            >
              Confirm and send
            </button>
            <button
              type="button"
              className={buttonClass}
              onClick={() => preview.reset()}
            >
              Refresh preview
            </button>
          </div>
        )}
      </fieldset>
    </form>
  );
}
