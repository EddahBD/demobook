import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Search from "@/pages/search";
import PropertyDetails from "@/pages/property-details";
import Booking from "@/pages/booking";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import BecomeHost from "@/pages/become-host";
import HostDashboard from "@/pages/host-dashboard";
import NewListing from "@/pages/new-listing";
import MainLayout from "@/components/layout/main-layout";
import ProtectedRoute from "@/components/shared/protected-route";

const queryClient = new QueryClient();

function Router() {
  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/search" component={Search} />
        <Route path="/property/:id" component={PropertyDetails} />
        <Route path="/booking/:id">
          {() => <ProtectedRoute><Booking /></ProtectedRoute>}
        </Route>
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/dashboard">
          {() => <ProtectedRoute><Dashboard /></ProtectedRoute>}
        </Route>
        <Route path="/become-host">
          {() => <ProtectedRoute><BecomeHost /></ProtectedRoute>}
        </Route>
        <Route path="/host">
          {() => <ProtectedRoute><HostDashboard /></ProtectedRoute>}
        </Route>
        <Route path="/host/listings/new">
          {() => <ProtectedRoute><NewListing /></ProtectedRoute>}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
