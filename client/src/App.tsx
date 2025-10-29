import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import Students from "@/pages/Students";
import StudentDetail from "@/pages/StudentDetail";
import Retraits from "@/pages/Retraits";
import Attestations from "@/pages/Attestations";
import Export from "@/pages/Export";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Students} />
      <Route path="/students/:id" component={StudentDetail} />
      <Route path="/retraits" component={Retraits} />
      <Route path="/attestations" component={Attestations} />
      <Route path="/export" component={Export} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Navigation />
          <Router />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
