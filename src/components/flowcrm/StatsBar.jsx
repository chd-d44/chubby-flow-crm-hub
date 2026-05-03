import { Users, UserPlus, UserCheck, UserX } from "lucide-react";

export default function StatsBar({ contacts }) {
  const leads = contacts.filter(c => c.status === "lead").length;
  const active = contacts.filter(c => c.status === "active").length;
  const inactive = contacts.filter(c => c.status === "inactive").length;

  const stats = [
    { label: "Total Contacts", value: contacts.length, icon: Users, color: "text-primary bg-primary/10" },
    { label: "Leads", value: leads, icon: UserPlus, color: "text-amber-500 bg-amber-50" },
    { label: "Active", value: active, icon: UserCheck, color: "text-emerald-500 bg-emerald-50" },
    { label: "Inactive", value: inactive, icon: UserX, color: "text-slate-400 bg-slate-100" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((s) => (
        <div key={s.label} className="bg-card rounded-xl border p-5 flex items-center gap-4">
          <div className={`h-11 w-11 rounded-lg flex items-center justify-center ${s.color}`}>
            <s.icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold leading-none">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}