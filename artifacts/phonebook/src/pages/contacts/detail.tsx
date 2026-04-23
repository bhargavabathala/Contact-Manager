import { useGetContact, useDeleteContact, getListContactsQueryKey, getGetContactStatsQueryKey, getGetRecentContactsQueryKey, getGetContactQueryKey } from "@workspace/api-client-react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Trash2, Phone, Mail, MapPin, UserSquare2, Users2, Building2, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useState, cloneElement, type ReactElement } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function ContactDetail() {
  const [, params] = useRoute("/contacts/:id");
  const id = parseInt(params?.id || "0", 10);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data: contact, isLoading, isError } = useGetContact(id, {
    query: {
      enabled: !!id,
      queryKey: getGetContactQueryKey(id)
    }
  });

  const deleteContact = useDeleteContact({
    mutation: {
      onSuccess: () => {
        toast.success("Contact deleted successfully");
        queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecentContactsQueryKey() });
        setLocation("/contacts");
      },
      onError: () => {
        toast.error("Failed to delete contact");
        setShowDeleteDialog(false);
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
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/contacts")} className="-ml-3 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" /> Directory
        </Button>
        
        {contact && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setLocation(`/contacts/${contact.id}/edit`)}>
              <Edit className="mr-2 h-4 w-4" /> Edit
            </Button>
            <Button variant="destructive" size="sm" onClick={() => setShowDeleteDialog(true)}>
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-8">
          <div className="flex items-center gap-6">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="space-y-3 flex-1">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          </div>
          <Card>
            <CardContent className="p-8 space-y-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-6 w-6 rounded" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-5 w-1/2" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : contact ? (
        <>
          <div className="flex items-center gap-6 pb-6 border-b border-border/50">
            <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
              <span className="font-bold font-serif text-4xl">{contact.name.charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold font-serif tracking-tight text-foreground">{contact.name}</h1>
              {contact.sex !== 'unspecified' && (
                <p className="text-lg text-muted-foreground capitalize mt-1">{contact.sex}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/50 shadow-sm md:col-span-2 lg:col-span-1">
              <CardContent className="p-6 space-y-6">
                <h3 className="text-lg font-serif font-semibold border-b border-border/50 pb-2 mb-4">Contact Info</h3>
                
                <DetailRow icon={<Phone />} label="Mobile Number" value={contact.mobileNo} />
                {contact.email && <DetailRow icon={<Mail />} label="Email Address" value={contact.email} />}
                {contact.address && <DetailRow icon={<MapPin />} label="Address" value={contact.address} />}
              </CardContent>
            </Card>

            <Card className="border-border/50 shadow-sm md:col-span-2 lg:col-span-1">
              <CardContent className="p-6 space-y-6">
                <h3 className="text-lg font-serif font-semibold border-b border-border/50 pb-2 mb-4">Additional Details</h3>
                
                {contact.fatherName && <DetailRow icon={<UserSquare2 />} label="Father's Name" value={contact.fatherName} />}
                {contact.motherName && <DetailRow icon={<UserSquare2 />} label="Mother's Name" value={contact.motherName} />}
                {contact.citizenNo && <DetailRow icon={<Building2 />} label="Citizen No. / ID" value={contact.citizenNo} />}
                <DetailRow icon={<Calendar />} label="Added On" value={format(new Date(contact.createdAt), "MMMM d, yyyy")} />
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Contact?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {contact?.name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteContact.mutate({ id })} 
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteContact.isPending}
            >
              {deleteContact.isPending ? "Deleting..." : "Delete Contact"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DetailRow({ icon, label, value }: { icon: ReactElement<{ className?: string }>, label: string, value: string }) {
  return (
    <div className="flex gap-4 items-start group">
      <div className="bg-secondary/50 p-2 rounded-lg text-muted-foreground group-hover:text-primary transition-colors">
        {cloneElement(icon, { className: "w-5 h-5" })}
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-foreground font-medium mt-0.5">{value}</p>
      </div>
    </div>
  );
}