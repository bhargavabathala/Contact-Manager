import React from "react";
import { Link, useLocation } from "wouter";
import { BookUser, Users, Plus, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/contacts", label: "All Contacts", icon: Users },
  ];

  return (
    <div className="flex min-h-[100dvh] w-full bg-background flex-col md:flex-row">
      <aside className="w-full md:w-64 border-r border-border bg-card flex flex-col md:fixed md:h-full z-10 shadow-sm">
        <div className="p-6 pb-4 border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-20">
          <Link href="/" className="flex items-center gap-3 no-underline group">
            <div className="bg-primary/10 p-2 rounded-xl text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
              <BookUser className="w-6 h-6" />
            </div>
            <span className="font-serif font-bold text-xl tracking-tight">Phonebook</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                  }`}
                >
                  <item.icon className={`w-4 h-4 ${isActive ? "text-primary" : ""}`} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50 bg-card/50">
          <Link href="/contacts/new">
            <Button className="w-full shadow-sm group">
              <Plus className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
              Add Contact
            </Button>
          </Link>
        </div>
      </aside>

      <main className="flex-1 md:ml-64 bg-background">
        <div className="max-w-5xl mx-auto w-full min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
}