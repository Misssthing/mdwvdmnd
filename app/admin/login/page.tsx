import { Card } from "@/components/ui/card";
import { AdminLoginForm } from "@/components/forms/admin-login-form";

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-3xl font-semibold text-slate-900">Admin login</h1>
      <p className="text-slate-600">
        Alleen admins/moderators. Na inloggen wordt je e-mailadres gecontroleerd tegen de admins
        tabel.
      </p>
      <Card className="rounded-2xl border-slate-200 bg-white p-6 shadow-sm">
        <AdminLoginForm />
      </Card>
    </div>
  );
}
