import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ManagementLayout } from "@/components/site/ManagementLayout";
import { getCurrentAdmin, adminLogout } from "@/lib/api/authFns";
import { adminQueue, adminDecide, adminPublishAllApproved, type NoticePublic } from "@/lib/api/noticesFns";
import { formatIstDateTime, formatIstLong, LANGUAGE_LABELS, type TranslationLanguage, readableTextColor } from "@/lib/util";
import { categoryLabel } from "@/lib/notices";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const STATUS_FILTERS = [
  { value: "pending_review", label: "Pending review" },
  { value: "approved", label: "Approved · awaiting registry" },
  { value: "published", label: "Published" },
  { value: "revision_requested", label: "Revision requested" },
  { value: "rejected", label: "Rejected" },
  { value: "pending_payment", label: "Awaiting payment" },
  { value: "all", label: "All" },
] as const;

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  pending_payment: "Awaiting payment",
  pending_review: "Awaiting review",
  approved: "Approved",
  published: "Published",
  revision_requested: "Revision requested",
  rejected: "Rejected",
};

export const Route = createFileRoute("/admin_/approvals")({
  validateSearch: (s: Record<string, unknown>): { status?: string; q?: string } => ({
    ...(typeof s["status"] === "string" ? { status: s["status"] } : {}),
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
  }),
  staticData: { sitemap: false },
  loaderDeps: ({ search }) => ({
    status: search.status ?? "pending_review",
    q: search.q ?? "",
  }),
  loader: async ({ deps }: { deps: { status: string; q: string } }) => {
    const admin = await getCurrentAdmin();
    if (!admin) throw redirect({ to: "/admin/login" });
    return adminQueue({ data: { status: deps.status, search: deps.q } });
  },
  head: () => ({
    meta: [{ title: "Approval queue — Legal Notice Board" }, { name: "robots", content: "noindex" }],
  }),
  component: ApprovalQueue,
});

function ApprovalQueue() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const filter = search.status ?? "pending_review";
  const query = search.q ?? "";
  const data = Route.useLoaderData() as NoticePublic[] | undefined;

  const setFilter = (status: string) =>
    navigate({ to: ".", search: (prev: Record<string, unknown>) => ({ ...prev, status }), replace: true });
  const setQuery = (q: string) =>
    navigate({ to: ".", search: (prev: Record<string, unknown>) => ({ ...prev, q }), replace: true });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);

  const rows = data ?? [];
  const selected = rows.find((n) => n.id === selectedId) ?? null;

  async function decide(decision: "approve" | "publish" | "revision" | "reject") {
    if (!selected) return;
    setBusy(true);
    try {
      await adminDecide({ data: { noticeId: selected.id, decision, reason } });
      toast.success(
        decision === "approve"
          ? "Approved. The notice now shows as 'soon to be added to the registry'."
          : decision === "publish"
            ? "Published. The notice is now on the permanent public record."
            : decision === "revision"
              ? "Revision requested. The publisher can resubmit."
              : "Notice rejected.",
      );
      setSelectedId(null);
      setChecked(false);
      setReason("");
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to record the decision.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ManagementLayout showFooter={false} showPublicNav={false}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold">Approval queue</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Check the publisher, notice wording and payment before publication.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={async () => {
            await adminLogout();
            window.location.href = "/admin/login";
          }}
        >
          Log out
        </Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="queue-search">Search notices</Label>
          <Input
            id="queue-search"
            placeholder="Reference, title or publisher"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="queue-status">Review status</Label>
          <select
            id="queue-status"
            className="h-10 w-full border border-input bg-background px-3 text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {STATUS_FILTERS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filter === "approved" && rows.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-primary/30 bg-primary/5 p-4">
          <p className="text-sm">
            {rows.length} approved notice{rows.length === 1 ? "" : "s"} waiting to be added to the
            registry.
          </p>
          <Button
            disabled={bulkBusy}
            onClick={async () => {
              setBulkBusy(true);
              try {
                const res = await adminPublishAllApproved();
                toast.success(
                  `${res.published} notice${res.published === 1 ? "" : "s"} added to the registry.`,
                );
                window.location.reload();
              } catch (e) {
                toast.error(
                  e instanceof Error ? e.message : "Unable to publish the approved notices.",
                );
              } finally {
                setBulkBusy(false);
              }
            }}
          >
            {bulkBusy ? "Publishing…" : `Add all ${rows.length} to the registry`}
          </Button>
        </div>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section aria-label="Notices in queue" className="divide-y divide-border border border-border">
          {rows.length === 0 && (
            <p className="p-6 text-sm text-muted-foreground">No notices match these filters.</p>
          )}
          {rows.map((n) => (
            <article key={n.id} className={`p-5 ${selectedId === n.id ? "bg-secondary" : "bg-card"}`}>
              <p className="font-mono text-xs text-primary">
                {n.reference} · {n.kind}
              </p>
              <h2
                className="mt-2 w-fit max-w-full px-1 font-serif text-xl font-semibold"
                style={
                  n.titleBackground
                    ? { backgroundColor: n.titleBackground, color: readableTextColor(n.titleBackground) }
                    : undefined
                }
              >
                {n.title}
              </h2>
              <p className="mt-2 text-xs text-muted-foreground">
                {n.publisherName} · {n.city}, {n.state}
              </p>
              <p className="mt-2 text-xs">
                {STATUS_LABELS[n.status] ?? n.status} · Payment ₹{n.amount} ·{" "}
                {categoryLabel(n.category)}
                {n.subcategory ? ` · ${n.subcategory}` : ""}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Updated {formatIstDateTime(new Date(n.updatedAt))} IST
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSelectedId(n.id);
                  setReason("");
                  setChecked(false);
                }}
              >
                Review {n.reference}
              </Button>
            </article>
          ))}
        </section>

        <section
          aria-label="Notice review"
          className="border border-border bg-card p-6 lg:sticky lg:top-5"
        >
          {!selected ? (
            <div className="py-12 text-center">
              <h2 className="font-serif text-2xl">Select a notice to review</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Publication locks the notice permanently.
              </p>
            </div>
          ) : (
            <>
              <p className="font-mono text-xs text-primary">
                {selected.reference} · {selected.kind}
              </p>
              <h2
                className="mt-3 w-fit max-w-full px-1 font-serif text-2xl font-semibold"
                style={
                  selected.titleBackground
                    ? {
                        backgroundColor: selected.titleBackground,
                        color: readableTextColor(selected.titleBackground),
                      }
                    : undefined
                }
              >
                {selected.title}
              </h2>
              <p className="mt-4 whitespace-pre-line font-serif text-lg leading-relaxed">
                {selected.body}
              </p>
              {selected.imageUrl && (
                <img
                  src={selected.imageUrl}
                  alt="Attached to this notice"
                  className="mt-4 max-h-60 border"
                />
              )}
              {selected.previousNoticeId && (
                <p className="mt-4 text-sm">
                  {selected.kind} of{" "}
                  <Link
                    to="/filings/$noticeId"
                    params={{ noticeId: selected.previousNoticeId }}
                    className="font-mono text-primary underline"
                  >
                    {selected.previousNoticeId}
                  </Link>
                </p>
              )}
              <dl className="my-6 grid gap-3 border-y border-border py-4 text-sm">
                <div>
                  <dt className="text-muted-foreground">Publisher</dt>
                  <dd>{selected.publisherName}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Contact email (consented)</dt>
                  <dd>{selected.contactEmail}</dd>
                </div>
                {selected.publicAddress && (
                  <div>
                    <dt className="text-muted-foreground">Public postal address</dt>
                    <dd>{selected.publicAddress}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>
                    {STATUS_LABELS[selected.status] ?? selected.status} · ₹{selected.amount}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Source</dt>
                  <dd>
                    {selected.source === "newspaper" ? "Newspaper-sourced" : "User submitted"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Last updated</dt>
                  <dd>{formatIstDateTime(new Date(selected.updatedAt))} IST</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Objection period</dt>
                  <dd>
                    {selected.objectionDays === 0
                      ? "Not applicable"
                      : `${selected.objectionDays} days from publication`}
                  </dd>
                </div>
              </dl>

              <div className="border border-border p-4">
                <p className="text-sm font-medium">Translations (automatic, on save)</p>
                {Object.keys(selected.translations).length === 0 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {selected.translationsError
                      ? `Translation unavailable: ${selected.translationsError}`
                      : "No translations stored yet."}
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2 text-xs text-muted-foreground">
                    {(Object.keys(selected.translations) as TranslationLanguage[]).map((lang) => (
                      <li key={lang}>
                        <span className="font-medium text-foreground">{LANGUAGE_LABELS[lang]}:</span>{" "}
                        {selected.translations[lang]?.slice(0, 120)}…
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {selected.status === "pending_review" || selected.status === "approved" ? (
                <>
                  <Label htmlFor="review-reason" className="mt-6">
                    Reason / feedback to publisher
                  </Label>
                  <Textarea
                    id="review-reason"
                    className="mt-2"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Required for a revision request or rejection"
                  />
                  {selected.status === "pending_review" ? (
                    <>
                      <label className="mt-4 flex items-start gap-3 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => setChecked(e.target.checked)}
                          className="mt-1"
                        />
                        <span>
                          I have checked the publisher and wording. Approving marks the notice as
                          approved; it shows as “soon to be added to the registry” until it is
                          published.
                        </span>
                      </label>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <Button disabled={!checked || busy} onClick={() => decide("approve")}>
                          {busy ? "Working…" : "Approve"}
                        </Button>
                        <Button variant="outline" disabled={busy} onClick={() => decide("revision")}>
                          Request revision
                        </Button>
                        <Button variant="outline" disabled={busy} onClick={() => decide("reject")}>
                          Reject
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <label className="mt-4 flex items-start gap-3 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => setChecked(e.target.checked)}
                          className="mt-1"
                        />
                        <span>
                          I confirm this notice is final. Publishing locks it permanently and fixes
                          the objection deadline on{" "}
                          {selected.objectionDays
                            ? `${formatIstLong(new Date(Date.now() + selected.objectionDays * 86400000))}`
                            : "—"}{" "}
                          if published today.
                        </span>
                      </label>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <Button disabled={!checked || busy} onClick={() => decide("publish")}>
                          {busy ? "Working…" : "Add to registry (publish)"}
                        </Button>
                        <Button variant="outline" disabled={busy} onClick={() => decide("reject")}>
                          Reject
                        </Button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <p className="text-sm">
                  Decision: {STATUS_LABELS[selected.status] ?? selected.status}
                  {selected.reason && ` — ${selected.reason}`}. Published content cannot be edited.
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </ManagementLayout>
  );
}
