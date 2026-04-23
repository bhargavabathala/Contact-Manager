import { useUpdateContact, useGetContact, getListContactsQueryKey, getGetContactStatsQueryKey, getGetRecentContactsQueryKey, getGetContactQueryKey } from "@workspace/api-client-react";
import { ContactForm } from "@/components/ContactForm";
import { useLocation, useRoute } from "wouter";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function ContactEdit() {
  const [, params] = useRoute("/contacts/:id/edit");
  const id = parseInt(params?.id || "0", 10);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: contact, isLoading, isError } = useGetContact(id, {
    query: {
      enabled: !!id,
      queryKey: getGetContactQueryKey(id)
    }
  });

  const updateContact = useUpdateContact({
    mutation: {
      onSuccess: (data) => {
        toast.success(`Contact ${data.name} updated successfully`);
        queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecentContactsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContactQueryKey(id) });
        setLocation(`/contacts/${data.id}`);
      },
      onError: (error) => {
        toast.error("Failed to update contact");
        console.error(error);
      }
    }
  });

  if (isError) {
    return (
      <div className="p-6 md:p-10 max-w-3xl mx-auto text-center py-20">
        <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Contact Not Found</h2>
        <p className="text-muted-foreground mb-8">This contact may have been deleted or doesn't exist.</p>
        <Button onClick={() => setLocation("/contacts")}>Return to Directory</Button>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <Button variant="ghost" size="sm" onClick={() => setLocation(`/contacts/${id}`)} className="mb-4 -ml-3 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to details
        </Button>
        <h1 className="text-3xl font-bold font-serif tracking-tight text-foreground">Edit Contact</h1>
        <p className="text-muted-foreground mt-1">Update the details for {contact?.name || "this contact"}.</p>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-[400px] w-full rounded-xl" />
          <div className="flex justify-end gap-4">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      ) : contact ? (
        <ContactForm 
          defaultValues={contact}
          onSubmit={(data) => updateContact.mutate({ id, data })} 
          isSubmitting={updateContact.isPending} 
        />
      ) : null}
    </div>
  );
}