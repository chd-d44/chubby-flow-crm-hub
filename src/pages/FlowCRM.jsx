import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";

import Navbar from "@/components/flowcrm/Navbar";
import StatsBar from "@/components/flowcrm/StatsBar";
import ContactForm from "@/components/flowcrm/ContactForm";
import ContactTable from "@/components/flowcrm/ContactTable";
import ImportDropzone from "@/components/flowcrm/ImportDropzone";
import ImportFromUrl from "@/components/flowcrm/ImportFromUrl";

export default function FlowCRM() {
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ["contacts"],
    queryFn: () => base44.entities.Contact.list("-created_date"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Contact.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contacts"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Contact.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contacts"] }),
  });

  const refreshContacts = () => queryClient.invalidateQueries({ queryKey: ["contacts"] });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Manage your contacts and leads
            </p>
          </div>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <UserPlus className="h-4 w-4" />
            Create Contact
          </Button>
        </div>

        <ContactForm
          open={showForm}
          onClose={() => setShowForm(false)}
          onSave={(data) => createMutation.mutateAsync(data)}
        />

        <ImportDropzone onImportDone={refreshContacts} />
        <ImportFromUrl onImportDone={refreshContacts} />

        <StatsBar contacts={contacts} />

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-7 h-7 border-3 border-muted border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <ContactTable
            contacts={contacts}
            onDelete={(id) => deleteMutation.mutate(id)}
          />
        )}
      </main>
    </div>
  );
}