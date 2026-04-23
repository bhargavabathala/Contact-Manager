import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Shell } from "@/components/layout/Shell";
import Dashboard from "@/pages/dashboard";
import ContactsList from "@/pages/contacts/index";
import ContactNew from "@/pages/contacts/new";
import ContactDetail from "@/pages/contacts/detail";
import ContactEdit from "@/pages/contacts/edit";

const queryClient = new QueryClient();

function Router() {
  return (
    <Shell>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/contacts" component={ContactsList} />
        <Route path="/contacts/new" component={ContactNew} />
        <Route path="/contacts/:id" component={ContactDetail} />
        <Route path="/contacts/:id/edit" component={ContactEdit} />
        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;