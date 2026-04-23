import { useCreateContact, getListContactsQueryKey, getGetContactStatsQueryKey, getGetRecentContactsQueryKey } from "@workspace/api-client-react";
import { ContactForm } from "@/components/ContactForm";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ContactNew() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const createContact = useCreateContact({
    mutation: {
      onSuccess: (data) => {
        toast.success(`Contact ${data.name} added successfully`);
        queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecentContactsQueryKey() });
        setLocation(`/contacts/${data.id}`);
      },
      onError: (error) => {
        toast.error("Failed to create contact");
        console.error(error);
      }
    }
  });

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <Button variant="ghost" size="sm" onClick={() => setLocation(-1 as any)} className="mb-4 -ml-3 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <h1 className="text-3xl font-bold font-serif tracking-tight text-foreground">Add New Contact</h1>
        <p className="text-muted-foreground mt-1">Enter details for the new contact.</p>
      </div>

      <ContactForm 
        onSubmit={(data) => createContact.mutate({ data })} 
        isSubmitting={createContact.isPending} 
      />
    </div>
  );
}