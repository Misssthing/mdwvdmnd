import { adminListNominations, fetchRemovalRequests, fetchReportsQueue } from "@/lib/nominations";
import { requireAdminUser } from "@/lib/auth";
import {
  adminSoftDeleteAction,
  adminUpdateStatusAction,
  adminEditNominationAction,
  adminUpdateReportStatusAction,
  adminUpdateRemovalStatusAction,
  adminSignOutAction,
} from "@/app/actions";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function AdminDashboard() {
  const { user, role } = await requireAdminUser();
  const nominations = await adminListNominations("all");
  const pending = nominations.filter((n) => n.status === "pending");
  const approved = nominations.filter((n) => n.status === "approved");
  const rejected = nominations.filter((n) => n.status === "rejected");
  const reports = await fetchReportsQueue();
  const removalRequests = await fetchRemovalRequests();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Admin dashboard</h1>
          <p className="text-slate-600">
            Ingelogd als {user?.email} ({role}). Pending → approve/reject. Rapports en
            verwijderverzoeken staan hieronder.
          </p>
        </div>
        <form action={adminSignOutAction}>
          <Button variant="outline" type="submit">
            Uitloggen
          </Button>
        </form>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-semibold">Pending</h2>
          <Badge variant="secondary">{pending.length}</Badge>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {pending.map((item) => (
            <Card key={item.id} className="space-y-3 rounded-2xl border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-lg font-semibold">{item.colleague_name}</p>
                  <p className="text-sm text-slate-600">{item.title}</p>
                </div>
                <Badge variant="outline">{item.month}</Badge>
              </div>
              <p className="line-clamp-3 text-sm text-slate-700">{item.story}</p>
              <div className="flex flex-wrap gap-2">
                <form action={adminUpdateStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="status" value="approved" />
                  <Button size="sm" variant="default">
                    Approve
                  </Button>
                </form>
                <form action={adminUpdateStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="status" value="rejected" />
                  <Input
                    name="reject_reason"
                    placeholder="Reden"
                    className="h-9 w-40 text-sm"
                    required
                  />
                  <Button size="sm" variant="outline">
                    Reject
                  </Button>
                </form>
              </div>
            </Card>
          ))}
          {pending.length === 0 && <p className="text-sm text-slate-600">Geen pending items.</p>}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-semibold">Approved</h2>
          <Badge variant="secondary">{approved.length}</Badge>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {approved.map((item) => (
            <Card key={item.id} className="space-y-3 rounded-2xl border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-lg font-semibold">{item.colleague_name}</p>
                  <p className="text-sm text-slate-600">{item.title}</p>
                </div>
                <Badge variant="outline">Reports: {item.reports_count}</Badge>
              </div>
              <form action={adminEditNominationAction} className="space-y-2">
                <input type="hidden" name="id" value={item.id} />
                <Label className="text-xs">Titel</Label>
                <Input name="title" defaultValue={item.title || ""} />
                <Label className="text-xs">Verhaal</Label>
                <Textarea name="story" rows={3} defaultValue={item.story} />
                <Label className="text-xs">Moderation notes</Label>
                <Textarea name="moderation_notes" rows={2} defaultValue={item.moderation_notes || ""} />
                <Button size="sm" type="submit">
                  Opslaan
                </Button>
              </form>
              <form action={adminSoftDeleteAction} className="flex">
                <input type="hidden" name="id" value={item.id} />
                <Button size="sm" variant="destructive">
                  Soft delete
                </Button>
              </form>
            </Card>
          ))}
          {approved.length === 0 && <p className="text-sm text-slate-600">Geen approved items.</p>}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-semibold">Rejected</h2>
          <Badge variant="secondary">{rejected.length}</Badge>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {rejected.map((item) => (
            <Card key={item.id} className="space-y-2 rounded-2xl border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{item.colleague_name}</p>
                <Badge variant="outline">{item.reject_reason || "Geen reden"}</Badge>
              </div>
              <p className="line-clamp-2 text-sm text-slate-700">{item.story}</p>
              <form action={adminUpdateStatusAction} className="flex gap-2">
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="status" value="approved" />
                <Button size="sm" variant="outline">
                  Promote naar approved
                </Button>
              </form>
            </Card>
          ))}
          {rejected.length === 0 && <p className="text-sm text-slate-600">Geen rejected items.</p>}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-semibold">Reports</h2>
          <Badge variant="secondary">{reports.length}</Badge>
        </div>
        <Card className="overflow-hidden rounded-2xl border-slate-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nomination</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Acties</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="text-sm">{report.nomination_id}</TableCell>
                  <TableCell className="text-sm">{report.reason}</TableCell>
                  <TableCell className="text-sm">{report.status}</TableCell>
                  <TableCell>
                    <form action={adminUpdateReportStatusAction} className="flex gap-2">
                      <input type="hidden" name="id" value={report.id} />
                      <select
                        name="status"
                        defaultValue={report.status}
                        className="rounded-md border border-slate-200 px-2 py-1 text-sm"
                      >
                        <option value="open">open</option>
                        <option value="closed">closed</option>
                      </select>
                      <Button size="sm" variant="outline" type="submit">
                        Update
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
              {reports.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-sm text-slate-600">
                    Geen reports.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-semibold">Verwijderverzoeken</h2>
          <Badge variant="secondary">{removalRequests.length}</Badge>
        </div>
        <Card className="overflow-hidden rounded-2xl border-slate-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Actie</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {removalRequests.map((req) => (
                <TableRow key={req.id}>
                  <TableCell className="text-sm">{req.nomination_id || "n.v.t."}</TableCell>
                  <TableCell className="text-sm">{req.requester_email}</TableCell>
                  <TableCell className="text-sm">{req.status}</TableCell>
                  <TableCell className="text-sm">{req.details}</TableCell>
                  <TableCell>
                    <form action={adminUpdateRemovalStatusAction} className="flex gap-2">
                      <input type="hidden" name="id" value={req.id} />
                      <select
                        name="status"
                        defaultValue={req.status}
                        className="rounded-md border border-slate-200 px-2 py-1 text-sm"
                      >
                        <option value="open">open</option>
                        <option value="closed">closed</option>
                      </select>
                      <Button size="sm" variant="outline" type="submit">
                        Update
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
              {removalRequests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-sm text-slate-600">
                    Geen verwijderverzoeken.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </section>
    </div>
  );
}
