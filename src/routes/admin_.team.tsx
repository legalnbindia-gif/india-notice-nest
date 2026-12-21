import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ManagementLayout } from "@/components/site/ManagementLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getCurrentAdmin } from "@/lib/api/authFns";
import {
  adminCreateBaseAdmin,
  adminLogoutAdminSessions,
  adminSetBaseAdminStatus,
  adminTeam,
} from "@/lib/api/noticesFns";
import { formatIstDateTime } from "@/lib/util";

const STATUS_STYLES: Record<string, string> = {
  active: "border-seal bg-seal/10 text-seal",
  paused: "border-border bg-secondary text-foreground",
  revoked: "border-destructive/40 bg-destructive/10 text-destructive",
};

export const Route = createFileRoute("/admin_/team")({
  staticData: { sitemap: false },
  loader: async () => {
    const admin = await getCurrentAdmin();
    if (!admin) throw redirect({ to: "/admin/login" });
    return adminTeam();
  },
  head: () => ({
    meta: [
      { title: "Admin team — Legal Notice Board" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TeamPage,
});

function TeamPage() {
  const { viewerIsSuper, viewerApprovals, superApprovals, baseAdmins } = Route.useLoaderData();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  async function setStatus(adminId: string, status: "active" | "paused" | "revoked") {
    setBusyId(adminId);
    try {
      await adminSetBaseAdminStatus({ data: { adminId, status } });
      toast.success("Admin access updated.");
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update the admin.");
    } finally {
      setBusyId(null);
    }
  }

  async function createAdmin() {
    setCreating(true);
    try {
      await adminCreateBaseAdmin({ data: { username, name, password } });
      toast.success(`Admin ${username} created.`);
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not create the admin.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <ManagementLayout showFooter={false} showPublicNav={false}>
      <div>
        <h1 className="font-serif text-4xl font-semibold">Admin team</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You have reviewed {viewerApprovals} notice{viewerApprovals === 1 ? "" : "s"}.
          {superApprovals !== null &&
            ` Super admin: ${superApprovals} notice${superApprovals === 1 ? "" : "s"}.`}
        </p>
      </div>

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary/60 text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Username</th>
              <th className="px-3 py-2 font-medium">Name</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Approved notices</th>
              <th className="px-3 py-2 font-medium">Created</th>
              {viewerIsSuper && <th className="px-4 py-2 text-right font-medium">Access</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {baseAdmins.map((a) => (
              <tr key={a.id} className="bg-card align-top">
                <td className="px-4 py-3 font-mono text-xs">{a.username}</td>
                <td className="px-3 py-3">{a.name || "—"}</td>
                <td className="px-3 py-3">
                  <span
                    className={`inline-block border px-2 py-0.5 text-[11px] capitalize ${
                      STATUS_STYLES[a.status] ?? "border-border"
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-3 py-3 font-mono text-xs">{a.approvedCount}</td>
                <td className="px-3 py-3 text-xs text-muted-foreground">
                  {formatIstDateTime(new Date(a.createdAt))}
                </td>
                {viewerIsSuper && (
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-wrap justify-end gap-1">
                      {a.status !== "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="hover:bg-accent"
                          disabled={busyId === a.id}
                          onClick={() => setStatus(a.id, "active")}
                        >
                          Restore
                        </Button>
                      )}
                      {a.status === "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="hover:bg-accent"
                          disabled={busyId === a.id}
                          onClick={() => setStatus(a.id, "paused")}
                        >
                          Pause
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busyId === a.id}
                        onClick={async () => {
                          if (!window.confirm(`Log ${a.username} out of every device?`)) return;
                          setBusyId(a.id);
                          try {
                            await adminLogoutAdminSessions({ data: { adminId: a.id } });
                            toast.success("All sessions ended.");
                          } catch (e) {
                            toast.error(e instanceof Error ? e.message : "Could not end sessions.");
                          } finally {
                            setBusyId(null);
                          }
                        }}
                      >
                        Log out all sessions
                      </Button>
                      {a.status !== "revoked" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="hover:bg-destructive hover:text-destructive-foreground"
                          disabled={busyId === a.id}
                          onClick={() => setStatus(a.id, "revoked")}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {baseAdmins.length === 0 && (
              <tr>
                <td
                  colSpan={viewerIsSuper ? 6 : 5}
                  className="px-4 py-8 text-center text-sm text-muted-foreground"
                >
                  No base admins yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {viewerIsSuper && (
        <section className="mt-6 border border-border bg-card p-5">
          <h2 className="font-serif text-xl font-semibold">Add a base admin</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="grid gap-1.5">
              <Label htmlFor="new-admin-username">Username</Label>
              <Input
                id="new-admin-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. priya5"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="new-admin-name">Name (optional)</Label>
              <Input id="new-admin-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="new-admin-password">Password</Label>
              <Input
                id="new-admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button disabled={creating} onClick={createAdmin}>
                {creating ? "Creating…" : "Create admin"}
              </Button>
            </div>
          </div>
        </section>
      )}
    </ManagementLayout>
  );
}
