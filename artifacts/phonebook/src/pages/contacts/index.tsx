import { useListContacts, useDeleteContact, getListContactsQueryKey, getGetContactStatsQueryKey, getGetRecentContactsQueryKey } from "@workspace/api-client-react";
import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Plus, MoreVertical, Edit, Trash2, Eye, Phone, Mail } from "lucide-react";
import { Link } from "wouter";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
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
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function ContactsList() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialSearch = searchParams.get("search") || "";
  
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);

  // Simple debounce
  useMemo(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: contacts, isLoading } = useListContacts({ search: debouncedSearch });
  const queryClient = useQueryClient();

  const deleteContact = useDeleteContact({
    mutation: {
      onSuccess: () => {
        toast.success("Contact deleted successfully");
        queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecentContactsQueryKey() });
      },
      onError: () => {
        toast.error("Failed to delete contact");
      }
    }
  });

  const [contactToDelete, setContactToDelete] = useState<number | null>(null);

  const handleDelete = () => {
    if (contactToDelete) {
      deleteContact.mutate({ id: contactToDelete });
      setContactToDelete(null);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold font-serif tracking-tight text-foreground">All Contacts</h1>
          <p className="text-muted-foreground mt-1">Manage and search through your directory.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, mobile, email..." 
              className="pl-10 rounded-xl bg-background border-border/50 focus-visible:ring-primary/20"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Link href="/contacts/new">
            <Button className="rounded-xl shrink-0">
              <Plus className="mr-2 h-4 w-4" /> Add
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="border-border/50 shadow-sm">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                </div>
                <div className="space-y-2 pt-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : contacts?.length === 0 ? (
          <div className="col-span-full py-20 text-center flex flex-col items-center">
            <div className="h-20 w-20 bg-secondary/50 rounded-full flex items-center justify-center mb-6">
              <Search className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-serif text-2xl font-semibold mb-2">No contacts found</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              {debouncedSearch 
                ? `We couldn't find anyone matching "${debouncedSearch}". Try a different search term.` 
                : "Your directory is empty. Add your first contact to get started."}
            </p>
            {debouncedSearch && (
              <Button variant="outline" onClick={() => setSearch("")}>Clear Search</Button>
            )}
          </div>
        ) : (
          contacts?.map(contact => (
            <Card key={contact.id} className="border-border/50 shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300 group overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-primary/10 via-primary/20 to-primary/5 group-hover:from-primary/40 group-hover:to-primary/20 transition-colors" />
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <Link href={`/contacts/${contact.id}`} className="flex items-center gap-3 flex-1 group/link">
                    <div className="h-12 w-12 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover/link:bg-primary group-hover/link:text-primary-foreground transition-colors">
                      <span className="font-bold text-lg">{contact.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg text-foreground truncate group-hover/link:text-primary transition-colors">{contact.name}</h3>
                      <p className="text-sm text-muted-foreground capitalize">{contact.sex !== 'unspecified' ? contact.sex : ''}</p>
                    </div>
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground shrink-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <Link href={`/contacts/${contact.id}`}>
                        <DropdownMenuItem className="cursor-pointer">
                          <Eye className="mr-2 h-4 w-4" /> View Details
                        </DropdownMenuItem>
                      </Link>
                      <Link href={`/contacts/${contact.id}/edit`}>
                        <DropdownMenuItem className="cursor-pointer">
                          <Edit className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                      </Link>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive cursor-pointer"
                        onClick={() => setContactToDelete(contact.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="bg-secondary p-1.5 rounded-md text-foreground">
                      <Phone className="h-3.5 w-3.5" />
                    </div>
                    <span className="truncate">{contact.mobileNo}</span>
                  </div>
                  
                  {contact.email && (
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="bg-secondary p-1.5 rounded-md text-foreground">
                        <Mail className="h-3.5 w-3.5" />
                      </div>
                      <span className="truncate">{contact.email}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <AlertDialog open={contactToDelete !== null} onOpenChange={(open) => !open && setContactToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Contact?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this contact? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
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