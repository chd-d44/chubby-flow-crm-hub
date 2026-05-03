import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2, Mail, Building2, User } from "lucide-react";
import { format } from "date-fns";

const statusVariant = {
  lead: "bg-amber-50 text-amber-600 border-amber-200",
  active: "bg-emerald-50 text-emerald-600 border-emerald-200",
  inactive: "bg-slate-100 text-slate-500 border-slate-200",
};

export default function ContactTable({ contacts, onDelete }) {
  if (contacts.length === 0) {
    return (
      <div className="bg-card border rounded-xl p-16 text-center">
        <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
          <User className="h-7 w-7 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground font-medium">No contacts yet</p>
        <p className="text-sm text-muted-foreground/60 mt-1">
          Click "Create Contact" to add your first one.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border rounded-xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Name</TableHead>
            <TableHead className="hidden md:table-cell">Email</TableHead>
            <TableHead className="hidden md:table-cell">Company</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden sm:table-cell">Added</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {contacts.map((c) => (
            <TableRow key={c.id} className="group">
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                    {c.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                  <span className="font-medium">{c.name}</span>
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell text-muted-foreground">
                {c.email ? (
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" /> {c.email}
                  </span>
                ) : (
                  "—"
                )}
              </TableCell>
              <TableCell className="hidden md:table-cell text-muted-foreground">
                {c.company ? (
                  <span className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" /> {c.company}
                  </span>
                ) : (
                  "—"
                )}
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={`capitalize text-xs ${statusVariant[c.status] || statusVariant.lead}`}
                >
                  {c.status || "lead"}
                </Badge>
              </TableCell>
              <TableCell className="hidden sm:table-cell text-muted-foreground text-sm">
                {c.created_date ? format(new Date(c.created_date), "MMM d") : "—"}
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  onClick={() => onDelete(c.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}