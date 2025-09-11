import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/useAuth";
import Home from "@/pages/home";
import Landing from "@/pages/landing";
import SignIn from "@/pages/signin";
import Discover from "@/pages/discover";
import Lists from "@/pages/lists";
import Journal from "@/pages/journal";
import AlbumDetail from "@/pages/album-detail";
import Profile from "@/pages/profile";
import ProfileSetup from "@/pages/profile-setup";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/signin" component={SignIn} />
          <Route path="/album/:id" component={AlbumDetail} />
          <Route path="/discover" component={Discover} />
        </>
      ) : user && !user.profileSetupComplete ? (
        // User is authenticated but hasn't completed profile setup
        <Route path="*" component={ProfileSetup} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/discover" component={Discover} />
          <Route path="/lists" component={Lists} />
          <Route path="/journal" component={Journal} />
          <Route path="/album/:id" component={AlbumDetail} />
          <Route path="/profile/:id" component={Profile} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="tuneheadz-ui-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
