import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, List, Music } from "lucide-react";

export default function Lists() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-64"></div>
            <div className="h-4 bg-muted rounded w-96"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-lists-title">
              Your Lists
            </h1>
            <p className="text-muted-foreground">Create and manage your music collections</p>
          </div>
          
          <Button 
            data-testid="button-create-list"
            onClick={() => {
              toast({
                title: "Coming Soon",
                description: "List creation is currently in development. This feature will be available soon!",
              });
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Create New List
          </Button>
        </div>

        {/* Coming Soon Message */}
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-8 pb-8 text-center">
            <List className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              Lists Feature Coming Soon
            </h2>
            <p className="text-muted-foreground mb-6">
              Create custom playlists, organize your favorite albums, and share curated collections with friends. 
              This feature is currently in development.
            </p>
            <div className="space-y-4">
              <div className="text-left">
                <h3 className="font-medium text-foreground mb-2">Planned Features:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Custom playlist creation</li>
                  <li>• Album and song collections</li>
                  <li>• Collaborative lists with friends</li>
                  <li>• Public and private sharing options</li>
                  <li>• Smart recommendations based on your lists</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}