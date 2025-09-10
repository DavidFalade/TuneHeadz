import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Music } from "lucide-react";

export default function Journal() {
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
            <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-journal-title">
              Music Journal
            </h1>
            <p className="text-muted-foreground">Document your musical journey and discoveries</p>
          </div>
          
          <Button 
            data-testid="button-create-entry"
            onClick={() => {
              toast({
                title: "Coming Soon", 
                description: "Journal entries are currently in development. This feature will be available soon!",
              });
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Entry
          </Button>
        </div>

        {/* Coming Soon Message */}
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-8 pb-8 text-center">
            <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              Music Journal Coming Soon
            </h2>
            <p className="text-muted-foreground mb-6">
              Keep track of your musical discoveries, concert experiences, and personal reflections. 
              This feature is currently in development.
            </p>
            <div className="space-y-4">
              <div className="text-left">
                <h3 className="font-medium text-foreground mb-2">Planned Features:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Personal music diary entries</li>
                  <li>• Concert and event tracking</li>
                  <li>• Mood-based music logging</li>
                  <li>• Photo and memory attachments</li>
                  <li>• Timeline of your musical journey</li>
                  <li>• Private or shareable entries</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}