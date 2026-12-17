import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ManagementLayout } from "@/components/site/ManagementLayout";
import { useManagement } from "@/components/site/ManagementProvider";
import { moderateNotice } from "@/lib/management-demo";
import { istDateKey } from "@/lib/registry-demo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
export const Route = createFileRoute("/admin_/approvals")({
  validateSearch: (s: Record<string, unknown>): { status?: string; q?: string } => ({
    ...(typeof s["status"] === "string" ? { status: s["status"] } : {}),
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
  }),
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Approval queue — Legal Notice Board" },
      { name: "description", content: "Review and moderate fictional public notices." },
      { property: "og:title", content: "Approval queue — Legal Notice Board" },
      { property: "og:description", content: "Review the registry publication queue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ApprovalQueue,
});
function ApprovalQueue() {
  const { state, change, ready } = useManagement();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const filter = ["Pending review", "Published", "Revision requested", "Rejected", "All"].includes(
    search.status ?? "",
  )
    ? search.status!
    : "Pending review";
  const query = search.q ?? "";
  const setFilter = (status: string) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, status }), replace: true });
  const setQuery = (q: string) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, q }), replace: true });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [checked, setChecked] = useState(false);
  const rows = state.notices.filter(
    (n) =>
      (filter === "All" || n.status === filter) &&
      `${n.id} ${n.title} ${n.publisher}`.toLowerCase().includes(query.toLowerCase()),
  );
  const selected = state.notices.find((n) => n.id === selectedId);
  function decide(status: "Published" | "Revision requested" | "Rejected") {
    if (!selected) return;
    try {
      const next = moderateNotice(state, selected.id, status, reason, istDateKey(new Date()));
      change(() => next);
      toast.success(`${status} in preview`);
      setSelectedId(null);
      setChecked(false);
      setReason("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to review notice.");
    }
  }
  return (
    <ManagementLayout>
      <h1 className="font-serif text-4xl font-semibold">Approval queue</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Check the publisher, notice wording and payment before publication.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="queue-search">Search notices</Label>
          <Input
            id="queue-search"
            placeholder="Notice ID, title or publisher"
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
            {["Pending review", "Published", "Revision requested", "Rejected", "All"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section
          aria-label="Notices in queue"
          className="divide-y divide-border border border-border"
        >
          {rows.length === 0 && (
            <p className="p-6 text-sm text-muted-foreground">No notices match these filters.</p>
          )}
          {rows.map((n) => (
            <article
              key={n.id}
              className={`p-5 ${selectedId === n.id ? "bg-secondary" : "bg-card"}`}
            >
              <p className="font-mono text-xs text-primary">{n.id}</p>
              <h2 className="mt-2 font-serif text-xl font-semibold">{n.title}</h2>
              <p className="mt-2 text-xs text-muted-foreground">
                {n.publisher} · {n.state}
              </p>
              <p className="mt-2 text-xs">
                {n.status} · Payment: {n.payment} · {n.kind}
              </p>
              <Button
                disabled={!ready}
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSelectedId(n.id);
                  setReason("");
                  setChecked(false);
                }}
              >
                Review {n.id}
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
                Publication decisions are reflected in this preview’s dashboard and profile.
              </p>
            </div>
          ) : (
            <>
              <p className="font-mono text-xs text-primary">{selected.id}</p>
              <h2 className="mt-3 font-serif text-2xl font-semibold">{selected.title}</h2>
              <p className="mt-4 whitespace-pre-line font-serif text-lg leading-relaxed">
                {selected.text}
              </p>
              {selected.previousId && (
                <p className="mt-4 text-sm">
                  {selected.kind} of{" "}
                  <Link
                    to="/filings/$noticeId"
                    params={{ noticeId: selected.previousId }}
                    className="font-mono underline text-primary"
                  >
                    {selected.previousId}
                  </Link>
                </p>
              )}
              <dl className="my-6 grid gap-3 border-y border-border py-4 text-sm">
                <div>
                  <dt className="text-muted-foreground">Publisher</dt>
                  <dd>{selected.publisher}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Source &amp; payment</dt>
                  <dd>
                    {selected.source === "user" ? "User submitted" : "Newspaper sourced"} ·{" "}
                    {selected.payment}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Category</dt>
                  <dd>{selected.category}</dd>
                </div>
              </dl>
              {selected.status === "Pending review" ? (
                <>
                  <Label htmlFor="review-reason">Reason / feedback to publisher</Label>
                  <Textarea
                    id="review-reason"
                    className="mt-2"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Required for a revision request or rejection"
                  />
                  <label className="mt-4 flex items-start gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => setChecked(e.target.checked)}
                      className="mt-1"
                    />
                    <span>
                      I have checked the publisher and wording. Publication locks this notice
                      permanently.
                    </span>
                  </label>
                  {selected.payment === "Pending" && (
                    <p className="mt-3 text-sm text-primary">
                      Awaiting payment — publication is unavailable.
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button
                      disabled={!checked || selected.payment === "Pending"}
                      onClick={() => decide("Published")}
                    >
                      Approve &amp; publish
                    </Button>
                    <Button variant="outline" onClick={() => decide("Revision requested")}>
                      Request revision
                    </Button>
                    <Button variant="outline" onClick={() => decide("Rejected")}>
                      Reject
                    </Button>
                  </div>
                </>
              ) : (
                <p className="text-sm">
                  Decision: {selected.status}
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
