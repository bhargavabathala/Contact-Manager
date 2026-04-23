import { useGetContactStats, useGetRecentContacts } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, UserPlus, Clock, ArrowRight, User } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: stats, isLoading: isStatsLoading } = useGetContactStats();
  const { data: recent, isLoading: isRecentLoading } = useGetRecentContacts({ limit: 5 });

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold font-serif tracking-tight text-foreground">Welcome to Phonebook</h1>
          <p className="text-muted-foreground mt-2 text-lg">Your personal contacts, beautifully organized.</p>
        </div>
        <Link href="/contacts/new">
          <Button size="lg" className="shadow-sm rounded-xl px-6">
            <UserPlus className="mr-2 h-5 w-5" /> Add New Contact
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Contacts" 
          value={stats?.total} 
          icon={<Users className="h-6 w-6 text-primary" />} 
          isLoading={isStatsLoading} 
        />
        <StatCard 
          title="Added This Week" 
          value={stats?.addedThisWeek} 
          icon={<Clock className="h-6 w-6 text-primary" />} 
          isLoading={isStatsLoading} 
        />
        
        {/* Sex Breakdown */}
        <Card className="col-span-1 lg:col-span-2 border-border/50 shadow-sm hover:shadow-md transition-all duration-300">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Demographics</CardTitle>
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <div className="flex gap-4">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-24" />
              </div>
            ) : stats?.bySex && stats.bySex.length > 0 ? (
              <div className="flex flex-wrap gap-4">
                {stats.bySex.map(item => (
                  <div key={item.sex} className="flex items-center gap-2 bg-secondary/50 px-4 py-2 rounded-lg">
                    <span className="capitalize font-medium text-foreground">{item.sex}</span>
                    <span className="text-muted-foreground bg-background rounded-md px-2 py-0.5 text-sm font-semibold">{item.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No demographic data available.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-serif font-semibold">Recently Added</h2>
            <Link href="/contacts">
              <Button variant="ghost" className="text-primary hover:text-primary">
                View all <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <Card className="border-border/50 shadow-sm overflow-hidden">
            {isRecentLoading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recent && recent.length > 0 ? (
              <div className="divide-y divide-border/30">
                {recent.map(contact => (
                  <Link key={contact.id} href={`/contacts/${contact.id}`}>
                    <div className="flex items-center gap-4 p-4 hover:bg-secondary/30 transition-colors cursor-pointer group">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <span className="font-bold text-lg">{contact.name.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{contact.name}</h3>
                        <p className="text-sm text-muted-foreground">{contact.mobileNo}</p>
                      </div>
                      <div className="text-xs text-muted-foreground flex flex-col items-end gap-1">
                        <span>Added {format(new Date(contact.createdAt), "MMM d")}</span>
                        {contact.address && <span className="max-w-[120px] truncate">{contact.address}</span>}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center flex flex-col items-center">
                <div className="h-16 w-16 bg-secondary rounded-full flex items-center justify-center mb-4">
                  <User className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-serif text-xl font-semibold mb-2">No contacts yet</h3>
                <p className="text-muted-foreground mb-6 max-w-md">Your phonebook is currently empty. Start adding your friends, family, and colleagues to see them appear here.</p>
                <Link href="/contacts/new">
                  <Button>Add your first contact</Button>
                </Link>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-serif font-semibold">Index</h2>
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">By Initial</CardTitle>
              <CardDescription>Quick overview of your directory</CardDescription>
            </CardHeader>
            <CardContent>
              {isStatsLoading ? (
                <div className="grid grid-cols-4 gap-2">
                  {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-md" />)}
                </div>
              ) : stats?.byInitial && stats.byInitial.length > 0 ? (
                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-2">
                  {stats.byInitial.map(item => (
                    <Link key={item.letter} href={`/contacts?search=${item.letter}`}>
                      <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-secondary/30 hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer border border-transparent hover:border-primary/20">
                        <span className="font-serif font-bold text-lg">{item.letter}</span>
                        <span className="text-xs text-muted-foreground">{item.count}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground text-sm py-4">No data to index yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, isLoading }: { title: string, value?: number | string, icon: React.ReactNode, isLoading: boolean }) {
  return (
    <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-300">
      <CardContent className="p-6 flex items-center justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {isLoading ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <p className="text-3xl font-serif font-bold text-foreground">{value || 0}</p>
          )}
        </div>
        <div className="bg-primary/10 p-3 rounded-xl">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}