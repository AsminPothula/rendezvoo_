import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Navbar } from "@/components/layout/Navbar";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

// Pages
import AuthPage from "@/pages/auth";
import NotFound from "@/pages/not-found";
import AttendeeDashboard from "@/pages/attendee/dashboard";
import EventDetailsPage from "@/pages/attendee/event-details";
import SpeakerDashboard from "@/pages/speaker/dashboard";
import BrowseEventsPage from "@/pages/speaker/browse-events";
import AdminEventsPage from "@/pages/admin/events";
import AdminEventDetailsPage from "@/pages/admin/event-details";
import AdminAnalyticsPage from "@/pages/admin/analytics";

function RootRedirect() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Redirect to="/" />;
  }

  if (user.role === 'admin') {
    return <Redirect to="/admin/events" />;
  }

  if (user.role === 'speaker') {
    return <Redirect to="/speaker/dashboard" />;
  }

  return <Redirect to="/attendee/dashboard" />;
}

function Router() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <Switch>
        <Route path="/" component={user ? RootRedirect : AuthPage} />
        <Route path="/login" component={AuthPage} />
        <Route path="/signup" component={AuthPage} />
        
        {/* Attendee Routes */}
        <Route path="/attendee/dashboard">
          <ProtectedRoute requiredRole="attendee">
            <AttendeeDashboard />
          </ProtectedRoute>
        </Route>
        <Route path="/events/:id">
          <ProtectedRoute requiredRole="attendee">
            <EventDetailsPage />
          </ProtectedRoute>
        </Route>

        {/* Speaker Routes */}
        <Route path="/speaker/dashboard">
          <ProtectedRoute requiredRole="speaker">
            <SpeakerDashboard />
          </ProtectedRoute>
        </Route>
        <Route path="/speaker/browse">
          <ProtectedRoute requiredRole="speaker">
            <BrowseEventsPage />
          </ProtectedRoute>
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/events">
          <ProtectedRoute requiredRole="admin">
            <AdminEventsPage />
          </ProtectedRoute>
        </Route>
        <Route path="/admin/events/:id">
          <ProtectedRoute requiredRole="admin">
            <AdminEventDetailsPage />
          </ProtectedRoute>
        </Route>
        <Route path="/admin/analytics">
          <ProtectedRoute requiredRole="admin">
            <AdminAnalyticsPage />
          </ProtectedRoute>
        </Route>

        {/* Fallback to 404 */}
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
